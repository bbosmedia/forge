import initSqlJs, { type Database } from "sql.js";

const DB_NAME = "notes-db";
const STORE_NAME = "sqlite";
const KEY = "main";

let dbPromise: Promise<Database> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function openIdb(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, 1);
		req.onupgradeneeded = () => {
			req.result.createObjectStore(STORE_NAME);
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

async function loadFromIdb(): Promise<Uint8Array | null> {
	const idb = await openIdb();
	return new Promise((resolve, reject) => {
		const tx = idb.transaction(STORE_NAME, "readonly");
		const req = tx.objectStore(STORE_NAME).get(KEY);
		req.onsuccess = () => resolve((req.result as Uint8Array | undefined) ?? null);
		req.onerror = () => reject(req.error);
	});
}

async function saveToIdb(bytes: Uint8Array): Promise<void> {
	const idb = await openIdb();
	return new Promise((resolve, reject) => {
		const tx = idb.transaction(STORE_NAME, "readwrite");
		tx.objectStore(STORE_NAME).put(bytes, KEY);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
	});
}

export async function getDb(): Promise<Database> {
	if (!dbPromise) {
		dbPromise = (async () => {
			const SQL = await initSqlJs({ locateFile: () => "/sql-wasm.wasm" });
			const existing = await loadFromIdb();
			const db = existing ? new SQL.Database(existing) : new SQL.Database();
			db.run(`
				CREATE TABLE IF NOT EXISTS notes (
					id TEXT PRIMARY KEY,
					parent_id TEXT,
					title TEXT NOT NULL DEFAULT '',
					blocks TEXT NOT NULL DEFAULT '[]',
					icon TEXT,
					sort_order INTEGER NOT NULL DEFAULT 0,
					created_at TEXT NOT NULL,
					updated_at TEXT NOT NULL
				);
				CREATE INDEX IF NOT EXISTS idx_notes_parent ON notes(parent_id);
				CREATE INDEX IF NOT EXISTS idx_notes_updated ON notes(updated_at DESC);

				CREATE TABLE IF NOT EXISTS habits (
					id TEXT PRIMARY KEY,
					name TEXT NOT NULL,
					icon TEXT,
					color TEXT NOT NULL DEFAULT '#5e6ad2',
					target_per_week INTEGER NOT NULL DEFAULT 7,
					sort_order INTEGER NOT NULL DEFAULT 0,
					created_at TEXT NOT NULL
				);

				CREATE TABLE IF NOT EXISTS habit_logs (
					habit_id TEXT NOT NULL,
					date TEXT NOT NULL,
					PRIMARY KEY (habit_id, date)
				);
				CREATE INDEX IF NOT EXISTS idx_habit_logs_date ON habit_logs(date);

				CREATE TABLE IF NOT EXISTS goals (
					id TEXT PRIMARY KEY,
					title TEXT NOT NULL,
					description TEXT NOT NULL DEFAULT '',
					icon TEXT,
					color TEXT NOT NULL DEFAULT '#5e6ad2',
					target_date TEXT,
					status TEXT NOT NULL DEFAULT 'active',
					created_at TEXT NOT NULL,
					updated_at TEXT NOT NULL
				);

				CREATE TABLE IF NOT EXISTS goal_tasks (
					goal_id TEXT NOT NULL,
					task_id INTEGER NOT NULL,
					PRIMARY KEY (goal_id, task_id)
				);

				CREATE TABLE IF NOT EXISTS pomodoro_sessions (
					id TEXT PRIMARY KEY,
					date TEXT NOT NULL,
					minutes INTEGER NOT NULL,
					completed_at TEXT NOT NULL
				);
				CREATE INDEX IF NOT EXISTS idx_pomo_date ON pomodoro_sessions(date);

				CREATE TABLE IF NOT EXISTS bookmarks (
					id TEXT PRIMARY KEY,
					url TEXT NOT NULL,
					title TEXT NOT NULL DEFAULT '',
					description TEXT NOT NULL DEFAULT '',
					tags TEXT NOT NULL DEFAULT '[]',
					status TEXT NOT NULL DEFAULT 'unread',
					favorite INTEGER NOT NULL DEFAULT 0,
					created_at TEXT NOT NULL,
					read_at TEXT
				);
				CREATE INDEX IF NOT EXISTS idx_bookmarks_status ON bookmarks(status);
				CREATE INDEX IF NOT EXISTS idx_bookmarks_created ON bookmarks(created_at DESC);
			`);

			migrateLegacyPomodoro(db);
			return db;
		})();
	}
	return dbPromise;
}

export async function persist(): Promise<void> {
	const db = await getDb();
	const bytes = db.export();
	await saveToIdb(bytes);
}

export function schedulePersist() {
	if (saveTimer) clearTimeout(saveTimer);
	saveTimer = setTimeout(() => {
		persist().catch((err) => console.error("Failed to persist DB:", err));
	}, 300);
}

function migrateLegacyPomodoro(db: import("sql.js").Database) {
	try {
		const flagRow = db.exec("SELECT 1 FROM pomodoro_sessions LIMIT 1");
		if (flagRow.length > 0) return;
		const raw = localStorage.getItem("pomodoro-sessions");
		if (!raw) return;
		const sessions = JSON.parse(raw) as Array<{ date: string; minutes: number }>;
		for (const s of sessions) {
			const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
			db.run(
				"INSERT INTO pomodoro_sessions (id, date, minutes, completed_at) VALUES (?, ?, ?, ?)",
				[id, s.date, s.minutes, `${s.date}T12:00:00.000Z`]
			);
		}
		schedulePersist();
	} catch (err) {
		console.error("Pomodoro migration failed:", err);
	}
}
