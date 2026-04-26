import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useGoals } from "@/hooks/useGoals";
import { useTasks } from "@/hooks/useTasks";
import type { Goal, Task } from "@/lib/types";

const COLORS = ["#5e6ad2", "#7170ff", "#10b981", "#27a644", "#ef4444", "#f59e0b", "#7a7fad"];
const ICONS = ["🎯", "🚀", "⭐", "🏆", "💎", "🔥", "🌟", "📈", "🎓", "💪", "🧠", "✨"];

const STATUS_LABEL: Record<Goal["status"], string> = {
	active: "Active",
	completed: "Completed",
	archived: "Archived",
};

export function GoalsView() {
	const { goals, isLoading, createGoal, updateGoal, deleteGoal, linkTask, unlinkTask, getTaskIds } = useGoals();
	const { tasks } = useTasks();
	const [creating, setCreating] = useState(false);
	const [filter, setFilter] = useState<Goal["status"] | "all">("active");
	const [expandedId, setExpandedId] = useState<string | null>(null);

	const filtered = useMemo(() => {
		return filter === "all" ? goals : goals.filter((g) => g.status === filter);
	}, [goals, filter]);

	const counts = useMemo(() => {
		return {
			all: goals.length,
			active: goals.filter((g) => g.status === "active").length,
			completed: goals.filter((g) => g.status === "completed").length,
			archived: goals.filter((g) => g.status === "archived").length,
		};
	}, [goals]);

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
				<h1 className="text-[20px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
					Goals
				</h1>
				<button
					onClick={() => setCreating(true)}
					className="px-3 py-1.5 text-[12px] text-white bg-brand-indigo hover:bg-brand-violet rounded-comfort transition-colors font-sans"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					+ New goal
				</button>
			</div>

			<div className="flex items-center gap-1 px-6 pt-4 pb-2 border-b border-border-subtle">
				{(["active", "completed", "archived", "all"] as const).map((f) => (
					<button
						key={f}
						onClick={() => setFilter(f)}
						className={cn(
							"px-3 py-1 text-[12px] rounded-comfort font-sans transition-colors flex items-center gap-1.5",
							filter === f
								? "bg-[rgba(255,255,255,0.06)] text-text-primary"
								: "text-text-tertiary hover:text-text-secondary"
						)}
						style={{ fontVariationSettings: '"wght" 510' }}
					>
						<span className="capitalize">{f}</span>
						<span className="text-text-quaternary">{counts[f]}</span>
					</button>
				))}
			</div>

			<div className="flex-1 overflow-y-auto p-6">
				{isLoading ? (
					<div className="text-[12px] text-text-quaternary font-sans">Loading…</div>
				) : (
					<div className="max-w-[920px] mx-auto flex flex-col gap-3">
						{creating && (
							<NewGoalForm
								onCreate={async (data) => {
									await createGoal(data);
									setCreating(false);
								}}
								onCancel={() => setCreating(false)}
							/>
						)}
						{filtered.length === 0 && !creating ? (
							<EmptyState onCreate={() => setCreating(true)} filter={filter} />
						) : (
							filtered.map((g) => (
								<GoalCard
									key={g.id}
									goal={g}
									tasks={tasks}
									linkedTaskIds={getTaskIds(g.id)}
									expanded={expandedId === g.id}
									onToggleExpand={() => setExpandedId((id) => (id === g.id ? null : g.id))}
									onLinkTask={(taskId) => linkTask(g.id, taskId)}
									onUnlinkTask={(taskId) => unlinkTask(g.id, taskId)}
									onUpdate={(patch) => updateGoal(g.id, patch)}
									onDelete={() => {
										if (confirm(`Delete goal "${g.title}"?`)) deleteGoal(g.id);
									}}
								/>
							))
						)}
					</div>
				)}
			</div>
		</div>
	);
}

