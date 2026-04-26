import { cn } from "@/lib/utils";
import type { Task, TaskStatus, TaskPriority } from "@/lib/types";
import { STATUS_CONFIG, PRIORITY_CONFIG } from "@/lib/types";
import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

interface TaskItemProps {
	task: Task;
	index: number;
	onEdit: (task: Task) => void;
	onDelete: (id: number) => void;
	onChangeStatus: (id: number, status: TaskStatus) => void;
	onChangePriority: (id: number, priority: TaskPriority) => void;
}

const statusOrder: TaskStatus[] = ["backlog", "todo", "in_progress", "done", "canceled"];
const priorityOrder: TaskPriority[] = ["no_priority", "urgent", "high", "medium", "low"];

function StatusIcon({ status, size = 14 }: { status: TaskStatus; size?: number }) {
	const color = STATUS_CONFIG[status].color;
	switch (status) {
		case "backlog":
			return <svg width={size} height={size} viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke={color} strokeWidth="1.5" strokeDasharray="2 2" /></svg>;
		case "todo":
			return <svg width={size} height={size} viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke={color} strokeWidth="1.5" /></svg>;
		case "in_progress":
			return <svg width={size} height={size} viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke={color} strokeWidth="1.5" /><circle cx="7" cy="7" r="2.5" fill={color} /></svg>;
		case "done":
			return <svg width={size} height={size} viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke={color} strokeWidth="1.5" /><path d="M4 7L6.5 9.5L10 5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
		case "canceled":
			return <svg width={size} height={size} viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke={color} strokeWidth="1.5" /><path d="M5 5L9 9M9 5L5 9" stroke={color} strokeWidth="1.5" strokeLinecap="round" /></svg>;
	}
}

function PriorityIcon({ priority, size = 16 }: { priority: TaskPriority; size?: number }) {
	const color = PRIORITY_CONFIG[priority].color;
	switch (priority) {
		case "no_priority":
			return <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M3 8H13" stroke={color} strokeWidth="1.5" strokeLinecap="round" /></svg>;
		case "urgent":
			return <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><rect x="6" y="2" width="4" height="12" rx="1" fill={color} /></svg>;
		case "high":
			return <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><rect x="2" y="10" width="3" height="4" rx="1" fill={color} /><rect x="6.5" y="6" width="3" height="8" rx="1" fill={color} /><rect x="11" y="2" width="3" height="12" rx="1" fill={color} /></svg>;
		case "medium":
			return <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><rect x="2" y="10" width="3" height="4" rx="1" fill={color} /><rect x="6.5" y="6" width="3" height="8" rx="1" fill={color} /></svg>;
		case "low":
			return <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><rect x="2" y="10" width="3" height="4" rx="1" fill={color} /></svg>;
	}
}

export function TaskItem({ task, index, onEdit, onDelete, onChangeStatus, onChangePriority }: TaskItemProps) {
	const isDone = task.status === "done";
	const issueId = `BBO-${(index + 1).toString().padStart(2, "0")}`;

	return (
		<div
			className={cn(
				"group flex items-center gap-3 px-4 py-2.5",
				"hover:bg-[rgba(255,255,255,0.03)] transition-colors relative"
			)}
		>
			{/* Left accent on hover */}
			<div className="absolute left-0 top-0 bottom-0 w-[2px] bg-brand-indigo opacity-0 group-hover:opacity-100 transition-opacity rounded-r" />

			{/* Priority dropdown */}
			<DropdownMenu>
				<DropdownMenuTrigger className="px-0 py-0 rounded-none bg-transparent border-0 hover:bg-transparent opacity-70 hover:opacity-100 transition-opacity">
					<PriorityIcon priority={task.priority} />
				</DropdownMenuTrigger>
				<DropdownMenuContent>
					<DropdownMenuLabel><span>Set priority to...</span><span>P</span></DropdownMenuLabel>
					{priorityOrder.map((p) => (
						<DropdownMenuItem key={p} onClick={() => onChangePriority(task.id, p)} className={p === task.priority ? "bg-[rgba(255,255,255,0.05)]" : ""}>
							<div className="flex items-center gap-2.5"><PriorityIcon priority={p} /><span>{PRIORITY_CONFIG[p].label}</span></div>
							<span className="text-text-quaternary text-[12px]">{PRIORITY_CONFIG[p].shortcut}</span>
						</DropdownMenuItem>
					))}
				</DropdownMenuContent>
			</DropdownMenu>

			{/* Status dropdown */}
			<DropdownMenu>
				<DropdownMenuTrigger className="px-0 py-0 rounded-none bg-transparent border-0 hover:bg-transparent opacity-70 hover:opacity-100 transition-opacity">
					<StatusIcon status={task.status} />
				</DropdownMenuTrigger>
				<DropdownMenuContent>
					<DropdownMenuLabel><span>Change status...</span><span>S</span></DropdownMenuLabel>
					{statusOrder.map((s) => (
						<DropdownMenuItem key={s} onClick={() => onChangeStatus(task.id, s)} className={s === task.status ? "bg-[rgba(255,255,255,0.05)]" : ""}>
							<div className="flex items-center gap-2.5"><StatusIcon status={s} /><span>{STATUS_CONFIG[s].label}</span></div>
							<span className="text-text-quaternary text-[12px]">{STATUS_CONFIG[s].shortcut}</span>
						</DropdownMenuItem>
					))}
				</DropdownMenuContent>
			</DropdownMenu>

			{/* Issue ID */}
			<span className="text-[12px] text-text-quaternary font-mono flex-shrink-0 tracking-tight">{issueId}</span>

			{/* Title - clickable to edit */}
			<button
				onClick={() => onEdit(task)}
				className={cn("flex-1 text-left text-[13px] font-medium text-text-primary truncate", "font-sans font-feature-settings 'cv01', 'ss03'", isDone && "text-text-tertiary line-through")}
			>
				{task.title}
			</button>

			{/* Hover actions */}
			<div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
				<button onClick={(e) => { e.stopPropagation(); onEdit(task); }} className="p-1 rounded-micro text-text-tertiary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)] transition-colors" title="Edit">
					<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 9.5L2 12L4.5 11.5L11.5 4.5L9.5 2.5L2.5 9.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /><path d="M8.5 3.5L10.5 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
				</button>
				<button onClick={(e) => { e.stopPropagation(); onDelete(task.id); }} className="p-1 rounded-micro text-text-tertiary hover:text-red-400 hover:bg-[rgba(255,0,0,0.05)] transition-colors" title="Delete">
					<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 3.5H11.5M5.5 3.5V2.5C5.5 1.94772 5.94772 1.5 6.5 1.5H7.5C8.05228 1.5 8.5 1.94772 8.5 2.5V3.5M4.5 3.5V11.5C4.5 12.0523 4.94772 12.5 5.5 12.5H8.5C9.05228 12.5 9.5 12.0523 9.5 11.5V3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
				</button>
			</div>
		</div>
	);
}
