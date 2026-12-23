import type { APIRoute } from 'astro';
import { getDatabase } from '../../utils/db';

interface ResetRow {
	balotario: string;
	reset_at: string;
}

export const GET: APIRoute = async ({ request }) => {
	const db = await getDatabase();
	const url = new URL(request.url);
	const certification = url.searchParams.get('certification') || 'gh-300';
	const rows = db
		.prepare('SELECT balotario, reset_at FROM balotario_resets WHERE certification = ?')
		.all(certification) as ResetRow[];

	const resets: Record<string, string> = {};
	for (const row of rows) {
		resets[row.balotario] = row.reset_at;
	}

	return new Response(JSON.stringify({ resets }), {
		headers: { 'Content-Type': 'application/json' },
	});
};

export const POST: APIRoute = async ({ request }) => {
	try {
		const body = await request.json();
		const certification = typeof body.certification === 'string' && body.certification.trim()
			? body.certification.trim()
			: 'gh-300';
		const balotario = typeof body.balotario === 'string' ? body.balotario.trim() : '';

		if (!balotario) {
			return new Response(JSON.stringify({ error: 'Falta el campo balotario' }), {
				status: 400,
				headers: { 'Content-Type': 'application/json' },
			});
		}

		const resetAt = new Date().toISOString();
		const db = await getDatabase();
		db.prepare(
			`INSERT INTO balotario_resets (certification, balotario, reset_at)
			 VALUES (?, ?, ?)
			 ON CONFLICT(certification, balotario) DO UPDATE SET reset_at = excluded.reset_at`,
		).run(certification, balotario, resetAt);

		return new Response(JSON.stringify({ saved: true, balotario, resetAt }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' },
		});
	} catch {
		return new Response(JSON.stringify({ error: 'No se pudo reiniciar el progreso del test' }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' },
		});
	}
};
