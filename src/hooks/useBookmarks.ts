import { useCallback, useEffect, useMemo, useState } from "react";
import { getDb, schedulePersist } from "@/lib/db";
import type { Bookmark, BookmarkStatus } from "@/lib/types";

function newId() {
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function rowToBookmark(row: Record<string, unknown>): Bookmark {
	return {
		id: row.id as string,
		url: row.url as string,
		title: (row.title as string) ?? "",
		description: (row.description as string) ?? "",
		tags: JSON.parse((row.tags as string) || "[]"),
		status: (row.status as BookmarkStatus) ?? "unread",
		favorite: ((row.favorite as number) ?? 0) === 1,
		created_at: row.created_at as string,
		read_at: (row.read_at as string | null) ?? null,
	};
}

export function useBookmarks() {
	const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		(async () => {
			const db = await getDb();
			const res = db.exec("SELECT * FROM bookmarks ORDER BY favorite DESC, created_at DESC");
			if (res.length) {
				const { columns, values } = res[0];
				setBookmarks(
					values.map((row) => {
						const obj: Record<string, unknown> = {};
						columns.forEach((c, i) => (obj[c] = row[i]));
						return rowToBookmark(obj);
					})
				);
			}
			setIsLoading(false);
		})();
	}, []);

	const createBookmark = useCallback(async (data: { url: string; title?: string; description?: string; tags?: string[] }) => {
		const db = await getDb();
		const now = new Date().toISOString();
		const bm: Bookmark = {
			id: newId(),
			url: data.url,
			title: data.title ?? "",
			description: data.description ?? "",
			tags: data.tags ?? [],
			status: "unread",
			favorite: false,
			created_at: now,
			read_at: null,
		};
		db.run(
			"INSERT INTO bookmarks (id, url, title, description, tags, status, favorite, created_at, read_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
			[bm.id, bm.url, bm.title, bm.description, JSON.stringify(bm.tags), bm.status, 0, bm.created_at, null]
		);
		schedulePersist();
		setBookmarks((prev) => [bm, ...prev]);
		return bm;
	}, []);

	const updateBookmark = useCallback(async (id: string, patch: Partial<Pick<Bookmark, "url" | "title" | "description" | "tags" | "status" | "favorite" | "read_at">>) => {
		const db = await getDb();
		setBookmarks((prev) =>
			prev.map((b) => {
				if (b.id !== id) return b;
				const next = { ...b, ...patch };
				db.run(
					"UPDATE bookmarks SET url = ?, title = ?, description = ?, tags = ?, status = ?, favorite = ?, read_at = ? WHERE id = ?",
					[next.url, next.title, next.description, JSON.stringify(next.tags), next.status, next.favorite ? 1 : 0, next.read_at, id]
				);
				schedulePersist();
				return next;
			})
		);
	}, []);

	const deleteBookmark = useCallback(async (id: string) => {
		const db = await getDb();
		db.run("DELETE FROM bookmarks WHERE id = ?", [id]);
		schedulePersist();
		setBookmarks((prev) => prev.filter((b) => b.id !== id));
	}, []);

	const toggleStatus = useCallback((id: string) => {
		const bm = bookmarks.find((b) => b.id === id);
		if (!bm) return;
		const next = bm.status === "read" ? "unread" : "read";
		updateBookmark(id, { status: next, read_at: next === "read" ? new Date().toISOString() : null });
	}, [bookmarks, updateBookmark]);

	const toggleFavorite = useCallback((id: string) => {
		const bm = bookmarks.find((b) => b.id === id);
		if (!bm) return;
		updateBookmark(id, { favorite: !bm.favorite });
	}, [bookmarks, updateBookmark]);

	const allTags = useMemo(() => {
		const set = new Set<string>();
		for (const b of bookmarks) for (const t of b.tags) set.add(t);
		return Array.from(set).sort();
	}, [bookmarks]);

	const counts = useMemo(() => ({
		all: bookmarks.length,
		unread: bookmarks.filter((b) => b.status === "unread").length,
		read: bookmarks.filter((b) => b.status === "read").length,
		archived: bookmarks.filter((b) => b.status === "archived").length,
		favorites: bookmarks.filter((b) => b.favorite).length,
	}), [bookmarks]);

	return {
		bookmarks,
		isLoading,
		allTags,
		counts,
		createBookmark,
		updateBookmark,
		deleteBookmark,
		toggleStatus,
		toggleFavorite,
	};
}
