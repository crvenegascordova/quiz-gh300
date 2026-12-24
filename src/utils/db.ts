import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const databasePath = join(process.cwd(), 'data', 'quiz-history.sqlite');

export interface DatabaseClient {
	exec(sql: string): void;
	prepare(sql: string): {
		all(...params: unknown[]): unknown[];
		run(...params: unknown[]): unknown;
	};
}

let database: DatabaseClient | undefined;

export async function getDatabase(): Promise<DatabaseClient> {
	if (!database) {
		mkdirSync(dirname(databasePath), { recursive: true });
		if (typeof process !== 'undefined' && process.versions?.bun) {
			const mod = ['bun', 'sqlite'].join(':');
			const { Database } = await import(/* @vite-ignore */ mod);
			database = new Database(databasePath) as unknown as DatabaseClient;
		} else {
			const mod = ['node', 'sqlite'].join(':');
			const { DatabaseSync } = await import(/* @vite-ignore */ mod);
			database = new DatabaseSync(databasePath) as unknown as DatabaseClient;
		}
		database.exec(`CREATE TABLE IF NOT EXISTS attempts (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			created_at TEXT NOT NULL,
			certification TEXT DEFAULT 'gh-300',
			balotario TEXT NOT NULL,
			total_questions INTEGER NOT NULL,
			correct_answers INTEGER NOT NULL,
			incorrect_answers INTEGER NOT NULL,
			score_percent INTEGER NOT NULL,
			category_summary TEXT NOT NULL,
			failed_questions TEXT DEFAULT '[]',
			question_ids TEXT DEFAULT '[]'
		)`);
		database.exec(`CREATE TABLE IF NOT EXISTS balotario_resets (
			certification TEXT NOT NULL,
			balotario TEXT NOT NULL,
			reset_at TEXT NOT NULL,
			PRIMARY KEY (certification, balotario)
		)`);
		database.exec(`CREATE TABLE IF NOT EXISTS active_sessions (
			certification TEXT PRIMARY KEY,
			balotario TEXT,
			question_ids TEXT NOT NULL,
			current_index INTEGER NOT NULL,
			selected TEXT NOT NULL,
			reviewed INTEGER NOT NULL,
			answers TEXT NOT NULL,
			selections TEXT NOT NULL,
			is_translated INTEGER NOT NULL DEFAULT 0,
			updated_at TEXT NOT NULL
		)`);
		try {
			database.exec(`ALTER TABLE attempts ADD COLUMN certification TEXT DEFAULT 'gh-300'`);
		} catch {
			// Columna ya existe
		}
		try {
			database.exec(`ALTER TABLE attempts ADD COLUMN failed_questions TEXT DEFAULT '[]'`);
		} catch {
			// Columna ya existe
		}
		try {
			database.exec(`ALTER TABLE attempts ADD COLUMN question_ids TEXT DEFAULT '[]'`);
		} catch {
			// Columna ya existe
		}
	}
	return database;
}
