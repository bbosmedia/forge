import { useState } from "react";
import { TaskList } from "@/components/tasks";
import { useTasks } from "@/hooks/useTasks";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus, TaskPriority } from "@/lib/types";

type StatusFilter = "all" | TaskStatus;

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
	{ value: "all", label: "All issues" },
	{ value: "todo", label: "Todo" },
	{ value: "in_progress", label: "In Progress" },
	{ value: "done", label: "Done" },
	{ value: "canceled", label: "Canceled" },
];

interface IssuesViewProps {
	onNewTask: () => void;
	onEditTask: (task: Task) => void;
}

export function IssuesView({ onNewTask, onEditTask }: IssuesViewProps) {
	const { tasks, updateTask, deleteTask, getTasksByStatus } = useTasks();
	const [activeTab, setActiveTab] = useState<StatusFilter>("all");

	const filteredTasks = activeTab === "all" ? tasks : getTasksByStatus(activeTab);

	const handleChangeStatus = (id: number, status: TaskStatus) => {
		updateTask(id, { status });
	};

	const handleChangePriority = (id: number, priority: TaskPriority) => {
		updateTask(id, { priority });
	};

	useKeyboardShortcut("c", onNewTask);

	return (
		<div className="h-full flex flex-col">
			{/* Header */}
			<div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
				<h1 className="text-[20px] font-semibold text-text-primary font-sans">My issues</h1>
				<button
					onClick={onNewTask}
					className={cn(
						"flex items-center gap-2 px-3 py-1.5 rounded-comfort",
						"bg-brand-indigo text-white text-[13px] font-medium",
						"hover:bg-brand-violet transition-colors"
					)}
				>
					<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2.5V11.5M2.5 7H11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
					<span>New issue</span>
				</button>
			</div>

			{/* Status tabs */}
			<div className="px-6 pt-4 pb-0">
				<div className="flex items-center gap-1">
					{STATUS_TABS.map((tab) => {
						const count = tab.value === "all" ? tasks.length : getTasksByStatus(tab.value).length;
						const isActive = activeTab === tab.value;
						return (
							<button
								key={tab.value}
								onClick={() => setActiveTab(tab.value)}
								className={cn(
									"px-3 py-1.5 rounded-pill text-[13px] font-medium transition-all font-sans",
									isActive
										? "bg-[rgba(255,255,255,0.1)] text-text-primary"
										: "text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)]"
								)}
							>
								{tab.label}
								{count > 0 && (
									<span className={cn("ml-1.5", isActive ? "text-text-primary" : "text-text-quaternary")}>{count}</span>
								)}
							</button>
						);
					})}
				</div>
			</div>

			{/* Task list */}
			<div className="flex-1 overflow-hidden px-6 pt-2 pb-4">
				<TaskList
					tasks={filteredTasks}
					onEditTask={onEditTask}
					onDeleteTask={deleteTask}
					onChangeStatus={handleChangeStatus}
					onChangePriority={handleChangePriority}
					emptyMessage="No issues found. Press C to create one."
				/>
			</div>
		</div>
	);
}
