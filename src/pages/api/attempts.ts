import type { APIRoute } from 'astro';
import { getDatabase } from '../../utils/db';

export const GET: APIRoute = async ({ request }) => {
	const db = await getDatabase();
	const url = new URL(request.url);
	const certification = url.searchParams.get('certification');
	const rows = certification
		? db.prepare('SELECT * FROM attempts WHERE certification = ? ORDER BY created_at DESC').all(certification)
		: db.prepare('SELECT * FROM attempts ORDER BY created_at DESC').all();
	return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
};

export const POST: APIRoute = async ({ request }) => {
	try {
		const attempt = await request.json();
		const required = ['balotario', 'totalQuestions', 'correctAnswers', 'incorrectAnswers', 'scorePercent', 'categorySummary'];
		if (required.some((field) => attempt[field] === undefined)) {
			return new Response(JSON.stringify({ error: 'Datos incompletos' }), { status: 400 });
		}
		const certification = attempt.certification || 'gh-300';
		const db = await getDatabase();
		db.prepare(`INSERT INTO attempts
			(created_at, certification, balotario, total_questions, correct_answers, incorrect_answers, score_percent, category_summary, failed_questions, question_ids)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
			new Date().toISOString(), certification, attempt.balotario, Number(attempt.totalQuestions), Number(attempt.correctAnswers),
			Number(attempt.incorrectAnswers), Number(attempt.scorePercent), JSON.stringify(attempt.categorySummary),
			JSON.stringify(attempt.failedQuestions || []), JSON.stringify(attempt.questionIds || []),
		);
		return new Response(JSON.stringify({ saved: true }), { status: 201, headers: { 'Content-Type': 'application/json' } });
	} catch {
		return new Response(JSON.stringify({ error: 'No se pudo guardar el examen' }), { status: 500 });
	}
};