interface GoalCardProps {
	goal: Goal;
	tasks: Task[];
	linkedTaskIds: number[];
	expanded: boolean;
	onToggleExpand: () => void;
	onLinkTask: (taskId: number) => void;
	onUnlinkTask: (taskId: number) => void;
	onUpdate: (patch: Partial<Pick<Goal, "title" | "description" | "icon" | "color" | "target_date" | "status">>) => void;
	onDelete: () => void;
}

function GoalCard({ goal, tasks, linkedTaskIds, expanded, onToggleExpand, onLinkTask, onUnlinkTask, onUpdate, onDelete }: GoalCardProps) {
	const linkedTasks = tasks.filter((t) => linkedTaskIds.includes(t.id));
	const completed = linkedTasks.filter((t) => t.status === "done").length;
	const total = linkedTasks.length;
	const progress = total > 0 ? completed / total : 0;

	const daysLeft = goal.target_date ? Math.ceil((new Date(goal.target_date).getTime() - Date.now()) / 86400000) : null;
	const overdue = daysLeft !== null && daysLeft < 0;

	return (
		<div className={cn("bg-[rgba(255,255,255,0.02)] border border-border-subtle rounded-card overflow-hidden", goal.status === "completed" && "opacity-60")}>
			<button onClick={onToggleExpand} className="w-full text-left p-4">
				<div className="flex items-start gap-3">
					<div
						className="w-9 h-9 rounded-card flex items-center justify-center flex-shrink-0 text-[18px]"
						style={{ backgroundColor: `${goal.color}20`, border: `1px solid ${goal.color}40` }}
					>
						{goal.icon ?? "🎯"}
					</div>
					<div className="flex-1 min-w-0">
						<div className="flex items-center gap-2 mb-1">
							<div className="text-[15px] text-text-primary font-sans truncate" style={{ fontVariationSettings: '"wght" 590' }}>
								{goal.title}
							</div>
							<div
								className="text-[10px] px-1.5 py-0.5 rounded-micro font-sans flex-shrink-0"
								style={{
									backgroundColor: goal.status === "active" ? `${goal.color}20` : "rgba(255,255,255,0.05)",
									color: goal.status === "active" ? goal.color : "#8a8f98",
									fontVariationSettings: '"wght" 510',
								}}
							>
								{STATUS_LABEL[goal.status]}
							</div>
						</div>
						{goal.description && (
							<div className="text-[12px] text-text-tertiary font-sans mb-2 line-clamp-2">{goal.description}</div>
						)}
						<div className="flex items-center gap-3 text-[11px] font-sans">
							<div className="flex items-center gap-2">
								<div className="w-32 h-1 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
									<div className="h-full transition-all" style={{ width: `${progress * 100}%`, backgroundColor: goal.color }} />
								</div>
								<span className="text-text-secondary" style={{ fontVariationSettings: '"wght" 510' }}>
									{completed}/{total}
								</span>
							</div>
							{daysLeft !== null && (
								<span className={cn("font-sans", overdue ? "text-[#ef4444]" : "text-text-quaternary")} style={{ fontVariationSettings: '"wght" 510' }}>
									{overdue ? `${Math.abs(daysLeft)}d overdue` : daysLeft === 0 ? "Due today" : `${daysLeft}d left`}
								</span>
							)}
						</div>
					</div>
					<svg
						width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
						className={cn("text-text-quaternary transition-transform mt-1", expanded && "rotate-180")}
					>
						<path d="M3.5 5.5L7 9l3.5-3.5" />
					</svg>
				</div>
			</button>

			{expanded && (
				<div className="border-t border-border-subtle p-4 space-y-4">
					<TaskLinker
						allTasks={tasks}
						linkedTaskIds={linkedTaskIds}
						onLink={onLinkTask}
						onUnlink={onUnlinkTask}
					/>

					<div className="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle">
						<div className="flex items-center gap-2">
							{(["active", "completed", "archived"] as const).map((s) => (
								<button
									key={s}
									onClick={() => onUpdate({ status: s })}
									className={cn(
										"px-2.5 py-1 text-[11px] rounded-comfort font-sans transition-colors",
										goal.status === s
											? "bg-[rgba(255,255,255,0.06)] text-text-primary"
											: "text-text-tertiary hover:text-text-secondary"
									)}
									style={{ fontVariationSettings: '"wght" 510' }}
								>
									{STATUS_LABEL[s]}
								</button>
							))}
						</div>
						<button
							onClick={onDelete}
							className="px-2.5 py-1 text-[11px] rounded-comfort text-text-quaternary hover:text-[#ef4444] hover:bg-[rgba(255,255,255,0.04)] transition-colors font-sans"
							style={{ fontVariationSettings: '"wght" 510' }}
						>
							Delete
						</button>
					</div>
				</div>
			)}
		</div>
	);
}

