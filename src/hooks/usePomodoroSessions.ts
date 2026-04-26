import { useCallback, useEffect, useState } from "react";
import { getDb } from "@/lib/db";
import type { PomodoroSessionRecord } from "@/lib/types";

function rowsToObjects<T>(res: ReturnType<import("sql.js").Database["exec"]>): T[] {
	if (!res.length) return [];
	const { columns, values } = res[0];
	return values.map((row) => {
		const obj: Record<string, unknown> = {};
		columns.forEach((c, i) => (obj[c] = row[i]));
		return obj as T;
	});
}

export function usePomodoroSessions() {
	const [sessions, setSessions] = useState<PomodoroSessionRecord[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [reloadKey, setReloadKey] = useState(0);

	useEffect(() => {
		(async () => {
			const db = await getDb();
			setSessions(rowsToObjects<PomodoroSessionRecord>(db.exec("SELECT * FROM pomodoro_sessions ORDER BY date DESC, completed_at DESC")));
			setIsLoading(false);
		})();
	}, [reloadKey]);

	const reload = useCallback(() => setReloadKey((k) => k + 1), []);

	const minutesByDate = useCallback((): Record<string, number> => {
		const map: Record<string, number> = {};
		for (const s of sessions) {
			map[s.date] = (map[s.date] ?? 0) + s.minutes;
		}
		return map;
	}, [sessions]);

	const getStats = useCallback(() => {
		const today = new Date().toISOString().split("T")[0];
		const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
		const totalSessions = sessions.length;
		const todayMinutes = sessions.filter((s) => s.date === today).reduce((sum, s) => sum + s.minutes, 0);

		const week = new Date();
		week.setDate(week.getDate() - 6);
		const weekStart = week.toISOString().split("T")[0];
		const weekMinutes = sessions.filter((s) => s.date >= weekStart).reduce((sum, s) => sum + s.minutes, 0);

		const dailyMap = minutesByDate();
		const sortedDays = Object.keys(dailyMap).sort();
		const avgPerDay = sortedDays.length > 0 ? totalMinutes / sortedDays.length : 0;

		return { totalMinutes, totalSessions, todayMinutes, weekMinutes, avgPerDay };
	}, [sessions, minutesByDate]);

	return { sessions, isLoading, reload, minutesByDate, getStats };
}
