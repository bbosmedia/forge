import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { Task, TaskPriority, TaskStatus } from "@/lib/types";
import { STATUS_CONFIG, PRIORITY_CONFIG } from "@/lib/types";

interface QuickAddTaskProps {
	onSave: (task: Omit<Task, "id" | "created_at" | "updated_at">) => void;
	onCancel: () => void;
	isOpen: boolean;
	task?: Task | null;
}

const statusOrder: TaskStatus[] = ["backlog", "todo", "in_progress", "done", "canceled"];
const priorityOrder: TaskPriority[] = ["no_priority", "urgent", "high", "medium", "low"];

function StatusIcon({ status }: { status: TaskStatus }) {
	const color = STATUS_CONFIG[status].color;
	switch (status) {
		case "backlog":
			return (
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<circle cx="8" cy="8" r="6" stroke={color} strokeWidth="1.5" strokeDasharray="2 2" />
				</svg>
			);
		case "todo":
			return (
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<circle cx="8" cy="8" r="6" stroke={color} strokeWidth="1.5" />
				</svg>
			);
		case "in_progress":
			return (
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<circle cx="8" cy="8" r="6" stroke={color} strokeWidth="1.5" />
					<circle cx="8" cy="8" r="2.5" fill={color} />
				</svg>
			);
		case "done":
			return (
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<circle cx="8" cy="8" r="6" stroke={color} strokeWidth="1.5" />
					<path d="M5 8L7.5 10.5L11 6.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			);
		case "canceled":
			return (
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<circle cx="8" cy="8" r="6" stroke={color} strokeWidth="1.5" />
					<path d="M6 6L10 10M10 6L6 10" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
				</svg>
			);
	}
}

function PriorityIcon({ priority }: { priority: TaskPriority }) {
	const color = PRIORITY_CONFIG[priority].color;
	switch (priority) {
		case "no_priority":
			return (
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<path d="M3 8H13" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
				</svg>
			);
		case "urgent":
			return (
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<rect x="6" y="2" width="4" height="12" rx="1" fill={color} />
				</svg>
			);
		case "high":
			return (
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<rect x="2" y="10" width="3" height="4" rx="1" fill={color} />
					<rect x="6.5" y="6" width="3" height="8" rx="1" fill={color} />
					<rect x="11" y="2" width="3" height="12" rx="1" fill={color} />
				</svg>
			);
		case "medium":
			return (
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<rect x="2" y="10" width="3" height="4" rx="1" fill={color} />
					<rect x="6.5" y="6" width="3" height="8" rx="1" fill={color} />
				</svg>
			);
		case "low":
			return (
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<rect x="2" y="10" width="3" height="4" rx="1" fill={color} />
				</svg>
			);
	}
}

export function QuickAddTask({ onSave, onCancel, isOpen, task }: QuickAddTaskProps) {
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [status, setStatus] = useState<TaskStatus>("backlog");
	const [priority, setPriority] = useState<TaskPriority>("no_priority");
	const modalRef = useRef<HTMLDivElement>(null);
	const isEditing = !!task;

	useEffect(() => {
		if (isOpen && task) {
			setTitle(task.title);
			setDescription(task.description || "");
			setStatus(task.status);
			setPriority(task.priority);
		} else if (isOpen && !task) {
			setTitle("");
			setDescription("");
			setStatus("backlog");
			setPriority("no_priority");
		}
	}, [isOpen, task]);

	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
				onCancel();
			}
		}
		if (isOpen) {
			document.addEventListener("mousedown", handleClickOutside);
		}
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [isOpen, onCancel]);

	useEffect(() => {
		function handleEsc(event: KeyboardEvent) {
			if (event.key === "Escape" && isOpen) {
				onCancel();
			}
		}
		document.addEventListener("keydown", handleEsc);
		return () => document.removeEventListener("keydown", handleEsc);
	}, [isOpen, onCancel]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!title.trim()) return;
		onSave({
			title: title.trim(),
			description: description.trim() || null,
			status,
			priority,
			due_date: task?.due_date ?? null,
		});
	};

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-primary p-6">
			<div
				ref={modalRef}
				className={cn(
					"w-full max-w-[760px]",
					"bg-[#1c1c22] border border-[#2a2a32] rounded-[16px]",
					"shadow-dialog flex flex-col"
				)}
			>
				<form onSubmit={handleSubmit} className="flex flex-col">
					<div className="flex items-center justify-between px-6 pt-5 pb-3">
						<div className="flex items-center gap-2 text-[13px] text-text-tertiary">
							<span className="text-status-emerald font-medium">BBO</span>
							<span className="text-text-quaternary">/</span>
							<span className="text-text-secondary">{isEditing ? "Edit issue" : "New issue"}</span>
						</div>
						<button
							type="button"
							onClick={onCancel}
							className="p-1.5 rounded-comfort text-text-quaternary hover:text-text-secondary hover:bg-[rgba(255,255,255,0.05)] transition-colors"
						>
							<svg width="16" height="16" viewBox="0 0 14 14" fill="none" className="text-current">
								<path d="M10.5 2.5L2.5 10.5M2.5 2.5L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
							</svg>
						</button>
					</div>

					<div className="px-6 py-2">
						<input
							type="text"
							value={title}
							onChange={(e) => setTitle(e.target.value)}
							placeholder="Issue title"
							className={cn(
								"w-full bg-transparent text-text-primary text-[26px] font-semibold",
								"placeholder:text-[#5a5a60]",
								"outline-none mb-2 leading-tight",
								"font-sans font-feature-settings 'cv01', 'ss03'"
							)}
							autoFocus
						/>
						<textarea
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							placeholder="Add description..."
							rows={3}
							className={cn(
								"w-full bg-transparent text-text-secondary text-[15px]",
								"placeholder:text-[#5a5a60]",
								"outline-none resize-none",
								"font-sans font-feature-settings 'cv01', 'ss03'"
							)}
						/>
					</div>

					<div className="flex items-center justify-between px-6 py-4 border-t border-[rgba(255,255,255,0.05)]">
						<div className="flex items-center gap-2">
							<DropdownMenu>
								<DropdownMenuTrigger>
									<StatusIcon status={status} />
									<span>{STATUS_CONFIG[status].label}</span>
								</DropdownMenuTrigger>
								<DropdownMenuContent>
									<DropdownMenuLabel>
										<span>Change status...</span>
										<span>S</span>
									</DropdownMenuLabel>
									{statusOrder.map((s) => (
										<DropdownMenuItem
											key={s}
											onClick={() => setStatus(s)}
											className={s === status ? "bg-[rgba(255,255,255,0.05)]" : ""}
										>
											<div className="flex items-center gap-2.5">
												<StatusIcon status={s} />
												<span>{STATUS_CONFIG[s].label}</span>
											</div>
											<span className="text-text-quaternary text-[12px]">{STATUS_CONFIG[s].shortcut}</span>
										</DropdownMenuItem>
									))}
								</DropdownMenuContent>
							</DropdownMenu>

							<DropdownMenu>
								<DropdownMenuTrigger>
									<PriorityIcon priority={priority} />
									<span>{PRIORITY_CONFIG[priority].label}</span>
								</DropdownMenuTrigger>
								<DropdownMenuContent>
									<DropdownMenuLabel>
										<span>Set priority to...</span>
										<span>P</span>
									</DropdownMenuLabel>
									{priorityOrder.map((p) => (
										<DropdownMenuItem
											key={p}
											onClick={() => setPriority(p)}
											className={p === priority ? "bg-[rgba(255,255,255,0.05)]" : ""}
										>
											<div className="flex items-center gap-2.5">
												<PriorityIcon priority={p} />
												<span>{PRIORITY_CONFIG[p].label}</span>
											</div>
											<span className="text-text-quaternary text-[12px]">{PRIORITY_CONFIG[p].shortcut}</span>
										</DropdownMenuItem>
									))}
								</DropdownMenuContent>
							</DropdownMenu>
						</div>

						<Button
							type="submit"
							variant="primary"
							size="sm"
							disabled={!title.trim()}
							className="px-4 py-1.5 rounded-comfort bg-[#5e6ad2] hover:bg-[#6b75d9] text-white text-[13px] font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
						>
							{isEditing ? "Save changes" : "Create issue"}
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
}
