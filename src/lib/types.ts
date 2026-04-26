export interface Task {
	id: number;
	title: string;
	description: string | null;
	status: "backlog" | "todo" | "in_progress" | "done" | "canceled";
	priority: "no_priority" | "urgent" | "low" | "medium" | "high";
	due_date: string | null;
	created_at: string;
	updated_at: string;
}

export type TaskStatus = Task["status"];
export type TaskPriority = Task["priority"];

export const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; shortcut: number }> = {
	backlog: { label: "Backlog", color: "#62666d", shortcut: 1 },
	todo: { label: "Todo", color: "#8a8f98", shortcut: 2 },
	in_progress: { label: "In Progress", color: "#27a644", shortcut: 3 },
	done: { label: "Done", color: "#10b981", shortcut: 4 },
	canceled: { label: "Canceled", color: "#ef4444", shortcut: 5 },
};

export const PRIORITY_CONFIG: Record<TaskPriority, { label: string; color: string; shortcut: number }> = {
	no_priority: { label: "No priority", color: "#62666d", shortcut: 0 },
	urgent: { label: "Urgent", color: "#ef4444", shortcut: 1 },
	high: { label: "High", color: "#7170ff", shortcut: 2 },
	medium: { label: "Medium", color: "#5e6ad2", shortcut: 3 },
	low: { label: "Low", color: "#62666d", shortcut: 4 },
};

export type BlockType =
	| "paragraph"
	| "heading1"
	| "heading2"
	| "heading3"
	| "bullet"
	| "numbered"
	| "todo"
	| "quote"
	| "code"
	| "divider";

export interface Block {
	id: string;
	type: BlockType;
	text: string;
	checked?: boolean;
}

export interface Note {
	id: string;
	parent_id: string | null;
	title: string;
	blocks: Block[];
	icon: string | null;
	sort_order: number;
	created_at: string;
	updated_at: string;
}

export interface Habit {
	id: string;
	name: string;
	icon: string | null;
	color: string;
	target_per_week: number;
	sort_order: number;
	created_at: string;
}

export interface HabitLog {
	habit_id: string;
	date: string;
}

export type GoalStatus = "active" | "completed" | "archived";

export interface Goal {
	id: string;
	title: string;
	description: string;
	icon: string | null;
	color: string;
	target_date: string | null;
	status: GoalStatus;
	created_at: string;
	updated_at: string;
}

export interface PomodoroSessionRecord {
	id: string;
	date: string;
	minutes: number;
	completed_at: string;
}

export type BookmarkStatus = "unread" | "read" | "archived";

export interface Bookmark {
	id: string;
	url: string;
	title: string;
	description: string;
	tags: string[];
	status: BookmarkStatus;
	favorite: boolean;
	created_at: string;
	read_at: string | null;
}