function TaskLinker({ allTasks, linkedTaskIds, onLink, onUnlink }: { allTasks: Task[]; linkedTaskIds: number[]; onLink: (id: number) => void; onUnlink: (id: number) => void }) {
	const [picking, setPicking] = useState(false);
	const [query, setQuery] = useState("");

	const linkedTasks = allTasks.filter((t) => linkedTaskIds.includes(t.id));
	const unlinkedTasks = allTasks
		.filter((t) => !linkedTaskIds.includes(t.id))
		.filter((t) => !query || t.title.toLowerCase().includes(query.toLowerCase()));

	return (
		<div>
			<div className="text-[11px] text-text-quaternary uppercase tracking-wider mb-2 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
				Linked tasks ({linkedTasks.length})
			</div>
			{linkedTasks.length === 0 ? (
				<div className="text-[12px] text-text-tertiary font-sans mb-2">No tasks linked yet</div>
			) : (
				<div className="flex flex-col gap-1 mb-2">
					{linkedTasks.map((t) => (
						<div key={t.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-comfort bg-[rgba(255,255,255,0.02)] border border-border-subtle">
							<div className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", t.status === "done" ? "bg-status-emerald" : "bg-text-tertiary")} />
							<div className={cn("text-[12px] flex-1 font-sans truncate", t.status === "done" ? "text-text-tertiary line-through" : "text-text-primary")} style={{ fontVariationSettings: '"wght" 510' }}>
								{t.title}
							</div>
							<button
								onClick={() => onUnlink(t.id)}
								className="text-text-quaternary hover:text-text-secondary text-[11px] font-sans"
							>
								Unlink
							</button>
						</div>
					))}
				</div>
			)}

			{!picking ? (
				<button
					onClick={() => setPicking(true)}
					className="text-[11px] text-text-tertiary hover:text-text-primary transition-colors font-sans"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					+ Link task
				</button>
			) : (
				<div className="bg-background-level3 border border-border-standard rounded-card p-2">
					<input
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="Search tasks…"
						autoFocus
						className="w-full bg-transparent text-[12px] text-text-primary placeholder:text-text-quaternary outline-none border-b border-border-subtle pb-2 mb-2 font-sans"
						style={{ fontVariationSettings: '"wght" 510' }}
					/>
					<div className="max-h-[180px] overflow-y-auto">
						{unlinkedTasks.length === 0 ? (
							<div className="text-[12px] text-text-tertiary font-sans px-2 py-2">No matching tasks</div>
						) : (
							unlinkedTasks.slice(0, 12).map((t) => (
								<button
									key={t.id}
									onClick={() => {
										onLink(t.id);
										setQuery("");
									}}
									className="w-full text-left px-2 py-1.5 text-[12px] text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.04)] rounded-comfort transition-colors font-sans truncate"
									style={{ fontVariationSettings: '"wght" 510' }}
								>
									{t.title}
								</button>
							))
						)}
					</div>
					<button
						onClick={() => {
							setPicking(false);
							setQuery("");
						}}
						className="text-[11px] text-text-quaternary hover:text-text-secondary transition-colors font-sans mt-2"
					>
						Done
					</button>
				</div>
			)}
		</div>
	);
}

function NewGoalForm({ onCreate, onCancel }: { onCreate: (data: { title: string; description: string; icon: string; color: string; target_date: string | null }) => void; onCancel: () => void }) {
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [icon, setIcon] = useState(ICONS[0]);
	const [color, setColor] = useState(COLORS[0]);
	const [date, setDate] = useState("");

	return (
		<div className="bg-background-level3 border border-border-standard rounded-card p-4">
			<input
				value={title}
				onChange={(e) => setTitle(e.target.value)}
				placeholder="Goal title"
				autoFocus
				className="w-full bg-transparent text-[16px] text-text-primary placeholder:text-text-quaternary outline-none border-none font-sans mb-2"
				style={{ fontVariationSettings: '"wght" 590' }}
			/>
			<textarea
				value={description}
				onChange={(e) => setDescription(e.target.value)}
				placeholder="Description (optional)"
				rows={2}
				className="w-full bg-transparent text-[13px] text-text-secondary placeholder:text-text-quaternary outline-none border-none resize-none font-sans mb-3"
			/>
			<div className="flex flex-wrap gap-1 mb-3">
				{ICONS.map((emoji) => (
					<button
						key={emoji}
						onClick={() => setIcon(emoji)}
						className={cn("w-7 h-7 rounded-micro flex items-center justify-center text-[16px] transition-colors", icon === emoji ? "bg-[rgba(255,255,255,0.08)]" : "hover:bg-[rgba(255,255,255,0.04)]")}
					>
						{emoji}
					</button>
				))}
			</div>
			<div className="flex items-center gap-3 mb-4">
				<div className="flex gap-1">
					{COLORS.map((c) => (
						<button
							key={c}
							onClick={() => setColor(c)}
							className={cn("w-5 h-5 rounded-full transition-transform", color === c && "scale-110 ring-2 ring-offset-2 ring-offset-background-level3 ring-text-tertiary")}
							style={{ backgroundColor: c }}
						/>
					))}
				</div>
				<div className="ml-auto flex items-center gap-2">
					<span className="text-[11px] text-text-tertiary font-sans">Target</span>
					<input
						type="date"
						value={date}
						onChange={(e) => setDate(e.target.value)}
						className="bg-[rgba(255,255,255,0.02)] border border-border-subtle rounded-micro px-2 py-1 text-[12px] text-text-primary font-sans focus:outline-none focus:border-brand-indigo"
						style={{ colorScheme: "dark" }}
					/>
				</div>
			</div>
			<div className="flex justify-end gap-2">
				<button
					onClick={onCancel}
					className="px-3 py-1.5 text-[12px] text-text-secondary bg-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.08)] border border-border-subtle rounded-comfort transition-colors font-sans"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					Cancel
				</button>
				<button
					onClick={() => title.trim() && onCreate({ title: title.trim(), description, icon, color, target_date: date || null })}
					disabled={!title.trim()}
					className="px-3 py-1.5 text-[12px] text-white bg-brand-indigo hover:bg-brand-violet rounded-comfort transition-colors font-sans disabled:opacity-50 disabled:cursor-not-allowed"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					Create goal
				</button>
			</div>
		</div>
	);
}

function EmptyState({ onCreate, filter }: { onCreate: () => void; filter: string }) {
	return (
		<div className="h-full min-h-[300px] flex items-center justify-center">
			<div className="text-center max-w-sm">
				<div className="text-[40px] mb-3">🎯</div>
				<div className="text-[16px] text-text-primary font-sans mb-1" style={{ fontVariationSettings: '"wght" 590' }}>
					{filter === "all" ? "No goals yet" : `No ${filter} goals`}
				</div>
				<div className="text-[13px] text-text-tertiary font-sans mb-5">
					Group tasks under goals to track progress and stay focused on what matters.
				</div>
				<button
					onClick={onCreate}
					className="px-4 py-2 text-[13px] text-white bg-brand-indigo hover:bg-brand-violet rounded-comfort transition-colors font-sans"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					+ Create your first goal
				</button>
			</div>
		</div>
	);
}
