import { useCallback, useEffect, useState } from "react";
import { getDb, schedulePersist } from "@/lib/db";
import type { Block, Note } from "@/lib/types";

function rowToNote(row: Record<string, unknown>): Note {
	return {
		id: row.id as string,
		parent_id: (row.parent_id as string | null) ?? null,
		title: (row.title as string) ?? "",
		blocks: JSON.parse((row.blocks as string) || "[]") as Block[],
		icon: (row.icon as string | null) ?? null,
		sort_order: (row.sort_order as number) ?? 0,
		created_at: row.created_at as string,
		updated_at: row.updated_at as string,
	};
}

function readAll(): Promise<Note[]> {
	return getDb().then((db) => {
		const res = db.exec("SELECT * FROM notes ORDER BY sort_order ASC, created_at ASC");
		if (!res.length) return [];
		const { columns, values } = res[0];
		return values.map((row) => {
			const obj: Record<string, unknown> = {};
			columns.forEach((c, i) => (obj[c] = row[i]));
			return rowToNote(obj);
		});
	});
}

function newId() {
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useNotes() {
	const [notes, setNotes] = useState<Note[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		readAll()
			.then(setNotes)
			.finally(() => setIsLoading(false));
	}, []);

	const createNote = useCallback(async (parentId: string | null = null): Promise<Note> => {
		const db = await getDb();
		const now = new Date().toISOString();
		const id = newId();
		const note: Note = {
			id,
			parent_id: parentId,
			title: "",
			blocks: [{ id: newId(), type: "paragraph", text: "" }],
			icon: null,
			sort_order: Date.now(),
			created_at: now,
			updated_at: now,
		};
		db.run(
			`INSERT INTO notes (id, parent_id, title, blocks, icon, sort_order, created_at, updated_at)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
			[note.id, note.parent_id, note.title, JSON.stringify(note.blocks), note.icon, note.sort_order, note.created_at, note.updated_at]
		);
		schedulePersist();
		setNotes((prev) => [...prev, note]);
		return note;
	}, []);

	const updateNote = useCallback(async (id: string, patch: Partial<Pick<Note, "title" | "blocks" | "icon" | "parent_id">>) => {
		const db = await getDb();
		const now = new Date().toISOString();
		setNotes((prev) =>
			prev.map((n) => {
				if (n.id !== id) return n;
				const next = { ...n, ...patch, updated_at: now };
				db.run(
					`UPDATE notes SET title = ?, blocks = ?, icon = ?, parent_id = ?, updated_at = ? WHERE id = ?`,
					[next.title, JSON.stringify(next.blocks), next.icon, next.parent_id, next.updated_at, id]
				);
				schedulePersist();
				return next;
			})
		);
	}, []);

	const deleteNote = useCallback(async (id: string) => {
		const db = await getDb();
		const collectIds = (rootId: string, all: Note[]): string[] => {
			const result = [rootId];
			const children = all.filter((n) => n.parent_id === rootId);
			for (const c of children) result.push(...collectIds(c.id, all));
			return result;
		};
		setNotes((prev) => {
			const ids = collectIds(id, prev);
			const placeholders = ids.map(() => "?").join(",");
			db.run(`DELETE FROM notes WHERE id IN (${placeholders})`, ids);
			schedulePersist();
			return prev.filter((n) => !ids.includes(n.id));
		});
	}, []);

	const getRootNotes = useCallback(() => notes.filter((n) => !n.parent_id), [notes]);
	const getChildren = useCallback((parentId: string) => notes.filter((n) => n.parent_id === parentId), [notes]);

	return {
		notes,
		isLoading,
		createNote,
		updateNote,
		deleteNote,
		getRootNotes,
		getChildren,
	};
}
