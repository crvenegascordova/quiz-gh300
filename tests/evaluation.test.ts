import { describe, expect, it } from 'bun:test';
import {
	evaluateAnswer,
	isQuestionCompleted,
	parseCorrectAnswers,
	recordQuestionAnswer,
	buildIncorrectRationale,
	buildReviewBreakdown,
	computeQuizActions,
	computeBackButtonState,
	isQuestionReadOnly,
	computeHistoryToggleState,
	computeCoverageMetrics,
	parseAttemptQuestionIds,
	selectUnseenQuestionsForBalotario,
	filterAttemptsAfterReset,
	computeBalotarioProgress,
	serializeActiveSession,
	restoreActiveSession,
	extractFailedQuestions,
	extractAllHistoricalFailedQuestions,
} from '../src/utils/evaluation';

describe('Flujo de Evaluación y Corrección de Respuestas (SDD Quiz GH-300)', () => {
	describe('1. Verificación de Finalización de Pregunta', () => {
		it('debe marcar como NO completada si el usuario seleccionó opciones pero no ha revisado (reviewed=false)', () => {
			const state = {
				selected: ['A'],
				reviewed: false,
			};
			expect(isQuestionCompleted(state)).toBe(false);
		});

		it('debe marcar como NO completada si reviewed=true pero la selección está vacía', () => {
			const state = {
				selected: [],
				reviewed: true,
			};
			expect(isQuestionCompleted(state)).toBe(false);
		});

		it('debe corroborar y registrar que la pregunta está completada exitosamente cuando reviewed=true y selected tiene opciones', () => {
			const state = {
				selected: ['A', 'B'],
				reviewed: true,
			};
			expect(isQuestionCompleted(state)).toBe(true);
		});

		it('debe registrar el resultado evaluado en el arreglo de respuestas sin mutar el historial previo', () => {
			const initialAnswers: Array<{ correct: boolean; category: string }> = [
				{ correct: true, category: 'cat-1' },
			];
			const evaluation = evaluateAnswer(['A', 'B'], 'A y B');
			const updated = recordQuestionAnswer(initialAnswers, 1, evaluation, 'cat-2');

			expect(initialAnswers.length).toBe(1);
			expect(updated.length).toBe(2);
			expect(updated[1]).toEqual({
				correct: true,
				category: 'cat-2',
			});
		});
	});

	describe('2. Corrección del Bug en Preguntas de Doble y Múltiple Opción', () => {
		describe('2.1 Parser de Respuestas Correctas (parseCorrectAnswers)', () => {
			it('debe parsear respuestas individuales', () => {
				expect(parseCorrectAnswers('A')).toEqual(['A']);
				expect(parseCorrectAnswers('B')).toEqual(['B']);
			});

			it('debe parsear doble opción con conector "y" ("A y B", "C y D")', () => {
				expect(parseCorrectAnswers('A y B')).toEqual(['A', 'B']);
				expect(parseCorrectAnswers('C y D')).toEqual(['C', 'D']);
				expect(parseCorrectAnswers('A and B')).toEqual(['A', 'B']);
			});

			it('debe parsear doble opción con separador de coma ("A, D", "B, C")', () => {
				expect(parseCorrectAnswers('A, D')).toEqual(['A', 'D']);
				expect(parseCorrectAnswers('B, C')).toEqual(['B', 'C']);
			});

			it('debe parsear preguntas de triple opción ("A, B y C", "A, B, D")', () => {
				expect(parseCorrectAnswers('A, B y C')).toEqual(['A', 'B', 'C']);
				expect(parseCorrectAnswers('A, B, D')).toEqual(['A', 'B', 'D']);
			});

			it('debe manejar entradas vacías o no válidas de forma segura', () => {
				expect(parseCorrectAnswers('')).toEqual([]);
				// @ts-expect-error test invalid inputs
				expect(parseCorrectAnswers(null)).toEqual([]);
			});
		});

		describe('2.2 Evaluación de Doble Opción (Bug: marcar erróneamente como incorrecto)', () => {
			it('[ESCENARIO CRÍTICO BUG] debe marcar como CORRECTO cuando el usuario selecciona las dos opciones correctas para "A y B"', () => {
				const result = evaluateAnswer(['A', 'B'], 'A y B');
				expect(result.isCorrect).toBe(true);
				expect(result.expected).toEqual(['A', 'B']);
			});

			it('debe marcar como CORRECTO incluso si el usuario selecciona en orden invertido ["B", "A"]', () => {
				const result = evaluateAnswer(['B', 'A'], 'A y B');
				expect(result.isCorrect).toBe(true);
			});

			it('debe marcar como CORRECTO para formato con comas "A, D" cuando el usuario selecciona ["A", "D"]', () => {
				const result = evaluateAnswer(['A', 'D'], 'A, D');
				expect(result.isCorrect).toBe(true);
			});

			it('debe marcar como INCORRECTO en caso de selección parcial (solo una de las dos)', () => {
				const resultOnlyA = evaluateAnswer(['A'], 'A y B');
				expect(resultOnlyA.isCorrect).toBe(false);

				const resultOnlyB = evaluateAnswer(['B'], 'A y B');
				expect(resultOnlyB.isCorrect).toBe(false);
			});

			it('debe marcar como INCORRECTO si el usuario selecciona una opción correcta y un distractor', () => {
				const result = evaluateAnswer(['A', 'C'], 'A y B');
				expect(result.isCorrect).toBe(false);
			});

			it('debe marcar como INCORRECTO si el usuario selecciona más opciones de las esperadas (sobreselección)', () => {
				const result = evaluateAnswer(['A', 'B', 'C'], 'A y B');
				expect(result.isCorrect).toBe(false);
			});

			it('debe evaluar correctamente opciones triples ("A, B y C")', () => {
				const correctResult = evaluateAnswer(['A', 'B', 'C'], 'A, B y C');
				expect(correctResult.isCorrect).toBe(true);

				const scrambled = evaluateAnswer(['C', 'A', 'B'], 'A, B y C');
				expect(scrambled.isCorrect).toBe(true);

				const incomplete = evaluateAnswer(['A', 'B'], 'A, B y C');
				expect(incomplete.isCorrect).toBe(false);
			});
		});
	});

	describe('3. Generación de Motivos para Respuestas Incorrectas (Fuentes Oficiales Microsoft & GitHub Copilot)', () => {
		it('debe generar motivo fundamentado en privacidad cuando la opción afirma almacenamiento permanente', () => {
			const option = {
				id: 'A',
				text: 'GitHub Copilot almacena permanentemente todo el código del usuario y los datos del proyecto.',
			};
			const item = {
				question: '¿Cómo procesa Copilot los datos?',
				correctAnswer: 'B',
				category: { id: 'privacy', name: 'Privacidad, exclusiones y salvaguardas' },
				source: { title: 'GitHub Trust Center', url: 'https://github.com/trust-center' },
			};
			const rationale = buildIncorrectRationale(option, item);
			expect(rationale).toContain('no se almacenan permanentemente');
			expect(rationale).toContain('Microsoft Trust Center');
		});

		it('debe generar motivo fundamentado en prompts cuando la opción sugiere prompts genéricos o breves', () => {
			const option = {
				id: 'C',
				text: 'Usar un prompt breve y genérico sin contexto para que el modelo decida libremente.',
			};
			const item = {
				question: '¿Cuál es la mejor práctica de prompt?',
				correctAnswer: 'A',
				category: { id: 'prompting', name: 'Ingeniería de prompts y contexto' },
				source: { title: 'Microsoft Learn: guía de estudio GH-300', url: 'https://learn.microsoft.com' },
			};
			const rationale = buildIncorrectRationale(option, item);
			expect(rationale).toContain('Microsoft Learn para GH-300');
			expect(rationale).toContain('prompts ambiguos o sin restricciones');
		});

		it('debe generar motivo de IA Responsable cuando la opción sugiere no validar el código generado', () => {
			const option = {
				id: 'D',
				text: 'Asumir que el código generado es siempre seguro sin revisar ni validar con pruebas.',
			};
			const item = {
				question: '¿Cuál es la responsabilidad del desarrollador?',
				correctAnswer: 'B',
				category: { id: 'responsible', name: 'Uso responsable de GitHub Copilot' },
				source: { title: 'GitHub Docs: uso responsable', url: 'https://docs.github.com' },
			};
			const rationale = buildIncorrectRationale(option, item);
			expect(rationale).toContain('IA Responsable de Microsoft');
			expect(rationale).toContain('validar, probar y auditar');
		});

		it('debe generar motivo fundamentado en planes y gobernanza cuando la opción menciona un plan inadecuado', () => {
			const option = {
				id: 'A',
				text: 'Copilot Individual para toda la empresa con auditoría centralizada.',
			};
			const item = {
				question: '¿Qué plan empresarial se requiere?',
				correctAnswer: 'B',
				category: { id: 'features', name: 'Funciones de GitHub Copilot' },
				source: { title: 'GitHub Docs: planes de GitHub Copilot', url: 'https://docs.github.com' },
			};
			const rationale = buildIncorrectRationale(option, item);
			expect(rationale).toContain('planes de GitHub Copilot');
		});

		it('debe generar motivo de arquitectura cloud cuando la opción afirma procesamiento puramente local sin transmitir datos', () => {
			const option = {
				id: 'D',
				text: 'La solicitud se procesa localmente en el IDE mediante un proxy sin transmitir datos a servidores externos.',
			};
			const item = {
				question: '¿Cuál es el flujo de datos de Copilot?',
				correctAnswer: 'C',
				category: { id: 'architecture', name: 'Datos y arquitectura de GitHub Copilot' },
				source: { title: 'GitHub Docs: arquitectura', url: 'https://docs.github.com' },
			};
			const rationale = buildIncorrectRationale(option, item);
			expect(rationale).toContain('proxy seguro en la nube');
			expect(rationale).toContain('no se ejecuta de forma puramente local');
		});

		it('debe generar motivo de aislamiento cuando la opción afirma que se comparte código con otros usuarios', () => {
			const option = {
				id: 'C',
				text: 'GitHub Copilot almacena todo el código del usuario y puede compartirlo con otros usuarios.',
			};
			const item = {
				question: '¿Se comparte el código sensible?',
				correctAnswer: 'B',
				category: { id: 'privacy', name: 'Privacidad, exclusiones y salvaguardas' },
				source: { title: 'GitHub Trust Center', url: 'https://github.com/trust-center' },
			};
			const rationale = buildIncorrectRationale(option, item);
			expect(rationale).toContain('aislamiento estricto del código del cliente');
			expect(rationale).toContain('nunca se comparte con terceros');
		});

		it('debe generar motivo de Anthropic para MSO Foundations cuando se menciona un modelo o endpoint obsoleto', () => {
			const option = {
				id: 'B',
				text: 'Usar Claude 2 con el endpoint Completion API para procesar la solicitud.',
			};
			const item = {
				id: 'claude-certified-developer-balotario-1-1',
				certification: 'claude-certified-developer',
				question: 'Which model and API should be used?',
				correctAnswer: 'A',
				category: { id: 'mso_foundations', name: 'MSO Foundations' },
				source: { title: 'Anthropic Docs: Models', url: 'https://docs.anthropic.com/en/docs/models' },
			};
			const rationale = buildIncorrectRationale(option, item);
			expect(rationale).toContain('Anthropic');
			expect(rationale).toContain('Claude 3/3.5');
			expect(rationale).not.toContain('GH-300');
		});

		it('debe generar motivo de MCP para Claude Code & MCP Integration cuando se menciona un transporte inválido', () => {
			const option = {
				id: 'C',
				text: 'Configurar un transporte no estándar que no cumple con stdio o sse.',
			};
			const item = {
				id: 'claude-certified-developer-balotario-3-5',
				certification: 'claude-certified-developer',
				question: 'Which MCP transport is supported?',
				correctAnswer: 'A',
				category: { id: 'claude_code_mcp_integration', name: 'Claude Code, MCP & Integration' },
				source: { title: 'MCP Spec', url: 'https://modelcontextprotocol.io' },
			};
			const rationale = buildIncorrectRationale(option, item);
			expect(rationale).toContain('Model Context Protocol (MCP)');
			expect(rationale).not.toContain('GH-300');
		});

		it('debe generar fallback de Claude Certified Developer sin mencionar GH-300 en preguntas de Claude', () => {
			const option = {
				id: 'C',
				text: 'Opción cualquiera que no coincide con ninguna regla específica.',
			};
			const item = {
				id: 'claude-certified-developer-balotario-2-10',
				certification: 'claude-certified-developer',
				question: 'Pregunta genérica de Claude',
				correctAnswer: 'A',
				category: { id: 'otra_categoria', name: 'General' },
				source: { title: 'Anthropic Docs', url: 'https://docs.anthropic.com' },
			};
			const rationale = buildIncorrectRationale(option, item);
			expect(rationale).toContain('certificación Claude Certified Developer');
			expect(rationale).not.toContain('GH-300');
		});
	});

	describe('4. Desglose Estructurado de Diagnóstico en Pantalla (buildReviewBreakdown)', () => {
		const sampleQuestion = {
			id: 'balotario-1-1',
			question: '¿Cómo procesa Copilot los datos?',
			options: [
				{ id: 'A', text: 'GitHub Copilot almacena permanentemente todo el código del usuario.' },
				{ id: 'B', text: 'GitHub Copilot procesa temporalmente las entradas sin almacenar el código.' },
				{ id: 'C', text: 'GitHub Copilot comparte el código con otros usuarios.' },
				{ id: 'D', text: 'Procesamiento local sin transmitir datos a servidores externos.' },
			],
			correctAnswer: 'B',
			explanation: 'La opción B describe el flujo efímero de datos según la política oficial.',
			category: { id: 'privacy', name: 'Privacidad, exclusiones y salvaguardas' },
			source: { title: 'GitHub Docs: alojamiento de modelos', url: 'https://docs.github.com' },
		};

		it('debe generar un desglose estructurado completo cuando el usuario falla una pregunta individual', () => {
			const breakdown = buildReviewBreakdown(['A'], sampleQuestion);

			expect(breakdown.isCorrect).toBe(false);
			expect(breakdown.correctAnswers).toEqual(['B']);
			expect(breakdown.incorrectSelected.length).toBe(1);
			expect(breakdown.incorrectSelected[0].id).toBe('A');
			expect(breakdown.incorrectSelected[0].text).toContain('almacena permanentemente');
			expect(breakdown.incorrectSelected[0].rationale).toContain('Microsoft Trust Center');
			expect(breakdown.missingCorrect.length).toBe(1);
			expect(breakdown.missingCorrect[0].id).toBe('B');
		});

		it('debe generar un desglose estructurado cuando el usuario falla una pregunta de doble opción con un distractor', () => {
			const multiQuestion = {
				id: 'balotario-1-17',
				question: '¿Qué dos configuraciones optimizan el uso de Copilot?',
				options: [
					{ id: 'A', text: 'Desactivar el firewall local.' },
					{ id: 'B', text: 'Usar prompts breves sin contexto.' },
					{ id: 'C', text: 'Mantener pestañas relevantes abiertas en el editor.' },
					{ id: 'D', text: 'Definir restricciones claras e iterar.' },
				],
				correctAnswer: 'C y D',
				explanation: 'C y D aportan contexto vecino y especificidad según Microsoft Learn.',
				category: { id: 'prompting', name: 'Ingeniería de prompts y contexto' },
				source: { title: 'Microsoft Learn: guía de estudio GH-300', url: 'https://learn.microsoft.com' },
			};

			// Usuario seleccionó C (correcta) y B (distractor)
			const breakdown = buildReviewBreakdown(['C', 'B'], multiQuestion);

			expect(breakdown.isCorrect).toBe(false);
			expect(breakdown.correctAnswers).toEqual(['C', 'D']);
			expect(breakdown.incorrectSelected.length).toBe(1);
			expect(breakdown.incorrectSelected[0].id).toBe('B');
			expect(breakdown.incorrectSelected[0].rationale).toContain('Microsoft Learn para GH-300');
			expect(breakdown.missingCorrect.length).toBe(1);
			expect(breakdown.missingCorrect[0].id).toBe('D');
		});

		it('debe generar desglose con faltantes cuando el usuario responde de forma incompleta (selección parcial)', () => {
			const multiQuestion = {
				id: 'balotario-1-17',
				question: 'Selecciona las dos opciones correctas',
				options: [
					{ id: 'A', text: 'Opción A' },
					{ id: 'B', text: 'Opción B' },
				],
				correctAnswer: 'A y B',
				explanation: 'Ambas son necesarias.',
			};

			const breakdown = buildReviewBreakdown(['A'], multiQuestion);

			expect(breakdown.isCorrect).toBe(false);
			expect(breakdown.incorrectSelected.length).toBe(0);
			expect(breakdown.missingCorrect.length).toBe(1);
			expect(breakdown.missingCorrect[0].id).toBe('B');
		});

		it('debe generar desglose limpio sin advertencias de error cuando la respuesta es 100% correcta', () => {
			const breakdown = buildReviewBreakdown(['B'], sampleQuestion);

			expect(breakdown.isCorrect).toBe(true);
			expect(breakdown.incorrectSelected.length).toBe(0);
			expect(breakdown.missingCorrect.length).toBe(0);
			expect(breakdown.explanation).toBe(sampleQuestion.explanation);
		});
	});

	describe('5. Gestión Dinámica de Botones de Acción (Revisar, Continuar, Salir)', () => {
		it('al iniciar una pregunta sin opciones seleccionadas: Revisar está visible pero deshabilitado, Continuar está oculto', () => {
			const actions = computeQuizActions(false, 0);

			expect(actions.reviewVisible).toBe(true);
			expect(actions.reviewDisabled).toBe(true);
			expect(actions.continueVisible).toBe(false);
			expect(actions.exitVisible).toBe(true);
		});

		it('al seleccionar al menos una opción sin revisar: Revisar se habilita y Continuar sigue oculto', () => {
			const actions = computeQuizActions(false, 1);

			expect(actions.reviewVisible).toBe(true);
			expect(actions.reviewDisabled).toBe(false);
			expect(actions.continueVisible).toBe(false);
			expect(actions.exitVisible).toBe(true);
		});

		it('[REQUISITO CRÍTICO] tras revisar la respuesta: el botón Revisar se oculta y Continuar queda visible y habilitado', () => {
			const actions = computeQuizActions(true, 1);

			// El botón "Revisar respuesta" se oculta
			expect(actions.reviewVisible).toBe(false);
			// El botón "Continuar" pasa a ser el protagonista
			expect(actions.continueVisible).toBe(true);
			expect(actions.continueDisabled).toBe(false);
			// "Salir y configurar" sigue disponible
			expect(actions.exitVisible).toBe(true);
		});
	});

	describe('6. Comportamiento y Estado del Botón Inferior y Navegación Solo Lectura', () => {
		describe('6.1 Primera Pregunta (current === 0)', () => {
			it('sin opción seleccionada y sin revisar: muestra "Salir y configurar" y está habilitado', () => {
				const state = computeBackButtonState(0, 0, false);
				expect(state.label).toBe('Salir y configurar');
				expect(state.disabled).toBe(false);
				expect(state.action).toBe('exit');
			});

			it('con opción seleccionada (sin revisar): debe deshabilitarse y quedar en gris', () => {
				const state = computeBackButtonState(0, 1, false);
				expect(state.label).toBe('Salir y configurar');
				expect(state.disabled).toBe(true);
			});

			it('en estado de revisión: debe deshabilitarse y quedar en gris', () => {
				const state = computeBackButtonState(0, 1, true);
				expect(state.label).toBe('Salir y configurar');
				expect(state.disabled).toBe(true);
			});
		});

		describe('6.2 Preguntas Posteriores (current > 0)', () => {
			it('sin opción seleccionada y sin revisar: cambia a "Pregunta anterior" y está habilitado para retroceder', () => {
				const state = computeBackButtonState(1, 0, false);
				expect(state.label).toBe('Pregunta anterior');
				expect(state.disabled).toBe(false);
				expect(state.action).toBe('previous');
			});

			it('en pregunta 5 sin selección: muestra "Pregunta anterior" y está habilitado', () => {
				const state = computeBackButtonState(4, 0, false);
				expect(state.label).toBe('Pregunta anterior');
				expect(state.disabled).toBe(false);
				expect(state.action).toBe('previous');
			});

			it('con opción seleccionada en pregunta posterior: debe deshabilitarse y quedar en gris', () => {
				const state = computeBackButtonState(2, 1, false);
				expect(state.label).toBe('Pregunta anterior');
				expect(state.disabled).toBe(true);
			});

			it('en estado de revisión en pregunta posterior: debe deshabilitarse y quedar en gris', () => {
				const state = computeBackButtonState(2, 1, true);
				expect(state.label).toBe('Pregunta anterior');
				expect(state.disabled).toBe(true);
			});
		});

		describe('6.3 Detección de Modo Solo Lectura para Preguntas Previas', () => {
			it('detecta como solo lectura una pregunta que ya tiene respuesta registrada en answers', () => {
				const answers = [{ correct: true, category: 'privacy' }];
				expect(isQuestionReadOnly(answers, 0)).toBe(true);
			});

			it('detecta como interactiva/no leída una pregunta sin respuesta previa registrada', () => {
				const answers = [{ correct: true, category: 'privacy' }];
				expect(isQuestionReadOnly(answers, 1)).toBe(false);
			});
		});
	});

	describe('7. Estado Visual y Accesibilidad del Botón de Historial (computeHistoryToggleState)', () => {
		it('cuando el panel está ABIERTO: la flecha debe apuntar hacia arriba (↑) y ariaExpanded debe ser true', () => {
			const state = computeHistoryToggleState(true);
			expect(state.isOpen).toBe(true);
			expect(state.arrow).toBe('↑');
			expect(state.ariaExpanded).toBe(true);
		});

		it('cuando el panel está CERRADO: la flecha debe apuntar hacia abajo (↓) y ariaExpanded debe ser false', () => {
			const state = computeHistoryToggleState(false);
			expect(state.isOpen).toBe(false);
			expect(state.arrow).toBe('↓');
			expect(state.ariaExpanded).toBe(false);
		});

		it('transición de alternancia: de cerrado a abierto cambia flecha de ↓ a ↑', () => {
			let isPanelOpen = false;
			let state = computeHistoryToggleState(isPanelOpen);
			expect(state.arrow).toBe('↓');

			isPanelOpen = !isPanelOpen;
			state = computeHistoryToggleState(isPanelOpen);
			expect(state.arrow).toBe('↑');
			expect(state.ariaExpanded).toBe(true);

			isPanelOpen = !isPanelOpen;
			state = computeHistoryToggleState(isPanelOpen);
			expect(state.arrow).toBe('↓');
			expect(state.ariaExpanded).toBe(false);
		});
	});

	describe('8. Control de Inventario y Métricas de Cobertura (computeCoverageMetrics)', () => {
		const totalPool = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10'];

		it('debe calcular métricas con 0 intentos previos (0% cobertura)', () => {
			const metrics = computeCoverageMetrics(totalPool, []);
			expect(metrics.totalAvailable).toBe(10);
			expect(metrics.practicedCount).toBe(0);
			expect(metrics.coveragePercent).toBe(0);
			expect(metrics.unseenCount).toBe(10);
			expect(metrics.unseenQuestionIds).toEqual(totalPool);
		});

		it('debe calcular métricas deduplicando preguntas repetidas en varios exámenes', () => {
			const attempt1 = ['q1', 'q2', 'q3'];
			const attempt2 = ['q2', 'q3', 'q4', 'q5']; // q2 y q3 repetidas
			const metrics = computeCoverageMetrics(totalPool, [attempt1, attempt2]);

			expect(metrics.totalAvailable).toBe(10);
			expect(metrics.practicedCount).toBe(5); // q1, q2, q3, q4, q5
			expect(metrics.coveragePercent).toBe(50);
			expect(metrics.unseenCount).toBe(5);
			expect(metrics.unseenQuestionIds).toEqual(['q6', 'q7', 'q8', 'q9', 'q10']);
		});

		it('debe calcular 100% de cobertura cuando todas las preguntas han salido', () => {
			const attempt = [...totalPool];
			const metrics = computeCoverageMetrics(totalPool, [attempt]);

			expect(metrics.totalAvailable).toBe(10);
			expect(metrics.practicedCount).toBe(10);
			expect(metrics.coveragePercent).toBe(100);
			expect(metrics.unseenCount).toBe(0);
			expect(metrics.unseenQuestionIds).toEqual([]);
		});
	});

	describe('9. Extracción y Filtrado de Preguntas Falladas (extractFailedQuestions)', () => {
		const sampleQuestions = [
			{ id: 'q1', balotario: 'Balotario 1', number: 1, question: '¿Pregunta 1?' },
			{ id: 'q2', balotario: 'Balotario 1', number: 2, question: '¿Pregunta 2?' },
			{ id: 'q3', balotario: 'Balotario 1', number: 3, question: '¿Pregunta 3?' },
		];

		it('debe retornar únicamente las preguntas donde correct === false', () => {
			const answers = [
				{ correct: true },
				{ correct: false },
				{ correct: true },
			];
			const failed = extractFailedQuestions(sampleQuestions, answers);
			expect(failed.length).toBe(1);
			expect(failed[0].id).toBe('q2');
		});

		it('debe retornar un arreglo vacío si el usuario acertó todas las preguntas', () => {
			const answers = [
				{ correct: true },
				{ correct: true },
				{ correct: true },
			];
			const failed = extractFailedQuestions(sampleQuestions, answers);
			expect(failed.length).toBe(0);
		});

		it('debe retornar todas las preguntas si el usuario falló todas', () => {
			const answers = [
				{ correct: false },
				{ correct: false },
				{ correct: false },
			];
			const failed = extractFailedQuestions(sampleQuestions, answers);
			expect(failed.length).toBe(3);
		});
	});

	describe('10. Consolidación de Preguntas Falladas en Todos los Exámenes (extractAllHistoricalFailedQuestions)', () => {
		const allPool = [
			{ id: 'q1', text: 'P1' },
			{ id: 'q2', text: 'P2' },
			{ id: 'q3', text: 'P3' },
			{ id: 'q4', text: 'P4' },
		];

		it('debe consolidar y deduplicar preguntas falladas de múltiples exámenes', () => {
			const attempts = [
				{ failed_questions: JSON.stringify([{ id: 'q1' }, { id: 'q2' }]) },
				{ failed_questions: JSON.stringify([{ id: 'q2' }, { id: 'q3' }]) }, // q2 repetida
			];
			const result = extractAllHistoricalFailedQuestions(allPool, attempts);
			expect(result.map((q) => q.id)).toEqual(['q1', 'q2', 'q3']);
		});

		it('debe retornar vacío si no hay intentos o si no hay preguntas falladas', () => {
			expect(extractAllHistoricalFailedQuestions(allPool, [])).toEqual([]);
			expect(
				extractAllHistoricalFailedQuestions(allPool, [{ failed_questions: '[]' }]),
			).toEqual([]);
		});

		it('debe manejar entradas con JSON corrupto o nulo de manera segura', () => {
			const attempts = [
				{ failed_questions: 'invalid json' },
				{ failed_questions: undefined },
				{ failed_questions: JSON.stringify([{ id: 'q4' }]) },
			];
			const result = extractAllHistoricalFailedQuestions(allPool, attempts);
			expect(result.map((q) => q.id)).toEqual(['q4']);
		});
	});

	describe('11. Selección de Preguntas No Vistas por Test Específico (selectUnseenQuestionsForBalotario)', () => {
		const samplePool = [
			{ id: 't1-1', balotario: 'Preguntas tutoría guiada' },
			{ id: 't1-2', balotario: 'Preguntas tutoría guiada' },
			{ id: 't1-3', balotario: 'Preguntas tutoría guiada' },
			{ id: 't1-4', balotario: 'Preguntas tutoría guiada' },
			{ id: 'b1-1', balotario: 'Balotario 1' },
			{ id: 'b1-2', balotario: 'Balotario 1' },
		];

		it('debe retornar todas las preguntas del test si no hay intentos previos', () => {
			const res = selectUnseenQuestionsForBalotario(
				samplePool,
				'Preguntas tutoría guiada',
				[],
			);
			expect(res.totalInBalotario).toBe(4);
			expect(res.unseenInBalotario).toBe(4);
			expect(res.completedBalotario).toBe(false);
			expect(res.pool.map((q) => q.id)).toEqual(['t1-1', 't1-2', 't1-3', 't1-4']);
		});

		it('debe excluir preguntas ya vistas en intentos previos del mismo test', () => {
			const res = selectUnseenQuestionsForBalotario(
				samplePool,
				'Preguntas tutoría guiada',
				[['t1-1', 't1-3'], ['b1-1']],
			);
			expect(res.totalInBalotario).toBe(4);
			expect(res.unseenInBalotario).toBe(2);
			expect(res.completedBalotario).toBe(false);
			expect(res.pool.map((q) => q.id)).toEqual(['t1-2', 't1-4']);
		});

		it('debe hacer fallback al banco completo del test con completedBalotario=true cuando todas ya fueron vistas', () => {
			const res = selectUnseenQuestionsForBalotario(
				samplePool,
				'Preguntas tutoría guiada',
				[['t1-1', 't1-2'], ['t1-3', 't1-4']],
			);
			expect(res.totalInBalotario).toBe(4);
			expect(res.unseenInBalotario).toBe(0);
			expect(res.completedBalotario).toBe(true);
			expect(res.pool.map((q) => q.id)).toEqual(['t1-1', 't1-2', 't1-3', 't1-4']);
		});

		it('debe manejar un test inexistente o vacío de forma segura', () => {
			const res = selectUnseenQuestionsForBalotario(
				samplePool,
				'Test Inexistente',
				[['t1-1']],
			);
			expect(res.totalInBalotario).toBe(0);
			expect(res.unseenInBalotario).toBe(0);
			expect(res.completedBalotario).toBe(false);
			expect(res.pool).toEqual([]);
		});

		it('parseAttemptQuestionIds debe parsear arreglos válidos y tolerar JSON corrupto o nulo', () => {
			const parsed = parseAttemptQuestionIds([
				{ question_ids: JSON.stringify(['q1', 'q2']) },
				{ question_ids: 'json invalido' },
				{ question_ids: null },
				{ question_ids: JSON.stringify([123, 'q3']) },
			]);
			expect(parsed).toEqual([['q1', 'q2'], [], [], ['q3']]);
		});
	});

	describe('12. Progreso, Revisión de Preguntas Terminadas y Reinicio por Test (computeBalotarioProgress)', () => {
		const samplePool = [
			{ id: 'tg-1', balotario: 'Preguntas tutoría guiada' },
			{ id: 'tg-2', balotario: 'Preguntas tutoría guiada' },
			{ id: 'tg-3', balotario: 'Preguntas tutoría guiada' },
			{ id: 'tg-4', balotario: 'Preguntas tutoría guiada' },
			{ id: 'b1-1', balotario: 'Balotario 1' },
		];

		it('filterAttemptsAfterReset debe retornar solo intentos posteriores a resetAt', () => {
			const attempts = [
				{ created_at: '2026-12-01T10:00:00.000Z', question_ids: '["tg-1"]' },
				{ created_at: '2026-12-10T10:00:00.000Z', question_ids: '["tg-2"]' },
				{ created_at: '2026-12-15T10:00:00.000Z', question_ids: '["tg-3"]' },
			];
			const filtered = filterAttemptsAfterReset(attempts, '2026-12-10T10:00:00.000Z');
			expect(filtered.length).toBe(1);
			expect(filtered[0].created_at).toBe('2026-12-15T10:00:00.000Z');
		});

		it('filterAttemptsAfterReset debe retornar todos si resetAt es nulo o inválido', () => {
			const attempts = [{ created_at: '2026-12-01T10:00:00.000Z' }];
			expect(filterAttemptsAfterReset(attempts, null)).toEqual(attempts);
			expect(filterAttemptsAfterReset(attempts, 'fecha-invalida')).toEqual(attempts);
		});

		it('debe calcular preguntas terminadas, pendientes y porcentaje antes de reiniciar', () => {
			const attempts = [
				{
					created_at: '2026-12-01T10:00:00.000Z',
					question_ids: JSON.stringify(['tg-1', 'tg-3', 'b1-1']),
				},
			];
			const progress = computeBalotarioProgress(
				samplePool,
				'Preguntas tutoría guiada',
				attempts,
				null,
			);
			expect(progress.totalInBalotario).toBe(4);
			expect(progress.completedCount).toBe(2);
			expect(progress.unseenInBalotario).toBe(2);
			expect(progress.coveragePercent).toBe(50);
			expect(progress.completedBalotario).toBe(false);
			expect(progress.completedQuestions.map((q) => q.id)).toEqual(['tg-1', 'tg-3']);
			expect(progress.unseenPool.map((q) => q.id)).toEqual(['tg-2', 'tg-4']);
		});

		it('debe reiniciar el contador a 0 tras resetAt y contar solo el nuevo ciclo', () => {
			const attempts = [
				{
					created_at: '2026-12-01T10:00:00.000Z',
					question_ids: JSON.stringify(['tg-1', 'tg-2', 'tg-3', 'tg-4']),
				},
				{
					created_at: '2026-12-22T12:00:00.000Z',
					question_ids: JSON.stringify(['tg-2']),
				},
			];
			const progressAfterReset = computeBalotarioProgress(
				samplePool,
				'Preguntas tutoría guiada',
				attempts,
				'2026-12-20T00:00:00.000Z',
			);
			expect(progressAfterReset.completedCount).toBe(1);
			expect(progressAfterReset.unseenInBalotario).toBe(3);
			expect(progressAfterReset.coveragePercent).toBe(25);
			expect(progressAfterReset.completedBalotario).toBe(false);
			expect(progressAfterReset.completedQuestions.map((q) => q.id)).toEqual(['tg-2']);
			expect(progressAfterReset.unseenPool.map((q) => q.id)).toEqual(['tg-1', 'tg-3', 'tg-4']);
		});

		it('debe marcar completedBalotario=true cuando se completan todas las preguntas del ciclo', () => {
			const attempts = [
				{
					created_at: '2026-12-22T12:00:00.000Z',
					question_ids: JSON.stringify(['tg-1', 'tg-2', 'tg-3', 'tg-4']),
				},
			];
			const progress = computeBalotarioProgress(
				samplePool,
				'Preguntas tutoría guiada',
				attempts,
				'2026-12-20T00:00:00.000Z',
			);
			expect(progress.completedCount).toBe(4);
			expect(progress.unseenInBalotario).toBe(0);
			expect(progress.coveragePercent).toBe(100);
			expect(progress.completedBalotario).toBe(true);
			expect(progress.unseenPool.length).toBe(4);
		});
	});

	describe('13. Persistencia de Sesión en Espera / Standby (serializeActiveSession & restoreActiveSession)', () => {
		const catalog = [
			{ id: 'q1', text: 'Pregunta 1' },
			{ id: 'q2', text: 'Pregunta 2' },
			{ id: 'q3', text: 'Pregunta 3' },
		];

		it('debe serializar y restaurar exactamente el estado de la sesión sin mutar arreglos', () => {
			const serialized = serializeActiveSession({
				certification: 'claude-certified-developer',
				balotario: 'Preguntas tutoría guiada',
				questions: catalog,
				current: 1,
				selected: ['B'],
				reviewed: false,
				answers: [{ correct: true, category: 'cat1' }, undefined],
				selections: [['A'], ['B']],
				isTranslated: true,
			});

			expect(serialized.questionIds).toEqual(['q1', 'q2', 'q3']);
			expect(serialized.answers).toEqual([{ correct: true, category: 'cat1' }, null]);

			const restored = restoreActiveSession(serialized, catalog);
			expect(restored).not.toBeNull();
			expect(restored?.questions.map((q) => q.id)).toEqual(['q1', 'q2', 'q3']);
			expect(restored?.balotario).toBe('Preguntas tutoría guiada');
			expect(restored?.current).toBe(1);
			expect(restored?.selected).toEqual(['B']);
			expect(restored?.reviewed).toBe(false);
			expect(restored?.answers).toEqual([{ correct: true, category: 'cat1' }, undefined]);
			expect(restored?.selections).toEqual([['A'], ['B']]);
			expect(restored?.isTranslated).toBe(true);
			expect(restored?.answeredCount).toBe(1);
		});

		it('debe retornar null si la sesión es nula, vacía o contiene una pregunta inexistente', () => {
			expect(restoreActiveSession(null, catalog)).toBeNull();
			expect(
				restoreActiveSession(
					{
						certification: 'gh-300',
						balotario: null,
						questionIds: [],
						current: 0,
						selected: [],
						reviewed: false,
						answers: [],
						selections: [],
						isTranslated: false,
					},
					catalog,
				),
			).toBeNull();
			expect(
				restoreActiveSession(
					{
						certification: 'gh-300',
						balotario: null,
						questionIds: ['q1', 'no-existe'],
						current: 0,
						selected: [],
						reviewed: false,
						answers: [],
						selections: [],
						isTranslated: false,
					},
					catalog,
				),
			).toBeNull();
		});

		it('debe acotar current dentro del rango válido al serializar y restaurar', () => {
			const restored = restoreActiveSession(
				{
					certification: 'gh-300',
					balotario: null,
					questionIds: ['q1', 'q2'],
					current: 99,
					selected: [],
					reviewed: false,
					answers: [],
					selections: [],
					isTranslated: false,
				},
				catalog,
			);
			expect(restored?.current).toBe(1);
		});
	});
});
