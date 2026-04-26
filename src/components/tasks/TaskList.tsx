import { cn } from "@/lib/utils";
import type { Task, TaskStatus, TaskPriority } from "@/lib/types";
import { STATUS_CONFIG } from "@/lib/types";
import { TaskItem } from "./TaskItem";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TaskListProps {
	tasks: Task[];
	onEditTask: (task: Task) => void;
	onDeleteTask: (id: number) => void;
	onChangeStatus: (id: number, status: TaskStatus) => void;
	onChangePriority: (id: number, priority: TaskPriority) => void;
	emptyMessage?: string;
	showGrouped?: boolean;
}

const statusRank: Record<TaskStatus, number> = {
	backlog: 1,
	todo: 2,
	in_progress: 3,
	done: 4,
	canceled: 5,
};

const priorityRank: Record<TaskPriority, number> = {
	urgent: 5,
	high: 4,
	medium: 3,
	low: 2,
	no_priority: 1,
};

function sortTasks(tasks: Task[]): Task[] {
	return [...tasks].sort((a, b) => {
		const statusDiff = statusRank[a.status] - statusRank[b.status];
		if (statusDiff !== 0) return statusDiff;
		const priorityDiff = priorityRank[b.priority] - priorityRank[a.priority];
		if (priorityDiff !== 0) return priorityDiff;
		return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
	});
}

export function TaskList({
	tasks,
	onEditTask,
	onDeleteTask,
	onChangeStatus,
	onChangePriority,
	emptyMessage = "No issues",
	showGrouped = true,
}: TaskListProps) {
	if (tasks.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center h-[50vh]">
				<p className="text-body text-text-tertiary">{emptyMessage}</p>
			</div>
		);
	}

	const sortedTasks = sortTasks(tasks);

	if (!showGrouped) {
		return (
			<ScrollArea className="h-full">
				<div className="divide-y divide-[rgba(255,255,255,0.04)]">
					{sortedTasks.map((task, idx) => (
						<TaskItem
							key={task.id}
							task={task}
							index={idx}
							onEdit={onEditTask}
							onDelete={onDeleteTask}
							onChangeStatus={onChangeStatus}
							onChangePriority={onChangePriority}
						/>
					))}
				</div>
			</ScrollArea>
		);
	}

	const grouped = sortedTasks.reduce<Record<string, Task[]>>((acc, task) => {
		if (!acc[task.status]) acc[task.status] = [];
		acc[task.status].push(task);
		return acc;
	}, {});

	const statusOrder: TaskStatus[] = ["backlog", "todo", "in_progress", "done", "canceled"];
	let globalIndex = 0;

	return (
		<ScrollArea className="h-full">
			<div>
				{statusOrder.map((status) => {
					const groupTasks = grouped[status];
					if (!groupTasks || groupTasks.length === 0) return null;
					return (
							<div key={status}>
								<div className="flex items-center gap-2 px-4 py-2.5 text-[12px] text-text-tertiary font-semibold uppercase tracking-wider border-b border-[rgba(255,255,255,0.06)]">
									<svg width="12" height="12" viewBox="0 0 14 14" fill="none" className="text-text-quaternary">
										<path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
									</svg>
									<span>{STATUS_CONFIG[status].label}</span>
									<span className="text-text-quaternary font-normal">{groupTasks.length}</span>
								</div>
								<div className="divide-y divide-[rgba(255,255,255,0.04)]">
								{groupTasks.map((task) => {
									const idx = globalIndex++;
									return (
										<TaskItem
											key={task.id}
											task={task}
											index={idx}
											onEdit={onEditTask}
											onDelete={onDeleteTask}
											onChangeStatus={onChangeStatus}
											onChangePriority={onChangePriority}
										/>
										);
										})}
								</div>
							</div>
							);
					})}
				</div>
		</ScrollArea>
	);
}
