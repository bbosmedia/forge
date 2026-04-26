import { useMemo } from "react";
import type { Task } from "@/lib/types";

interface DailyStats {
	date: string;
	created: number;
	completed: number;
}

export function useAnalytics(tasks: Task[]) {
	const stats = useMemo(() => {
		const total = tasks.length;
		const completed = tasks.filter((t) => t.status === "done").length;
		const inProgress = tasks.filter((t) => t.status === "in_progress").length;
		const todo = tasks.filter((t) => t.status === "todo").length;
		const backlog = tasks.filter((t) => t.status === "backlog").length;
		const canceled = tasks.filter((t) => t.status === "canceled").length;
		const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

		return { total, completed, inProgress, todo, backlog, canceled, completionRate };
	}, [tasks]);

	const dailyStats = useMemo(() => {
		const map = new Map<string, DailyStats>();

		// Generate last 14 days
		for (let i = 13; i >= 0; i--) {
			const d = new Date();
			d.setDate(d.getDate() - i);
			const dateStr = d.toISOString().split("T")[0];
			map.set(dateStr, { date: dateStr, created: 0, completed: 0 });
		}

		tasks.forEach((task) => {
			const createdDate = task.created_at.split("T")[0];
			if (map.has(createdDate)) {
				map.get(createdDate)!.created++;
			}
			if (task.status === "done") {
				const updatedDate = task.updated_at.split("T")[0];
				if (map.has(updatedDate)) {
					map.get(updatedDate)!.completed++;
				}
			}
		});

		return Array.from(map.values());
	}, [tasks]);

	const priorityDistribution = useMemo(() => {
		return {
			urgent: tasks.filter((t) => t.priority === "urgent").length,
			high: tasks.filter((t) => t.priority === "high").length,
			medium: tasks.filter((t) => t.priority === "medium").length,
			low: tasks.filter((t) => t.priority === "low").length,
			no_priority: tasks.filter((t) => t.priority === "no_priority").length,
		};
	}, [tasks]);

	return { stats, dailyStats, priorityDistribution };
}
