/**
 * Lógica cliente del simulador de certificaciones técnicas: renderizado de preguntas,
 * manejo de estado de sesión, navegación entre certificaciones y persistencia de intentos.
 * Reutiliza las funciones puras de src/utils/evaluation.ts para no duplicar reglas de negocio.
 */
import {
	computeBackButtonState,
	computeHistoryToggleState,
	computeQuizActions,
	computeCoverageMetrics,
	computeBalotarioProgress,
	filterAttemptsAfterReset,
	serializeActiveSession,
	restoreActiveSession,
	type RestoredActiveSession,
	extractFailedQuestions,
	extractAllHistoricalFailedQuestions,
	evaluateAnswer,
	isQuestionReadOnly,
	recordQuestionAnswer,
	buildReviewBreakdown,
	type QuizActionState,
	type ReviewBreakdown,
} from "../utils/evaluation";
import type { Attempt, AttemptPayload, CategorySummary, Question, FailedQuestionItem } from "../types/question";
import type { CertificationMeta } from "../types/certification";

interface QuizState {
	questions: Question[];
	current: number;
	selected: string[];
	reviewed: boolean;
	answers: Array<{ correct: boolean; category: string } | undefined>;
	selections: string[][];
}

function $<T extends HTMLElement = HTMLElement>(id: string): T {
	const element = document.getElementById(id);
	if (!element) {
		throw new Error(`No se encontró el elemento con id "${id}"`);
	}
	return element as T;
}

function createInitialState(): QuizState {
	return {
		questions: [],
		current: 0,
		selected: [],
		reviewed: false,
		answers: [],
		selections: [],
	};
}

