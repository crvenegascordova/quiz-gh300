import type { APIRoute } from 'astro';
import { getDatabase } from '../../utils/db';

interface ActiveSessionRow {
	certification: string;
	balotario: string | null;
	question_ids: string;
	current_index: number;
	selected: string;
	reviewed: number;
	answers: string;
	selections: string;
	is_translated: number;
	updated_at: string;
}

function safeJsonParse<T>(raw: string, fallback: T): T {
	try {
		return JSON.parse(raw) as T;
	} catch {
		return fallback;
	}
}

export const GET: APIRoute = async ({ request }) => {
	const db = await getDatabase();
	const url = new URL(request.url);
	const certification = url.searchParams.get('certification') || 'gh-300';
	const rows = db
		.prepare('SELECT * FROM active_sessions WHERE certification = ?')
		.all(certification) as ActiveSessionRow[];

	if (rows.length === 0) {
		return new Response(JSON.stringify({ session: null }), {
			headers: { 'Content-Type': 'application/json' },
		});
	}

	const row = rows[0];
	const session = {
		certification: row.certification,
		balotario: row.balotario,
		questionIds: safeJsonParse<string[]>(row.question_ids, []),
		current: row.current_index,
		selected: safeJsonParse<string[]>(row.selected, []),
		reviewed: Boolean(row.reviewed),
		answers: safeJsonParse<Array<{ correct: boolean; category: string } | null>>(row.answers, []),
		selections: safeJsonParse<string[][]>(row.selections, []),
		isTranslated: Boolean(row.is_translated),
		updatedAt: row.updated_at,
	};

	return new Response(JSON.stringify({ session }), {
		headers: { 'Content-Type': 'application/json' },
	});
};

export const PUT: APIRoute = async ({ request }) => {
	try {
		const body = await request.json();
		const certification =
			typeof body.certification === 'string' && body.certification.trim()
				? body.certification.trim()
				: 'gh-300';

		if (!Array.isArray(body.questionIds) || body.questionIds.length === 0) {
			return new Response(JSON.stringify({ error: 'Sesión inválida' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' },
			});
		}

		const balotario = typeof body.balotario === 'string' && body.balotario.trim()
			? body.balotario.trim()
			: null;
		const currentIndex = Math.max(0, Math.min(Number(body.current) || 0, body.questionIds.length - 1));
		const selected = Array.isArray(body.selected) ? body.selected : [];
		const reviewed = body.reviewed ? 1 : 0;
		const answers = Array.isArray(body.answers) ? body.answers : [];
		const selections = Array.isArray(body.selections) ? body.selections : [];
		const isTranslated = body.isTranslated ? 1 : 0;
		const updatedAt = new Date().toISOString();

		const db = await getDatabase();
		db.prepare(
			`INSERT INTO active_sessions
				(certification, balotario, question_ids, current_index, selected, reviewed, answers, selections, is_translated, updated_at)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			 ON CONFLICT(certification) DO UPDATE SET
				balotario = excluded.balotario,
				question_ids = excluded.question_ids,
				current_index = excluded.current_index,
				selected = excluded.selected,
				reviewed = excluded.reviewed,
				answers = excluded.answers,
				selections = excluded.selections,
				is_translated = excluded.is_translated,
				updated_at = excluded.updated_at`,
		).run(
			certification,
			balotario,
			JSON.stringify(body.questionIds),
			currentIndex,
			JSON.stringify(selected),
			reviewed,
			JSON.stringify(answers),
			JSON.stringify(selections),
			isTranslated,
			updatedAt,
		);

		return new Response(JSON.stringify({ saved: true, updatedAt }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' },
		});
	} catch {
		return new Response(JSON.stringify({ error: 'No se pudo guardar la sesión en espera' }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' },
		});
	}
};

export const DELETE: APIRoute = async ({ request }) => {
	try {
		const url = new URL(request.url);
		const certification = url.searchParams.get('certification') || 'gh-300';
		const db = await getDatabase();
		db.prepare('DELETE FROM active_sessions WHERE certification = ?').run(certification);
		return new Response(JSON.stringify({ deleted: true }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' },
		});
	} catch {
		return new Response(JSON.stringify({ error: 'No se pudo eliminar la sesión en espera' }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' },
		});
	}
};
