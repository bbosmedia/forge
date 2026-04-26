import { useState, useEffect, useCallback } from "react";
import type { Task, TaskStatus, TaskPriority } from "@/lib/types";

const STORAGE_KEY = "linear-tasks";

export function useTasks() {
	const [tasks, setTasks] = useState<Task[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		loadTasks();
	}, []);

	const loadTasks = () => {
		try {
			const stored = localStorage.getItem(STORAGE_KEY);
			if (stored) {
				setTasks(JSON.parse(stored));
			}
		} catch (error) {
			console.error("Failed to load tasks:", error);
		} finally {
			setIsLoading(false);
		}
	};

	const saveTasks = useCallback((newTasks: Task[]) => {
		setTasks(newTasks);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(newTasks));
	}, []);

	const addTask = useCallback((task: Omit<Task, "id" | "created_at" | "updated_at">) => {
		const newTask: Task = {
			...task,
			id: Date.now(),
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};
		setTasks((prev) => {
			const updated = [...prev, newTask];
			localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
			return updated;
		});
		return newTask;
	}, []);

	const updateTask = useCallback((id: number, updates: Partial<Task>) => {
		setTasks((prev) => {
			const updated = prev.map((task) =>
				task.id === id
					? { ...task, ...updates, updated_at: new Date().toISOString() }
					: task
			);
			localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
			return updated;
		});
	}, []);

	const deleteTask = useCallback((id: number) => {
		setTasks((prev) => {
			const updated = prev.filter((task) => task.id !== id);
			localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
			return updated;
		});
	}, []);

	const getTask = useCallback((id: number) => {
		return tasks.find((task) => task.id === id);
	}, [tasks]);

	const getTasksByStatus = useCallback((status: TaskStatus) => {
		return tasks.filter((task) => task.status === status);
	}, [tasks]);

	const getTasksByPriority = useCallback((priority: TaskPriority) => {
		return tasks.filter((task) => task.priority === priority);
	}, [tasks]);

	const getTasksDueToday = useCallback(() => {
		const today = new Date().toDateString();
		return tasks.filter((task) => {
			if (!task.due_date) return false;
			return new Date(task.due_date).toDateString() === today;
		});
	}, [tasks]);

	const getTasksDueUpcoming = useCallback(() => {
		const today = new Date();
		const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
		return tasks.filter((task) => {
			if (!task.due_date || task.status === "done") return false;
			const dueDate = new Date(task.due_date);
			return dueDate >= today && dueDate <= nextWeek;
		});
	}, [tasks]);

	const getCompletedTasks = useCallback(() => {
		return tasks.filter((task) => task.status === "done");
	}, [tasks]);

	const getInboxTasks = useCallback(() => {
		return tasks.filter((task) => !task.due_date && task.status !== "done");
	}, [tasks]);

	const searchTasks = useCallback((query: string) => {
		const lowerQuery = query.toLowerCase();
		return tasks.filter(
			(task) =>
				task.title.toLowerCase().includes(lowerQuery) ||
				task.description?.toLowerCase().includes(lowerQuery)
		);
	}, [tasks]);

	return {
		tasks,
		isLoading,
		addTask,
		updateTask,
		deleteTask,
		getTask,
		getTasksByStatus,
		getTasksByPriority,
		getTasksDueToday,
		getTasksDueUpcoming,
		getCompletedTasks,
		getInboxTasks,
		searchTasks,
	};
}
