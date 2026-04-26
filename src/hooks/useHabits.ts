import { useCallback, useEffect, useState } from "react";
import { getDb, schedulePersist } from "@/lib/db";
import type { Habit, HabitLog } from "@/lib/types";

function newId() {
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function rowsToObjects<T>(res: ReturnType<import("sql.js").Database["exec"]>): T[] {
	if (!res.length) return [];
	const { columns, values } = res[0];
	return values.map((row) => {
		const obj: Record<string, unknown> = {};
		columns.forEach((c, i) => (obj[c] = row[i]));
		return obj as T;
	});
}

export function useHabits() {
	const [habits, setHabits] = useState<Habit[]>([]);
	const [logs, setLogs] = useState<HabitLog[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	const reload = useCallback(async () => {
		const db = await getDb();
		const habitRows = rowsToObjects<Habit>(db.exec("SELECT * FROM habits ORDER BY sort_order ASC, created_at ASC"));
		const logRows = rowsToObjects<HabitLog>(db.exec("SELECT * FROM habit_logs"));
		setHabits(habitRows);
		setLogs(logRows);
	}, []);

	useEffect(() => {
		reload().finally(() => setIsLoading(false));
	}, [reload]);

	const createHabit = useCallback(async (data: { name: string; icon?: string | null; color?: string; target_per_week?: number }) => {
		const db = await getDb();
		const habit: Habit = {
			id: newId(),
			name: data.name,
			icon: data.icon ?? null,
			color: data.color ?? "#5e6ad2",
			target_per_week: data.target_per_week ?? 7,
			sort_order: Date.now(),
			created_at: new Date().toISOString(),
		};
		db.run(
			"INSERT INTO habits (id, name, icon, color, target_per_week, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
			[habit.id, habit.name, habit.icon, habit.color, habit.target_per_week, habit.sort_order, habit.created_at]
		);
		schedulePersist();
		setHabits((prev) => [...prev, habit]);
	}, []);

	const deleteHabit = useCallback(async (id: string) => {
		const db = await getDb();
		db.run("DELETE FROM habits WHERE id = ?", [id]);
		db.run("DELETE FROM habit_logs WHERE habit_id = ?", [id]);
		schedulePersist();
		setHabits((prev) => prev.filter((h) => h.id !== id));
		setLogs((prev) => prev.filter((l) => l.habit_id !== id));
	}, []);

	const toggleLog = useCallback(async (habitId: string, date: string) => {
		const db = await getDb();
		const exists = logs.some((l) => l.habit_id === habitId && l.date === date);
		if (exists) {
			db.run("DELETE FROM habit_logs WHERE habit_id = ? AND date = ?", [habitId, date]);
			setLogs((prev) => prev.filter((l) => !(l.habit_id === habitId && l.date === date)));
		} else {
			db.run("INSERT OR IGNORE INTO habit_logs (habit_id, date) VALUES (?, ?)", [habitId, date]);
			setLogs((prev) => [...prev, { habit_id: habitId, date }]);
		}
		schedulePersist();
	}, [logs]);

	const isLogged = useCallback((habitId: string, date: string) => {
		return logs.some((l) => l.habit_id === habitId && l.date === date);
	}, [logs]);

	const getStreak = useCallback((habitId: string): number => {
		const dates = new Set(logs.filter((l) => l.habit_id === habitId).map((l) => l.date));
		let streak = 0;
		const today = new Date();
		for (let i = 0; i < 365; i++) {
			const d = new Date(today);
			d.setDate(today.getDate() - i);
			const key = d.toISOString().split("T")[0];
			if (dates.has(key)) {
				streak++;
			} else if (i === 0) {
				continue;
			} else {
				break;
			}
		}
		return streak;
	}, [logs]);

	return { habits, logs, isLoading, createHabit, deleteHabit, toggleLog, isLogged, getStreak };
}
