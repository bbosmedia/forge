import { useCallback, useEffect, useState } from "react";
import { getDb, schedulePersist } from "@/lib/db";
import type { Goal, GoalStatus } from "@/lib/types";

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

export function useGoals() {
	const [goals, setGoals] = useState<Goal[]>([]);
	const [goalTasks, setGoalTasks] = useState<Array<{ goal_id: string; task_id: number }>>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		(async () => {
			const db = await getDb();
			setGoals(rowsToObjects<Goal>(db.exec("SELECT * FROM goals ORDER BY created_at DESC")));
			setGoalTasks(rowsToObjects<{ goal_id: string; task_id: number }>(db.exec("SELECT * FROM goal_tasks")));
			setIsLoading(false);
		})();
	}, []);

	const createGoal = useCallback(async (data: { title: string; description?: string; icon?: string | null; color?: string; target_date?: string | null }) => {
		const db = await getDb();
		const now = new Date().toISOString();
		const goal: Goal = {
			id: newId(),
			title: data.title,
			description: data.description ?? "",
			icon: data.icon ?? null,
			color: data.color ?? "#5e6ad2",
			target_date: data.target_date ?? null,
			status: "active",
			created_at: now,
			updated_at: now,
		};
		db.run(
			"INSERT INTO goals (id, title, description, icon, color, target_date, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
			[goal.id, goal.title, goal.description, goal.icon, goal.color, goal.target_date, goal.status, goal.created_at, goal.updated_at]
		);
		schedulePersist();
		setGoals((prev) => [goal, ...prev]);
		return goal;
	}, []);

	const updateGoal = useCallback(async (id: string, patch: Partial<Pick<Goal, "title" | "description" | "icon" | "color" | "target_date" | "status">>) => {
		const db = await getDb();
		const now = new Date().toISOString();
		setGoals((prev) =>
			prev.map((g) => {
				if (g.id !== id) return g;
				const next = { ...g, ...patch, updated_at: now };
				db.run(
					"UPDATE goals SET title = ?, description = ?, icon = ?, color = ?, target_date = ?, status = ?, updated_at = ? WHERE id = ?",
					[next.title, next.description, next.icon, next.color, next.target_date, next.status, next.updated_at, id]
				);
				schedulePersist();
				return next;
			})
		);
	}, []);

	const deleteGoal = useCallback(async (id: string) => {
		const db = await getDb();
		db.run("DELETE FROM goals WHERE id = ?", [id]);
		db.run("DELETE FROM goal_tasks WHERE goal_id = ?", [id]);
		schedulePersist();
		setGoals((prev) => prev.filter((g) => g.id !== id));
		setGoalTasks((prev) => prev.filter((t) => t.goal_id !== id));
	}, []);

	const linkTask = useCallback(async (goalId: string, taskId: number) => {
		const db = await getDb();
		db.run("INSERT OR IGNORE INTO goal_tasks (goal_id, task_id) VALUES (?, ?)", [goalId, taskId]);
		schedulePersist();
		setGoalTasks((prev) => (prev.some((t) => t.goal_id === goalId && t.task_id === taskId) ? prev : [...prev, { goal_id: goalId, task_id: taskId }]));
	}, []);

	const unlinkTask = useCallback(async (goalId: string, taskId: number) => {
		const db = await getDb();
		db.run("DELETE FROM goal_tasks WHERE goal_id = ? AND task_id = ?", [goalId, taskId]);
		schedulePersist();
		setGoalTasks((prev) => prev.filter((t) => !(t.goal_id === goalId && t.task_id === taskId)));
	}, []);

	const getTaskIds = useCallback((goalId: string): number[] => {
		return goalTasks.filter((t) => t.goal_id === goalId).map((t) => t.task_id);
	}, [goalTasks]);

	const setStatus = useCallback((id: string, status: GoalStatus) => updateGoal(id, { status }), [updateGoal]);

	return { goals, goalTasks, isLoading, createGoal, updateGoal, deleteGoal, linkTask, unlinkTask, getTaskIds, setStatus };
}