export function initQuizPlatform(
	certifications: CertificationMeta[],
	questionsByCert: Record<string, Question[]>,
): void {
	let activeCert: CertificationMeta | null = null;
	let allQuestions: Question[] = [];
	let activeSessionBalotario: string | null = null;
	let pendingSavedSession: RestoredActiveSession<Question> | null = null;

	const state = createInitialState();

	function isQuizInProgress(): boolean {
		return !quizPanel.classList.contains("hidden") && state.questions.length > 0;
	}

	async function saveActiveSession(keepalive = false): Promise<void> {
		if (!activeCert || !isQuizInProgress()) return;
		const payload = serializeActiveSession({
			certification: activeCert.id,
			balotario: activeSessionBalotario,
			questions: state.questions,
			current: state.current,
			selected: state.selected,
			reviewed: state.reviewed,
			answers: state.answers,
			selections: state.selections,
			isTranslated,
		});
		try {
			await fetch("/api/active-session", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
				keepalive,
			});
		} catch {
			/* ignore transient network error */
		}
	}

	async function clearActiveSession(): Promise<void> {
		pendingSavedSession = null;
		$("resume-session-card").classList.add("hidden");
		if (!activeCert) return;
		try {
			await fetch(`/api/active-session?certification=${encodeURIComponent(activeCert.id)}`, {
				method: "DELETE",
			});
		} catch {
			/* ignore transient network error */
		}
	}

	async function checkAndRenderResumeBanner(): Promise<void> {
		const card = $("resume-session-card");
		if (!activeCert) {
			card.classList.add("hidden");
			pendingSavedSession = null;
			return;
		}
		try {
			const res = await fetch(`/api/active-session?certification=${encodeURIComponent(activeCert.id)}`);
			if (!res.ok) {
				card.classList.add("hidden");
				return;
			}
			const data = await res.json();
			const restored = restoreActiveSession(data?.session, allQuestions);
			if (!restored) {
				card.classList.add("hidden");
				pendingSavedSession = null;
				return;
			}
			pendingSavedSession = restored;
			const total = restored.questions.length;
			const percent = total > 0 ? Math.round((restored.answeredCount / total) * 100) : 0;
			const titleSuffix = restored.balotario
				? `: ${restored.balotario.replace(/Balotario/i, "Test")}`
				: "";
			$("resume-session-title").textContent = `Tienes un examen en curso${titleSuffix}`;
			$("resume-session-badge").textContent = `${restored.answeredCount} / ${total}`;
			$("resume-session-bar").style.width = `${percent}%`;

			const updatedLabel = restored.updatedAt
				? new Date(restored.updatedAt).toLocaleString("es-ES", {
						dateStyle: "short",
						timeStyle: "short",
					})
				: "";
			$("resume-session-meta").textContent =
				`Pregunta ${restored.current + 1} de ${total} · ${restored.answeredCount} respondidas${updatedLabel ? ` · Guardado el ${updatedLabel}` : ""}`;
			card.classList.remove("hidden");
		} catch {
			card.classList.add("hidden");
		}
	}

	function resumeSavedSession(): void {
		if (!pendingSavedSession) return;
		const saved = pendingSavedSession;
		activeSessionBalotario = saved.balotario;
		state.questions = [...saved.questions];
		state.current = saved.current;
		state.selected = [...saved.selected];
		state.reviewed = saved.reviewed;
		state.answers = [...saved.answers];
		state.selections = saved.selections.map((s) => [...s]);
		isTranslated = saved.isTranslated;
		updateTranslateButton();

		if (!historyPanel.classList.contains("hidden")) {
			historyPanel.classList.add("hidden");
			$("history-arrow").textContent = "↓";
			historyBtn.setAttribute("aria-expanded", "false");
		}

		setupPanel.classList.add("hidden");
		resultsPanel.classList.add("hidden");
		quizPanel.classList.remove("hidden");
		renderQuestion();
	}

	function escapeHtml(text: string): string {
		return text
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
	}

	async function fetchAttemptsAndResets(): Promise<{
		attempts: Attempt[];
		resets: Record<string, string>;
	}> {
		const certParam = activeCert ? `?certification=${encodeURIComponent(activeCert.id)}` : "";
		const [attemptsRes, resetsRes] = await Promise.all([
			fetch(`/api/attempts${certParam}`),
			fetch(`/api/test-resets${certParam}`),
		]);
		const attempts: Attempt[] = attemptsRes.ok ? await attemptsRes.json() : [];
		const resetsPayload = resetsRes.ok ? await resetsRes.json() : { resets: {} };
		return {
			attempts: Array.isArray(attempts) ? attempts : [],
			resets: resetsPayload?.resets && typeof resetsPayload.resets === "object" ? resetsPayload.resets : {},
		};
	}

	function renderCompletedQuestionsList(
		completedQuestions: Question[],
		cycleAttempts: Attempt[],
	): void {
		const listEl = $("completed-questions-list");
		const toggleBtn = $<HTMLButtonElement>("toggle-completed-questions-btn");
		const panelEl = $("completed-questions-panel");

		toggleBtn.textContent = `Revisar preguntas terminadas (${completedQuestions.length})`;
		toggleBtn.disabled = completedQuestions.length === 0;

		if (completedQuestions.length === 0) {
			panelEl.classList.add("hidden");
			toggleBtn.setAttribute("aria-expanded", "false");
			listEl.innerHTML = "";
			return;
		}

		// Determinar el último resultado conocido por pregunta en el ciclo actual (attempts viene DESC)
		const statusById = new Map<string, "correct" | "incorrect">();
		for (const attempt of cycleAttempts) {
			const failedSet = new Set<string>();
			if (attempt.failed_questions) {
				try {
					const items: FailedQuestionItem[] = JSON.parse(attempt.failed_questions);
					for (const f of items) {
						if (f?.id) failedSet.add(f.id);
					}
				} catch {
					/* ignore invalid json */
				}
			}
			if (attempt.question_ids) {
				try {
					const qIds: string[] = JSON.parse(attempt.question_ids);
					for (const qId of qIds) {
						if (!statusById.has(qId)) {
							statusById.set(qId, failedSet.has(qId) ? "incorrect" : "correct");
						}
					}
				} catch {
					/* ignore invalid json */
				}
			}
		}

		const sorted = [...completedQuestions].sort((a, b) => a.number - b.number);
		listEl.innerHTML = sorted
			.map((q) => {
				const lastStatus = statusById.get(q.id);
				const badgeHtml =
					lastStatus === "incorrect"
						? '<span class="completed-status-fail">Incorrecta</span>'
						: '<span class="completed-status-ok">Acertada</span>';
				const questionText =
					isTranslated && q.translations?.es?.question ? q.translations.es.question : q.question;
				const explanationText =
					isTranslated && q.translations?.es?.explanation
						? q.translations.es.explanation
						: q.explanation;
				const sourceHtml = q.source?.url
					? `<div><strong class="text-gh-blue">Fuente oficial:</strong> <a href="${escapeHtml(q.source.url)}" target="_blank" rel="noreferrer" class="text-gh-blue hover:underline">${escapeHtml(q.source.title || q.source.url)} ↗</a></div>`
					: "";

				return `
					<details class="completed-question-item">
						<summary class="completed-question-summary">
							<span><strong class="text-gh-blue mr-1.5">P${String(q.number).padStart(2, "0")}.</strong>${escapeHtml(questionText)}</span>
							${badgeHtml}
						</summary>
						<div class="completed-question-body">
							<div><strong class="text-[#7ee787]">Respuesta correcta:</strong> ${escapeHtml(q.correctAnswer)}</div>
							<div><strong class="text-[#f0f6fc]">Fundamento:</strong> ${escapeHtml(explanationText)}</div>
							${sourceHtml}
						</div>
					</details>
				`;
			})
			.join("");
	}

	async function resetTestProgress(balotario: string): Promise<boolean> {
		if (!balotario || balotario === "all" || balotario === "unseen" || balotario === "failed") {
			return false;
		}
		const displayName = balotario.replace(/Balotario/i, "Test");
		const confirmed = confirm(
			`¿Reiniciar "${displayName}" desde cero? Su contador volverá a 0 preguntas terminadas para practicarlo nuevamente. Tu historial de exámenes se conservará.`,
		);
		if (!confirmed) return false;

		const response = await fetch("/api/test-resets", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				certification: activeCert?.id || "gh-300",
				balotario,
			}),
		});
		return response.ok;
	}

	const certPanel = $("certification-panel");
	const setupPanel = $("setup-panel");
	const quizPanel = $("quiz-panel");
	const resultsPanel = $("results-panel");
	const historyPanel = $("history-panel");
	const reviewBox = $("review-box");

	const heroEyebrow = $("hero-eyebrow");
	const pageTitle = $("page-title");
	const heroDescription = $("hero-description");

	const changeCertBtn = $("change-cert-btn");
	const historyBtn = $("history-button");
	const studyGuideBtn = $("study-guide-btn");
	const translateBtn = $<HTMLButtonElement>("translate-button");

	let isTranslated = false;

	function updateTranslateButton(): void {
		if (isTranslated) {
			translateBtn.textContent = "Ver original (EN)";
			translateBtn.classList.add("active");
			translateBtn.title = "Volver al texto original en inglés";
		} else {
			translateBtn.textContent = "Traducir a español";
			translateBtn.classList.remove("active");
			translateBtn.title = "Traducir pregunta y opciones al español";
		}
	}

	function toggleTranslation(): void {
		isTranslated = !isTranslated;
		updateTranslateButton();
		renderQuestion();
		saveActiveSession().catch(() => {});
	}

	const abandonDialog = $<HTMLDialogElement>("abandon-dialog");
	const studyGuideDialog = $<HTMLDialogElement>("study-guide-dialog");
	const claudeStudyGuideDialog = $<HTMLDialogElement>("claude-study-guide-dialog");

	const HISTORY_PAGE_SIZE = 5;
	let historyAttemptsCache: Attempt[] = [];
	let historyCurrentPage = 1;

	function renderHistoryPage(): void {
		const historyList = $("history-list");
		if (!historyAttemptsCache.length) {
			historyList.innerHTML = '<p class="empty-history">Todavía no has completado ningún examen en esta certificación.</p>';
			return;
		}

		const totalPages = Math.max(1, Math.ceil(historyAttemptsCache.length / HISTORY_PAGE_SIZE));
		if (historyCurrentPage > totalPages) historyCurrentPage = totalPages;
		if (historyCurrentPage < 1) historyCurrentPage = 1;

		const start = (historyCurrentPage - 1) * HISTORY_PAGE_SIZE;
		const pageItems = historyAttemptsCache.slice(start, start + HISTORY_PAGE_SIZE);

		const tableHtml = `<div class="history-table-wrap"><table class="history-table"><thead><tr><th>Fecha</th><th>Test</th><th>Resultado</th><th>Preguntas</th><th>Acertadas</th><th>Incorrectas</th></tr></thead><tbody>${pageItems
			.map((attempt) => {
				const date = new Date(attempt.created_at).toLocaleString("es-ES", {
					dateStyle: "medium",
					timeStyle: "short",
				});
				let failedItems: FailedQuestionItem[] = [];
				if (attempt.failed_questions) {
					try {
						failedItems = JSON.parse(attempt.failed_questions);
					} catch {
						/* ignore invalid json */
					}
				}
				const failedSummaryHtml =
					failedItems.length > 0
						? `
						<div class="history-failed-section">
							<details class="history-failed-details">
								<summary class="history-failed-summary">Ver ${failedItems.length} falladas ▾</summary>
								<div class="history-failed-content">
									<ol>
										${failedItems
											.map(
												(item) => `
											<li><strong>${(item.balotario || "").replace(/Balotario/i, "Test")} - Pregunta ${String(item.number).padStart(2, "0")}:</strong> ${item.question}</li>
										`,
											)
											.join("")}
									</ol>
									<div class="mt-2.5 pt-2 border-t border-[#f85149]/30">
										<p class="m-0 mb-1.5 font-semibold text-[#ffdcd7]">¿Deseas generar un nuevo cuestionario corto únicamente con las preguntas que fallaste para volver a practicarlas?</p>
										<button type="button" class="button button-warning button-retry-attempt-failed" data-attempt-id="${attempt.id}" style="padding: 6px 12px; font-size: 0.8rem;">
											Practicar preguntas falladas (${failedItems.length}) <span>→</span>
										</button>
									</div>
								</div>
							</details>
						</div>
					`
						: "";

				const testDisplay = (attempt.balotario || "").replace(/Balotario/i, "Test");
				return `<tr><td data-label="Fecha">${date}</td><td data-label="Test">${testDisplay}${failedSummaryHtml}</td><td data-label="Resultado" class="history-score">${attempt.score_percent}%</td><td data-label="Preguntas">${attempt.total_questions}</td><td data-label="Acertadas" class="correct">${attempt.correct_answers}</td><td data-label="Incorrectas" class="incorrect">${attempt.incorrect_answers}</td></tr>`;
			})
			.join("")}</tbody></table></div>`;

		const paginationHtml =
			totalPages > 1
				? `
				<div class="history-pagination" aria-label="Paginación del historial">
					<button type="button" class="button button-secondary !py-1.5 !px-3 !text-xs" id="history-prev-page" ${historyCurrentPage === 1 ? "disabled" : ""}>← Anterior</button>
					<span class="history-pagination-info">Página ${historyCurrentPage} de ${totalPages} · ${historyAttemptsCache.length} exámenes</span>
					<button type="button" class="button button-secondary !py-1.5 !px-3 !text-xs" id="history-next-page" ${historyCurrentPage === totalPages ? "disabled" : ""}>Siguiente →</button>
				</div>
			`
				: `<div class="history-pagination"><span class="history-pagination-info">${historyAttemptsCache.length} examen${historyAttemptsCache.length === 1 ? "" : "es"} registrado${historyAttemptsCache.length === 1 ? "" : "s"}</span></div>`;

		historyList.innerHTML = tableHtml + paginationHtml;

		document.querySelectorAll<HTMLButtonElement>(".button-retry-attempt-failed").forEach((btn) => {
			btn.addEventListener("click", () => {
				const attemptId = Number(btn.getAttribute("data-attempt-id"));
				const targetAttempt = historyAttemptsCache.find((a) => a.id === attemptId);
				if (!targetAttempt || !targetAttempt.failed_questions) return;
				try {
					const items: FailedQuestionItem[] = JSON.parse(targetAttempt.failed_questions);
					const failedIds = items.map((i) => i.id);
					const matchedQuestions = allQuestions.filter((q) => failedIds.includes(q.id));
					if (matchedQuestions.length > 0) {
						startCustomQuiz(shuffle(matchedQuestions));
					}
				} catch {
					/* ignore invalid json */
				}
			});
		});

		document.getElementById("history-prev-page")?.addEventListener("click", () => {
			if (historyCurrentPage > 1) {
				historyCurrentPage -= 1;
				renderHistoryPage();
			}
		});
		document.getElementById("history-next-page")?.addEventListener("click", () => {
			if (historyCurrentPage < totalPages) {
				historyCurrentPage += 1;
				renderHistoryPage();
			}
		});
	}

	async function loadHistory(): Promise<void> {
		const certParam = activeCert ? `?certification=${encodeURIComponent(activeCert.id)}` : "";
		const response = await fetch(`/api/attempts${certParam}`);
		const attempts: Attempt[] = await response.json();

		historyAttemptsCache = attempts;
		historyCurrentPage = 1;
		renderHistoryPage();

		// Actualizar control de inventario y métricas de cobertura en el historial
		const allAttemptQuestionIds = attempts.map((a) => {
			try {
				return a.question_ids ? JSON.parse(a.question_ids) : [];
			} catch {
				return [];
			}
		});
		const allQuestionIds = allQuestions.map((q) => q.id);
		const metrics = computeCoverageMetrics(allQuestionIds, allAttemptQuestionIds);

		$("history-coverage-total").textContent = String(metrics.totalAvailable);
		$("history-coverage-practiced").textContent = `${metrics.practicedCount} (${metrics.coveragePercent}%)`;
		$("history-coverage-unseen").textContent = String(metrics.unseenCount);

		const historyUnseenPrompt = $("history-unseen-prompt");
		if (metrics.unseenCount > 0) {
			historyUnseenPrompt.classList.remove("hidden");
			$("history-unseen-count-btn").textContent = String(metrics.unseenCount);
			const inputEl = $<HTMLInputElement>("history-unseen-limit-input");
			inputEl.max = String(metrics.unseenCount);
			inputEl.value = String(Math.min(30, metrics.unseenCount));

			const startBtn = $("history-start-unseen-btn");
			startBtn.onclick = () => {
				const userLimit = Math.min(
					Math.max(Number(inputEl.value) || 1, 1),
					metrics.unseenCount,
				);
				const unseenList = allQuestions.filter((q) => metrics.unseenQuestionIds.includes(q.id));
				startCustomQuiz(shuffle(unseenList).slice(0, userLimit));
			};
		} else {
			historyUnseenPrompt.innerHTML = `
				<p class="text-sm font-bold text-[#3fb950] m-0">
					¡Felicitaciones! Has completado el 100% de cobertura del inventario (las ${allQuestionIds.length} preguntas ya han salido en tus exámenes).
				</p>
			`;
		}

		// Actualizar banco global de preguntas falladas en todos los exámenes
		const allHistoricalFailed = extractAllHistoricalFailedQuestions(allQuestions, attempts);
		const historyAllFailedContainer = $("history-all-failed-container");
		if (allHistoricalFailed.length > 0) {
			historyAllFailedContainer.classList.remove("hidden");
			$("history-total-failed-count").textContent = String(allHistoricalFailed.length);
			$("history-all-failed-btn-count").textContent = String(allHistoricalFailed.length);

			const failedLimitInput = $<HTMLInputElement>("history-all-failed-limit-input");
			failedLimitInput.max = String(allHistoricalFailed.length);
			failedLimitInput.value = String(Math.min(allHistoricalFailed.length, 10));

			$("history-all-failed-list").innerHTML = allHistoricalFailed
				.map(
					(q) => `
				<div class="failed-question-item">
					<span class="failed-question-badge">${q.balotario.replace(/Balotario/i, "Test")} · Pregunta ${String(q.number).padStart(2, "0")}</span>
					<div><strong>${q.question}</strong></div>
				</div>
			`,
				)
				.join("");

			const startAllFailedBtn = $("history-start-all-failed-btn");
			startAllFailedBtn.onclick = () => {
				const userLimit = Math.min(
					Math.max(Number(failedLimitInput.value) || 1, 1),
					allHistoricalFailed.length,
				);
				startCustomQuiz(shuffle(allHistoricalFailed).slice(0, userLimit));
			};
		} else {
			historyAllFailedContainer.classList.add("hidden");
		}
	}

	function toggleHistory(): void {
		const willBeHidden = !historyPanel.classList.contains("hidden");
		historyPanel.classList.toggle("hidden", willBeHidden);
		const toggleState = computeHistoryToggleState(!willBeHidden);
		const historyArrow = $("history-arrow");
		historyArrow.textContent = toggleState.arrow;
		historyBtn.setAttribute("aria-expanded", String(toggleState.ariaExpanded));
		if (toggleState.isOpen) {
			loadHistory().catch(() => {
				$("history-list").innerHTML =
					'<p class="empty-history">No se pudo cargar el historial.</p>';
			});
		}
	}

	function shuffle<T>(items: T[]): T[] {
		return [...items].sort(() => Math.random() - 0.5);
	}

	function startCustomQuiz(customQuestions: Question[], sessionBalotario: string | null = null): void {
		if (customQuestions.length === 0) return;
		activeSessionBalotario = sessionBalotario;
		if (!historyPanel.classList.contains("hidden")) {
			historyPanel.classList.add("hidden");
			$("history-arrow").textContent = "↓";
			historyBtn.setAttribute("aria-expanded", "false");
		}
		state.questions = [...customQuestions];
		state.current = 0;
		state.selected = [];
		state.reviewed = false;
		state.answers = [];
		state.selections = [];

		setupPanel.classList.add("hidden");
		resultsPanel.classList.add("hidden");
		quizPanel.classList.remove("hidden");
		renderQuestion();
		saveActiveSession().catch(() => {});
	}

	async function startQuiz(): Promise<void> {
		if (!historyPanel.classList.contains("hidden")) {
			historyPanel.classList.add("hidden");
			$("history-arrow").textContent = "↓";
			historyBtn.setAttribute("aria-expanded", "false");
		}
		const selectedBalotario = $<HTMLSelectElement>("balotario-select").value;
		const requestedLimit = Number($<HTMLInputElement>("question-limit").value);

		let pool: Question[];
		if (selectedBalotario === "all") {
			activeSessionBalotario = null;
			pool = allQuestions;
		} else if (selectedBalotario === "unseen") {
			activeSessionBalotario = null;
			try {
				const certParam = activeCert ? `?certification=${encodeURIComponent(activeCert.id)}` : "";
				const response = await fetch(`/api/attempts${certParam}`);
				const attempts: Attempt[] = await response.json();
				const questionIdLists = attempts.map((a) => {
					try {
						return a.question_ids ? JSON.parse(a.question_ids) : [];
					} catch {
						return [];
					}
				});
				const metrics = computeCoverageMetrics(
					allQuestions.map((q) => q.id),
					questionIdLists,
				);
				pool = allQuestions.filter((q) => metrics.unseenQuestionIds.includes(q.id));
				if (pool.length === 0) {
					alert("¡Ya has practicado todas las preguntas! Seleccionando del banco completo.");
					pool = allQuestions;
				}
			} catch {
				pool = allQuestions;
			}
		} else if (selectedBalotario === "failed") {
			activeSessionBalotario = null;
			try {
				const certParam = activeCert ? `?certification=${encodeURIComponent(activeCert.id)}` : "";
				const response = await fetch(`/api/attempts${certParam}`);
				const attempts: Attempt[] = await response.json();
				pool = extractAllHistoricalFailedQuestions(allQuestions, attempts);
				if (pool.length === 0) {
					alert("No tienes preguntas falladas registradas todavía en esta certificación. Seleccionando del banco completo.");
					pool = allQuestions;
				}
			} catch {
				pool = allQuestions;
			}
		} else {
			activeSessionBalotario = selectedBalotario;
			const balotarioFallback = allQuestions.filter((item) => item.balotario === selectedBalotario);
			try {
				const { attempts, resets } = await fetchAttemptsAndResets();
				const progress = computeBalotarioProgress(
					allQuestions,
					selectedBalotario,
					attempts,
					resets[selectedBalotario],
				);
				pool = progress.unseenPool;
				if (progress.completedBalotario) {
					const shouldReset = confirm(
						`¡Ya completaste las ${progress.totalInBalotario} preguntas de este test! ¿Deseas reiniciarlo desde cero ahora? (Si cancelas, se practicará sobre el banco completo del test).`,
					);
					if (shouldReset) {
						await fetch("/api/test-resets", {
							method: "POST",
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify({
								certification: activeCert?.id || "gh-300",
								balotario: selectedBalotario,
							}),
						});
					}
					pool = balotarioFallback;
				}
			} catch {
				pool = balotarioFallback;
			}
		}

		const limit = Math.min(Math.max(requestedLimit || 30, 1), pool.length);
		startCustomQuiz(shuffle(pool).slice(0, limit), activeSessionBalotario);
	}

	function renderQuestion(): void {
		const item = state.questions[state.current];
		const isReadOnly = isQuestionReadOnly(state.answers, state.current);

		$("progress-label").textContent = `Pregunta ${state.current + 1} de ${state.questions.length}`;
		$("progress-bar").style.width = `${((state.current + 1) / state.questions.length) * 100}%`;
		$("category-label").textContent = item.category.name;
		$("balotario-label").textContent = item.balotario.replace(/Balotario/i, "Test");
		$("question-number").textContent = String(item.number).padStart(2, "0");

		const hasTranslation = Boolean(item.translations?.es);
		const questionText = isTranslated && hasTranslation && item.translations?.es?.question
			? item.translations.es.question
			: item.question;
		$("question-text").textContent = questionText;

		const optionsContainer = $("options");
		optionsContainer.innerHTML = "";

		item.options.forEach((option, idx) => {
			const label = document.createElement("label");
			label.className = "option";
			label.setAttribute("data-option-id", option.id);
			label.style.setProperty("--opt-idx", String(idx));

			const isSelected = state.selected.includes(option.id);
			if (isSelected) {
				label.classList.add("selected");
			}

			const input = document.createElement("input");
			input.type = "checkbox";
			input.name = "quiz-option";
			input.value = option.id;
			input.checked = isSelected;
			input.disabled = state.reviewed || isReadOnly;

			input.addEventListener("change", () => {
				if (state.reviewed || isReadOnly) return;
				if (input.checked) {
					state.selected.push(option.id);
				} else {
					state.selected = state.selected.filter((id) => id !== option.id);
				}
				syncOptionsSelection();
				updateActions();
				saveActiveSession().catch(() => {});
			});

			const badge = document.createElement("span");
			badge.className = "option-badge";
			badge.textContent = option.id;

			const text = document.createElement("span");
			text.className = "option-text";

			const transOpt = isTranslated && hasTranslation
				? item.translations?.es?.options?.find((o) => o.id === option.id)
				: null;
			text.textContent = transOpt ? transOpt.text : option.text;

			label.appendChild(input);
			label.appendChild(badge);
			label.appendChild(text);
			optionsContainer.appendChild(label);
		});

		reviewBox.classList.add("hidden");
		syncOptionsSelection();
		updateActions();

		if (isReadOnly) {
			const prevAnswer = state.answers[state.current];
			if (prevAnswer) {
				applyReviewFormatting(prevAnswer.correct);
			}
		} else if (state.reviewed) {
			const currentAnswer = state.answers[state.current];
			if (currentAnswer) {
				applyReviewFormatting(currentAnswer.correct);
			}
		}
	}

	function syncOptionsSelection(): void {
		const options = document.querySelectorAll<HTMLLabelElement>(".option");
		options.forEach((opt) => {
			const optId = opt.getAttribute("data-option-id");
			if (optId && state.selected.includes(optId)) {
				opt.classList.add("selected");
			} else {
				opt.classList.remove("selected");
			}
		});
	}

	function updateActions(): void {
		const isReadOnly = isQuestionReadOnly(state.answers, state.current);
		const isEffectiveReviewed = state.reviewed || isReadOnly;
		const actionState: QuizActionState = computeQuizActions(
			isEffectiveReviewed,
			state.selected.length,
		);

		const reviewBtn = $<HTMLButtonElement>("review-button");
		const continueBtn = $<HTMLButtonElement>("continue-button");

		reviewBtn.disabled = actionState.reviewDisabled;
		reviewBtn.classList.toggle("hidden", !actionState.reviewVisible);

		continueBtn.disabled = actionState.continueDisabled;
		continueBtn.classList.toggle("hidden", !actionState.continueVisible);

		const backState = computeBackButtonState(
			state.current,
			state.selected.length,
			isEffectiveReviewed,
		);

		const backBtn = $<HTMLButtonElement>("back-button");
		backBtn.disabled = backState.disabled;
		backBtn.textContent = backState.label;

		if (backState.disabled) {
			backBtn.classList.add("opacity-50", "cursor-not-allowed");
		} else {
			backBtn.classList.remove("opacity-50", "cursor-not-allowed");
		}
	}

	function applyReviewFormatting(isCorrect: boolean): void {
		const item = state.questions[state.current];
		const options = document.querySelectorAll<HTMLLabelElement>(".option");

		const breakdown: ReviewBreakdown = buildReviewBreakdown(
			state.selected,
			item,
		);

		options.forEach((opt) => {
			const optId = opt.getAttribute("data-option-id");
			if (!optId) return;

			if (breakdown.correctAnswers.includes(optId)) {
				opt.classList.add("correct-option", "correct");
			}
			if (breakdown.incorrectSelected.some((inc) => inc.id === optId)) {
				opt.classList.add("incorrect-option", "incorrect");
			}
		});

		let structuredHtml = "";

		if (!isCorrect && breakdown.incorrectSelected.length > 0) {
			structuredHtml += `
				<div class="feedback-level level-discard mb-3 p-3 rounded-lg border border-[#f85149]/40 bg-[#1c0f13] text-[#ffdcd7]">
					<h4 class="text-xs font-bold uppercase tracking-wider text-[#ff7b72] mb-1.5 flex items-center gap-1.5">
						<span class="inline-block px-1.5 py-0.5 rounded bg-[#f85149]/20 text-[#ff7b72] text-[0.65rem] font-black tracking-wider uppercase">DESCARTE</span>
						<span>Motivo del error (por qué tu selección no es válida)</span>
					</h4>
					<div class="space-y-1.5 text-xs leading-relaxed">
						${breakdown.incorrectSelected
							.map(
								(inc) => `
							<div>
								<strong>Opción ${inc.id}:</strong> ${inc.rationale}
							</div>
						`,
							)
							.join("")}
					</div>
				</div>
			`;
		}

		const explanationText =
			isTranslated && item.translations?.es?.explanation
				? item.translations.es.explanation
				: breakdown.explanation;

		structuredHtml += `
			<div class="feedback-level level-justification mb-3 p-3 rounded-lg border border-[#238636]/40 bg-[#0c1f17] text-[#aff5b4]">
				<h4 class="text-xs font-bold uppercase tracking-wider text-[#3fb950] mb-1.5 flex items-center gap-1.5">
					<span class="inline-block px-1.5 py-0.5 rounded bg-[#238636]/20 text-[#7ee787] text-[0.65rem] font-black tracking-wider uppercase">FUNDAMENTO</span>
					<span>Fundamento de la respuesta correcta</span>
				</h4>
				<p class="text-xs m-0 leading-relaxed">${explanationText}</p>
			</div>
		`;

		if (breakdown.source) {
			structuredHtml += `
				<div class="feedback-level level-source p-2.5 rounded-lg border border-[#388bfd]/30 bg-[#0d1d3a] text-xs text-[#a5d6ff] flex items-center justify-between flex-wrap gap-2">
					<div class="flex items-center gap-1.5">
						<span class="inline-block px-1.5 py-0.5 rounded bg-[#388bfd]/20 text-gh-blue text-[0.65rem] font-black tracking-wider uppercase">OFICIAL</span>
						<span><strong>Fuente:</strong> ${breakdown.source.title}</span>
					</div>
					<a
						href="${breakdown.source.url}"
						target="_blank"
						rel="noreferrer"
						class="text-gh-blue font-bold hover:underline flex items-center gap-1 ml-auto"
					>
						Consultar documentación ↗
					</a>
				</div>
			`;
		}

		reviewBox.className = `review-box ${isCorrect ? "review-correct" : "review-incorrect"}`;
		reviewBox.innerHTML = `
			<div class="mb-3 font-bold text-sm ${isCorrect ? "text-[#3fb950]" : "text-[#f85149]"}">
				${isCorrect ? "✓ Respuesta correcta" : "✕ Respuesta incorrecta"}
			</div>
			${structuredHtml}
		`;
		reviewBox.classList.remove("hidden");
	}

	function reviewAnswer(): void {
		if (state.selected.length === 0 || state.reviewed) return;

		const item = state.questions[state.current];
		const evalResult = evaluateAnswer(state.selected, item.correctAnswer);
		state.reviewed = true;

		state.answers = recordQuestionAnswer(
			state.answers,
			state.current,
			evalResult,
			item.category.id,
		);

		state.selections[state.current] = [...state.selected];
		applyReviewFormatting(evalResult.isCorrect);
		updateActions();
		saveActiveSession().catch(() => {});
	}

	function scrollToQuestionTop(): void {
		try {
			quizPanel.scrollIntoView({ behavior: "smooth", block: "start" });
		} catch {
			window.scrollTo({ top: quizPanel.offsetTop - 16, behavior: "smooth" });
		}
	}

	function continueQuiz(): void {
		if (state.current < state.questions.length - 1) {
			state.current += 1;
			state.selected = state.selections[state.current] ? [...state.selections[state.current]] : [];
			state.reviewed = state.answers[state.current] !== undefined;
			renderQuestion();
			scrollToQuestionTop();
			saveActiveSession().catch(() => {});
		} else {
			showResults();
		}
	}

	function goBack(): void {
		const isFirst = state.current === 0;
		if (isFirst) {
			if (state.selected.length === 0 && !state.reviewed) {
				exitQuiz();
			}
			return;
		}

		if (state.current > 0 && !state.reviewed && state.selected.length === 0) {
			state.current -= 1;
			state.selected = state.selections[state.current] ? [...state.selections[state.current]] : [];
			state.reviewed = state.answers[state.current] !== undefined;
			renderQuestion();
			scrollToQuestionTop();
			saveActiveSession().catch(() => {});
		}
	}

	function exitQuiz(): void {
		clearActiveSession().catch(() => {});
		quizPanel.classList.add("hidden");
		setupPanel.classList.remove("hidden");
		updateSetupLimit().catch(() => {});
	}

	async function saveAttempt(correct: number, total: number, categoryIds: string[]): Promise<void> {
		const categorySummary: CategorySummary[] = categoryIds.map((id) => {
			const categoryQuestions = state.questions.filter((item) => item.category.id === id);
			const categoryCorrect = categoryQuestions.filter(
				(item) => state.answers[state.questions.indexOf(item)]?.correct,
			).length;
			return {
				name: categoryQuestions[0].category.name,
				correct: categoryCorrect,
				total: categoryQuestions.length,
			};
		});

		const failedItems: FailedQuestionItem[] = extractFailedQuestions(state.questions, state.answers).map((q) => ({
			id: q.id,
			certification: activeCert?.id,
			balotario: q.balotario,
			number: q.number,
			question: q.question,
		}));
		const questionIds = state.questions.map((q) => q.id);

		const balotarioSelect = $<HTMLSelectElement>("balotario-select");
		const payload: AttemptPayload = {
			certification: activeCert?.id || "gh-300",
			balotario: balotarioSelect.value === "all" ? "Todos los tests" : (balotarioSelect.options[balotarioSelect.selectedIndex]?.text || balotarioSelect.value),
			totalQuestions: total,
			correctAnswers: correct,
			incorrectAnswers: total - correct,
			scorePercent: Math.round((correct / total) * 100),
			categorySummary,
			failedQuestions: failedItems,
			questionIds,
		};
		await fetch("/api/attempts", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
		});
	}

	function showResults(): void {
		const correct = state.answers.filter((answer) => answer?.correct).length;
		const total = state.questions.length;
		const categories = [...new Set(state.questions.map((item) => item.category.id))];

		$("score-percent").textContent = `${Math.round((correct / total) * 100)}%`;
		$("score-summary").textContent = `${correct} de ${total} respuestas acertadas`;
		$("correct-count").textContent = String(correct);
		$("incorrect-count").textContent = String(total - correct);
		$("category-results-list").innerHTML = categories
			.map((id) => {
				const categoryQuestions = state.questions.filter((item) => item.category.id === id);
				const categoryCorrect = categoryQuestions.filter(
					(item) => state.answers[state.questions.indexOf(item)]?.correct,
				).length;
				const category = categoryQuestions[0].category;
				const percent = Math.round((categoryCorrect / categoryQuestions.length) * 100);
				return `<div class="category-result"><div><strong>${category.name}</strong><span>${categoryCorrect}/${categoryQuestions.length} acertadas</span></div><div class="category-track"><span style="width:${(categoryCorrect / categoryQuestions.length) * 100}%"></span></div><b>${percent}%</b></div>`;
			})
			.join("");

		// Sistema de registro y repaso de errores
		const failedQuestions = extractFailedQuestions(state.questions, state.answers);
		const failedContainer = $("failed-summary-container");
		if (failedQuestions.length > 0) {
			failedContainer.classList.remove("hidden");
			$("failed-count-btn").textContent = String(failedQuestions.length);
			$("failed-questions-list").innerHTML = failedQuestions
				.map(
					(q) => `
				<div class="failed-question-item">
					<span class="failed-question-badge">${q.balotario.replace(/Balotario/i, "Test")} · Pregunta ${String(q.number).padStart(2, "0")}</span>
					<div><strong>${q.question}</strong></div>
				</div>
			`,
				)
				.join("");

			const retryFailedBtn = $("retry-failed-btn");
			retryFailedBtn.onclick = () => {
				startCustomQuiz(shuffle(failedQuestions));
			};

			const retryAllHistoricalBtn = $("retry-all-historical-failed-btn");
			const certParam = activeCert ? `?certification=${encodeURIComponent(activeCert.id)}` : "";
			fetch(`/api/attempts${certParam}`)
				.then((res) => res.json())
				.then((attempts: Attempt[]) => {
					const allHist = extractAllHistoricalFailedQuestions(allQuestions, attempts);
					for (const q of failedQuestions) {
						if (!allHist.some((item) => item.id === q.id)) {
							allHist.push(q);
						}
					}
					if (allHist.length > 0) {
						retryAllHistoricalBtn.classList.remove("hidden");
						$("historical-failed-btn-count").textContent = String(allHist.length);
						retryAllHistoricalBtn.onclick = () => {
							startCustomQuiz(shuffle(allHist));
						};
					} else {
						retryAllHistoricalBtn.classList.add("hidden");
					}
				})
				.catch(() => {});
		} else {
			failedContainer.classList.add("hidden");
		}

		// Control de inventario y métricas de cobertura
		async function updateCoverage(): Promise<void> {
			let previousQuestionIdLists: string[][] = [];
			try {
				const certParam = activeCert ? `?certification=${encodeURIComponent(activeCert.id)}` : "";
				const res = await fetch(`/api/attempts${certParam}`);
				const attempts: Attempt[] = await res.json();
				previousQuestionIdLists = attempts.map((a) => {
					if (a.question_ids) {
						try {
							return JSON.parse(a.question_ids);
						} catch {
							return [];
						}
					}
					return [];
				});
			} catch {
				/* ignore fetch error */
			}

			const currentSessionIds = state.questions.map((q) => q.id);
			previousQuestionIdLists.push(currentSessionIds);

			const allQuestionIds = allQuestions.map((q) => q.id);
			const metrics = computeCoverageMetrics(allQuestionIds, previousQuestionIdLists);

			$("coverage-total").textContent = String(metrics.totalAvailable);
			$("coverage-practiced").textContent = `${metrics.practicedCount} (${metrics.coveragePercent}%)`;
			$("coverage-unseen").textContent = String(metrics.unseenCount);

			const unseenPrompt = $("unseen-quiz-prompt");
			if (metrics.unseenCount > 0) {
				unseenPrompt.classList.remove("hidden");
				$("unseen-count-btn").textContent = String(metrics.unseenCount);
				const resultsInput = $<HTMLInputElement>("results-unseen-limit-input");
				resultsInput.max = String(metrics.unseenCount);
				resultsInput.value = String(Math.min(30, metrics.unseenCount));

				const startUnseenBtn = $("start-unseen-btn");
				startUnseenBtn.onclick = () => {
					const userLimit = Math.min(
						Math.max(Number(resultsInput.value) || 1, 1),
						metrics.unseenCount,
					);
					const unseenList = allQuestions.filter((q) => metrics.unseenQuestionIds.includes(q.id));
					startCustomQuiz(shuffle(unseenList).slice(0, userLimit));
				};
			} else {
				unseenPrompt.innerHTML = `
					<p class="text-sm font-bold text-[#3fb950] m-0">
						¡Felicitaciones! Has completado el 100% de cobertura del inventario (las ${allQuestionIds.length} preguntas ya han salido en tus exámenes).
					</p>
				`;
			}
		}

		async function updateResultsTestProgress(): Promise<void> {
			const container = $("test-completed-container");
			const resetRow = $("results-reset-test-row");
			if (!activeSessionBalotario) {
				container.classList.add("hidden");
				container.classList.remove("is-complete");
				resetRow.classList.add("hidden");
				return;
			}
			const { attempts, resets } = await fetchAttemptsAndResets();
			const progress = computeBalotarioProgress(
				allQuestions,
				activeSessionBalotario,
				attempts,
				resets[activeSessionBalotario],
			);
			const displayName = activeSessionBalotario.replace(/Balotario/i, "Test");
			$("results-test-progress-title").textContent =
				`${displayName}: ${progress.completedCount} / ${progress.totalInBalotario} preguntas terminadas`;
			$("results-test-progress-percent").textContent = `${progress.coveragePercent}%`;
			$("results-test-progress-bar").style.width = `${progress.coveragePercent}%`;

			if (progress.completedBalotario) {
				container.classList.add("is-complete");
				$("results-test-progress-status").textContent =
					`Has completado todas las ${progress.totalInBalotario} preguntas de este test. Puedes reiniciarlo para volver a practicarlo desde cero.`;
				resetRow.classList.remove("hidden");
				const resultsResetBtn = $<HTMLButtonElement>("results-reset-test-btn");
				const targetBalotario = activeSessionBalotario;
				resultsResetBtn.onclick = async () => {
					const didReset = await resetTestProgress(targetBalotario);
					if (didReset) {
						$<HTMLSelectElement>("balotario-select").value = targetBalotario;
						restart();
					}
				};
			} else {
				container.classList.remove("is-complete");
				$("results-test-progress-status").textContent =
					`Te quedan ${progress.unseenInBalotario} preguntas aún no vistas en este test.`;
				resetRow.classList.add("hidden");
			}
			container.classList.remove("hidden");
		}

		clearActiveSession().catch(() => {});
		saveAttempt(correct, total, categories)
			.catch(() => {})
			.finally(() => {
				updateCoverage().catch(() => {});
				updateResultsTestProgress().catch(() => {});
			});

		quizPanel.classList.add("hidden");
		resultsPanel.classList.remove("hidden");
	}

	function restart(): void {
		resultsPanel.classList.add("hidden");
		setupPanel.classList.remove("hidden");
		updateSetupLimit().catch(() => {});
		checkAndRenderResumeBanner().catch(() => {});
	}

	async function updateSetupLimit(): Promise<void> {
		const selectedBalotario = $<HTMLSelectElement>("balotario-select").value;
		const limitInput = $<HTMLInputElement>("question-limit");
		const helpText = $("question-limit-help");
		const progressCard = $("test-progress-card");

		if (selectedBalotario === "all") {
			progressCard.classList.add("hidden");
			limitInput.max = String(allQuestions.length);
			helpText.textContent = `Entre 1 y ${allQuestions.length} preguntas`;
		} else if (selectedBalotario === "unseen") {
			progressCard.classList.add("hidden");
			try {
				const certParam = activeCert ? `?certification=${encodeURIComponent(activeCert.id)}` : "";
				const res = await fetch(`/api/attempts${certParam}`);
				const attempts: Attempt[] = await res.json();
				const qIds = attempts.map((a) => {
					try {
						return a.question_ids ? JSON.parse(a.question_ids) : [];
					} catch {
						return [];
					}
				});
				const metrics = computeCoverageMetrics(
					allQuestions.map((q) => q.id),
					qIds,
				);
				const max = Math.max(metrics.unseenCount, 1);
				limitInput.max = String(max);
				if (Number(limitInput.value) > max) limitInput.value = String(max);
				helpText.textContent = `Entre 1 y ${metrics.unseenCount} preguntas aún no vistas`;
			} catch {
				limitInput.max = String(allQuestions.length);
				helpText.textContent = `Entre 1 y ${allQuestions.length} preguntas`;
			}
		} else if (selectedBalotario === "failed") {
			progressCard.classList.add("hidden");
			try {
				const certParam = activeCert ? `?certification=${encodeURIComponent(activeCert.id)}` : "";
				const res = await fetch(`/api/attempts${certParam}`);
				const attempts: Attempt[] = await res.json();
				const failedList = extractAllHistoricalFailedQuestions(allQuestions, attempts);
				const max = Math.max(failedList.length, 1);
				limitInput.max = String(max);
				if (Number(limitInput.value) > max) limitInput.value = String(max);
				helpText.textContent = `Entre 1 y ${failedList.length} preguntas falladas acumuladas`;
			} catch {
				limitInput.max = String(allQuestions.length);
			}
		} else {
			const pool = allQuestions.filter((q) => q.balotario === selectedBalotario);
			try {
				const { attempts, resets } = await fetchAttemptsAndResets();
				const resetAt = resets[selectedBalotario];
				const progress = computeBalotarioProgress(
					allQuestions,
					selectedBalotario,
					attempts,
					resetAt,
				);
				const cycleAttempts = filterAttemptsAfterReset(attempts, resetAt);

				const effectiveMax = progress.completedBalotario
					? progress.totalInBalotario
					: Math.max(progress.unseenInBalotario, 1);
				limitInput.max = String(effectiveMax);
				if (Number(limitInput.value) > effectiveMax) limitInput.value = String(effectiveMax);

				progressCard.classList.remove("hidden");
				$("test-progress-label").textContent =
					`${progress.completedCount} / ${progress.totalInBalotario} terminadas`;
				$("test-progress-percent").textContent = `${progress.coveragePercent}%`;
				$("test-progress-bar").style.width = `${progress.coveragePercent}%`;

				const resetBtn = $("reset-test-progress-btn");
				resetBtn.classList.toggle("hidden", progress.completedCount === 0);

				if (progress.completedBalotario) {
					helpText.textContent = `Ya completaste las ${progress.totalInBalotario} preguntas de este test. Puedes reiniciarlo desde cero o practicar sobre el banco completo.`;
					$("test-progress-status").textContent =
						`Has terminado todas las preguntas de este test. Reinicia para volver a practicarlo desde cero con el contador en 0.`;
				} else if (progress.completedCount > 0) {
					helpText.textContent = `Entre 1 y ${progress.unseenInBalotario} preguntas aún no vistas de este test (${progress.totalInBalotario} en total)`;
					$("test-progress-status").textContent =
						`Te quedan ${progress.unseenInBalotario} preguntas pendientes por completar en este test.`;
				} else {
					helpText.textContent = `Entre 1 y ${progress.totalInBalotario} preguntas`;
					$("test-progress-status").textContent =
						`Aún no has completado preguntas en el ciclo actual de este test.`;
				}

				renderCompletedQuestionsList(progress.completedQuestions, cycleAttempts);
			} catch {
				progressCard.classList.add("hidden");
				limitInput.max = String(pool.length);
				if (Number(limitInput.value) > pool.length) limitInput.value = String(pool.length);
				helpText.textContent = `Entre 1 y ${pool.length} preguntas`;
			}
		}
	}

	function selectCertification(certId: string): void {
		const cert = certifications.find((c) => c.id === certId) || certifications[0];
		activeCert = cert;
		allQuestions = questionsByCert[cert.id] || [];

		// Actualizar Hero
		heroEyebrow.textContent = cert.badge;
		pageTitle.textContent = cert.title;
		heroDescription.textContent = cert.description;

		// Mostrar acciones
		changeCertBtn.classList.remove("hidden");
		historyBtn.classList.remove("hidden");
		studyGuideBtn.classList.remove("hidden");

		const fullGuideSpan = $("study-guide-btn-full");
		const shortGuideSpan = $("study-guide-btn-short");
		if (fullGuideSpan && shortGuideSpan) {
			fullGuideSpan.textContent = cert.studyGuideTitle;
			shortGuideSpan.textContent = cert.id === "claude-certified-developer" ? "Guía Claude" : "Guía GH-300";
		} else {
			studyGuideBtn.textContent = cert.studyGuideTitle;
		}

		if (cert.language === "en" || cert.id === "claude-certified-developer") {
			translateBtn.classList.remove("hidden");
		} else {
			translateBtn.classList.add("hidden");
		}
		isTranslated = false;
		updateTranslateButton();

		// Actualizar panel de configuración
		$("setup-question-count").textContent = `${allQuestions.length} preguntas disponibles`;

		const balotarios = [...new Set(allQuestions.map((q) => q.balotario))].sort();
		const balotarioSelect = $<HTMLSelectElement>("balotario-select");
		balotarioSelect.innerHTML = `
			<option value="all">Todos los tests</option>
			<option value="unseen">Solo preguntas aún no vistas</option>
			<option value="failed">Repasar preguntas falladas históricas</option>
			${balotarios.map((b) => `<option value="${b}">${b.replace(/Balotario/i, "Test")}</option>`).join("")}
		`;

		const limitInput = $<HTMLInputElement>("question-limit");
		limitInput.max = String(allQuestions.length);
		limitInput.value = String(Math.min(30, allQuestions.length));
		$("question-limit-help").textContent = `Entre 1 y ${allQuestions.length} preguntas`;

		// Ocultar selector y mostrar configuración
		certPanel.classList.add("hidden");
		setupPanel.classList.remove("hidden");
		quizPanel.classList.add("hidden");
		resultsPanel.classList.add("hidden");
		historyPanel.classList.add("hidden");

		loadHistory().catch(() => {});
		updateSetupLimit().catch(() => {});
		checkAndRenderResumeBanner().catch(() => {});
	}

	function returnToCertSelection(): void {
		if (isQuizInProgress()) {
			saveActiveSession(true).catch(() => {});
		}

		activeCert = null;
		allQuestions = [];

		heroEyebrow.textContent = "PLATAFORMA DE CERTIFICACIONES";
		pageTitle.textContent = "Simulador de Certificaciones Técnicas";
		heroDescription.textContent = "Evalúa tu nivel profesional mediante exámenes de práctica, retroalimentación y criterios de evaluación oficiales.";

		changeCertBtn.classList.add("hidden");
		historyBtn.classList.add("hidden");
		studyGuideBtn.classList.add("hidden");
		translateBtn.classList.add("hidden");
		isTranslated = false;
		updateTranslateButton();

		certPanel.classList.remove("hidden");
		setupPanel.classList.add("hidden");
		quizPanel.classList.add("hidden");
		resultsPanel.classList.add("hidden");
		historyPanel.classList.add("hidden");
	}

	// Registrar eventos de selección de certificación
	document.querySelectorAll<HTMLButtonElement>("[data-select-cert]").forEach((btn) => {
		btn.addEventListener("click", () => {
			const certId = btn.getAttribute("data-select-cert");
			if (certId) {
				selectCertification(certId);
			}
		});
	});

	changeCertBtn.addEventListener("click", returnToCertSelection);
	translateBtn.addEventListener("click", toggleTranslation);

	$("resume-session-btn").addEventListener("click", resumeSavedSession);
	$("discard-session-btn").addEventListener("click", async () => {
		const confirmed = confirm("¿Descartar el examen en espera? Perderás el progreso no finalizado de esa sesión.");
		if (!confirmed) return;
		await clearActiveSession();
	});
	window.addEventListener("pagehide", () => {
		if (isQuizInProgress()) {
			saveActiveSession(true).catch(() => {});
		}
	});
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "hidden" && isQuizInProgress()) {
			saveActiveSession(true).catch(() => {});
		}
	});

	$<HTMLSelectElement>("balotario-select").addEventListener("change", updateSetupLimit);
	$("toggle-completed-questions-btn").addEventListener("click", () => {
		const panelEl = $("completed-questions-panel");
		const toggleBtn = $<HTMLButtonElement>("toggle-completed-questions-btn");
		const willBeHidden = !panelEl.classList.contains("hidden");
		panelEl.classList.toggle("hidden", willBeHidden);
		toggleBtn.setAttribute("aria-expanded", String(!willBeHidden));
	});
	$("reset-test-progress-btn").addEventListener("click", async () => {
		const selectedBalotario = $<HTMLSelectElement>("balotario-select").value;
		const didReset = await resetTestProgress(selectedBalotario);
		if (didReset) {
			await updateSetupLimit();
		}
	});
	historyBtn.addEventListener("click", toggleHistory);
	$("history-refresh").addEventListener("click", () => loadHistory());
	$("start-button").addEventListener("click", startQuiz);
	$("back-button").addEventListener("click", goBack);
	$("abandon-button").addEventListener("click", () => abandonDialog.showModal());
	$("modal-cancel-btn").addEventListener("click", () => abandonDialog.close());
	$("modal-confirm-btn").addEventListener("click", () => {
		abandonDialog.close();
		exitQuiz();
	});
	abandonDialog.addEventListener("click", (event) => {
		const rect = abandonDialog.getBoundingClientRect();
		const isInDialog =
			rect.top <= event.clientY &&
			event.clientY <= rect.top + rect.height &&
			rect.left <= event.clientX &&
			event.clientX <= rect.left + rect.width;
		if (!isInDialog) abandonDialog.close();
	});
	$("review-button").addEventListener("click", reviewAnswer);
	$("continue-button").addEventListener("click", continueQuiz);
	$("restart-button").addEventListener("click", restart);

	studyGuideBtn.addEventListener("click", () => {
		if (activeCert?.id === "claude-certified-developer") {
			claudeStudyGuideDialog.showModal();
		} else {
			studyGuideDialog.showModal();
		}
	});

	$("study-guide-close-btn")?.addEventListener("click", () => studyGuideDialog.close());
	$("study-guide-dismiss-btn")?.addEventListener("click", () => studyGuideDialog.close());
	studyGuideDialog.addEventListener("click", (event) => {
		const rect = studyGuideDialog.getBoundingClientRect();
		const isInDialog =
			rect.top <= event.clientY &&
			event.clientY <= rect.top + rect.height &&
			rect.left <= event.clientX &&
			event.clientX <= rect.left + rect.width;
		if (!isInDialog) studyGuideDialog.close();
	});

	$("claude-study-guide-close-btn")?.addEventListener("click", () => claudeStudyGuideDialog.close());
	$("claude-study-guide-ok-btn")?.addEventListener("click", () => claudeStudyGuideDialog.close());
	claudeStudyGuideDialog.addEventListener("click", (event) => {
		const rect = claudeStudyGuideDialog.getBoundingClientRect();
		const isInDialog =
			rect.top <= event.clientY &&
			event.clientY <= rect.top + rect.height &&
			rect.left <= event.clientX &&
			event.clientX <= rect.left + rect.width;
		if (!isInDialog) claudeStudyGuideDialog.close();
	});
}

/**
 * Función heredada para compatibilidad directa
 */
export function initQuiz(allQuestions: Question[]): void {
	initQuizPlatform(
		[
			{
				id: "gh-300",
				code: "GH-300",
				title: "GitHub Copilot GH-300",
				subtitle: "Certificación oficial GitHub Copilot",
				description: "Mide tu dominio en GitHub Copilot",
				provider: "GitHub / Microsoft",
				badge: "CERTIFICACIÓN GH-300",
				accentColor: "#238636",
				badgeBg: "bg-[#238636]/15",
				badgeBorder: "border-[#238636]/40",
				badgeImageUrl: "https://learn.microsoft.com/en-us/media/learn/certification/badges/github-copilot.svg",
				studyGuideTitle: "Guía oficial de estudio GH-300",
				topics: [],
			},
		],
		{ "gh-300": allQuestions },
	);
}
