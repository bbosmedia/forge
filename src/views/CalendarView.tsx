import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useTasks } from "@/hooks/useTasks";
import { usePomodoroSessions } from "@/hooks/usePomodoroSessions";
import { useNotes } from "@/hooks/useNotes";
import { STATUS_CONFIG } from "@/lib/types";
import type { Task, Note } from "@/lib/types";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function startOfMonth(d: Date) {
	return new Date(d.getFullYear(), d.getMonth(), 1);
}

function isoDate(d: Date): string {
	return new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString().split("T")[0];
}

function buildMonthGrid(month: Date): Date[] {
	const first = startOfMonth(month);
	const firstWeekday = (first.getDay() + 6) % 7; // Mon=0
	const start = new Date(first);
	start.setDate(first.getDate() - firstWeekday);
	const days: Date[] = [];
	for (let i = 0; i < 42; i++) {
		const d = new Date(start);
		d.setDate(start.getDate() + i);
		days.push(d);
	}
	return days;
}

export function CalendarView() {
	const { tasks } = useTasks();
	const { sessions, minutesByDate } = usePomodoroSessions();
	const { notes } = useNotes();
	const [cursor, setCursor] = useState(() => new Date());
	const [selected, setSelected] = useState<string>(() => isoDate(new Date()));

	const days = useMemo(() => buildMonthGrid(cursor), [cursor]);
	const minutesMap = useMemo(() => minutesByDate(), [minutesByDate]);

	const tasksByDate = useMemo(() => {
		const m: Record<string, Task[]> = {};
		for (const t of tasks) {
			if (!t.due_date) continue;
			const key = new Date(t.due_date).toISOString().split("T")[0];
			(m[key] ??= []).push(t);
		}
		return m;
	}, [tasks]);

	const notesByDate = useMemo(() => {
		const m: Record<string, Note[]> = {};
		for (const n of notes) {
			const key = new Date(n.updated_at).toISOString().split("T")[0];
			(m[key] ??= []).push(n);
		}
		return m;
	}, [notes]);

	const sessionsByDate = useMemo(() => {
		const m: Record<string, typeof sessions> = {};
		for (const s of sessions) {
			(m[s.date] ??= []).push(s);
		}
		return m;
	}, [sessions]);

	const today = isoDate(new Date());
	const monthLabel = cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });

	const selectedTasks = tasksByDate[selected] ?? [];
	const selectedSessions = sessionsByDate[selected] ?? [];
	const selectedNotes = notesByDate[selected] ?? [];
	const selectedMinutes = minutesMap[selected] ?? 0;

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
				<h1 className="text-[20px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
					Calendar
				</h1>
				<div className="flex items-center gap-2">
					<button
						onClick={() => {
							const today = new Date();
							setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
							setSelected(isoDate(today));
						}}
						className="px-3 py-1.5 text-[12px] text-text-secondary hover:text-text-primary bg-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.08)] border border-border-subtle rounded-comfort transition-colors font-sans"
						style={{ fontVariationSettings: '"wght" 510' }}
					>
						Today
					</button>
					<div className="flex items-center gap-1 bg-[rgba(255,255,255,0.04)] border border-border-subtle rounded-comfort">
						<button
							onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1))}
							className="w-7 h-7 flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors"
						>
							<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7.5 2.5L4 6l3.5 3.5" /></svg>
						</button>
						<button
							onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1))}
							className="w-7 h-7 flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors"
						>
							<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 2.5L8 6l-3.5 3.5" /></svg>
						</button>
					</div>
					<div className="text-[13px] text-text-primary font-sans min-w-[140px] text-right" style={{ fontVariationSettings: '"wght" 510' }}>
						{monthLabel}
					</div>
				</div>
			</div>

			<div className="flex-1 flex overflow-hidden">
				<div className="flex-1 flex flex-col p-4 overflow-hidden">
					<div className="grid grid-cols-7 gap-px mb-2">
						{WEEKDAYS.map((d) => (
							<div key={d} className="text-[10px] uppercase tracking-wider text-text-quaternary text-center py-1 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
								{d}
							</div>
						))}
					</div>
					<div className="grid grid-cols-7 grid-rows-6 gap-px flex-1 bg-border-subtle border border-border-subtle rounded-card overflow-hidden">
						{days.map((d) => {
							const key = isoDate(d);
							const inMonth = d.getMonth() === cursor.getMonth();
							const isToday = key === today;
							const isSelected = key === selected;
							const tasksOn = tasksByDate[key] ?? [];
							const minutesOn = minutesMap[key] ?? 0;
							const notesOn = notesByDate[key]?.length ?? 0;

							return (
								<button
									key={key}
									onClick={() => setSelected(key)}
									className={cn(
										"relative flex flex-col items-start text-left p-1.5 transition-colors overflow-hidden bg-background-panel",
										inMonth ? "" : "opacity-40",
										isSelected ? "bg-[rgba(94,106,210,0.12)] ring-1 ring-brand-indigo ring-inset z-10" : "hover:bg-[rgba(255,255,255,0.03)]"
									)}
								>
									<div className="flex items-center gap-1.5 w-full">
										<span
											className={cn(
												"text-[11px] font-sans",
												isToday
													? "w-5 h-5 flex items-center justify-center rounded-full bg-brand-indigo text-white"
													: isSelected
													? "text-text-primary"
													: "text-text-secondary"
											)}
											style={{ fontVariationSettings: '"wght" 590' }}
										>
											{d.getDate()}
										</span>
										{minutesOn > 0 && (
											<span className="text-[9px] text-status-emerald font-sans ml-auto" style={{ fontVariationSettings: '"wght" 510' }}>
												{minutesOn}m
											</span>
										)}
									</div>
									<div className="mt-1 flex flex-col gap-0.5 w-full">
										{tasksOn.slice(0, 3).map((t) => (
											<div
												key={t.id}
												className="text-[10px] truncate w-full px-1 py-0.5 rounded-[3px] font-sans"
												style={{
													backgroundColor: `${STATUS_CONFIG[t.status].color}20`,
													color: STATUS_CONFIG[t.status].color,
													fontVariationSettings: '"wght" 510',
												}}
												title={t.title}
											>
												{t.title}
											</div>
										))}
										{tasksOn.length > 3 && (
											<div className="text-[9px] text-text-quaternary px-1 font-sans">
												+{tasksOn.length - 3} more
											</div>
										)}
									</div>
									{notesOn > 0 && (
										<div className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-text-tertiary" title={`${notesOn} note${notesOn > 1 ? "s" : ""} edited`} />
									)}
								</button>
							);
						})}
					</div>
				</div>

				{/* Day detail panel */}
				<div className="w-[300px] flex-shrink-0 border-l border-border-subtle bg-background-panel overflow-y-auto p-4">
					<div className="text-[11px] text-text-quaternary uppercase tracking-wider font-sans mb-1" style={{ fontVariationSettings: '"wght" 510' }}>
						{new Date(selected).toLocaleDateString(undefined, { weekday: "long" })}
					</div>
					<div className="text-[18px] text-text-primary font-sans mb-5" style={{ fontVariationSettings: '"wght" 590' }}>
						{new Date(selected).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}
					</div>

					<DetailSection label="Focus time" value={selectedMinutes > 0 ? `${Math.floor(selectedMinutes / 60)}h ${selectedMinutes % 60}m` : "—"} />
					<div className="mb-6">
						<div className="text-[11px] text-text-quaternary uppercase tracking-wider mb-2 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
							Sessions ({selectedSessions.length})
						</div>
						{selectedSessions.length === 0 ? (
							<div className="text-[12px] text-text-tertiary font-sans">No focus sessions</div>
						) : (
							<div className="flex flex-wrap gap-1">
								{selectedSessions.map((s) => (
									<div key={s.id} className="text-[10px] px-1.5 py-0.5 rounded-micro bg-[rgba(16,185,129,0.1)] text-status-emerald font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
										{s.minutes}m
									</div>
								))}
							</div>
						)}
					</div>

					<div className="mb-6">
						<div className="text-[11px] text-text-quaternary uppercase tracking-wider mb-2 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
							Tasks due ({selectedTasks.length})
						</div>
						{selectedTasks.length === 0 ? (
							<div className="text-[12px] text-text-tertiary font-sans">No tasks scheduled</div>
						) : (
							<div className="flex flex-col gap-1">
								{selectedTasks.map((t) => (
									<div key={t.id} className="flex items-center gap-2 px-2 py-1.5 rounded-comfort bg-[rgba(255,255,255,0.02)] border border-border-subtle">
										<div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: STATUS_CONFIG[t.status].color }} />
										<div className="text-[12px] text-text-primary font-sans truncate" style={{ fontVariationSettings: '"wght" 510' }}>
											{t.title}
										</div>
									</div>
								))}
							</div>
						)}
					</div>

					<div>
						<div className="text-[11px] text-text-quaternary uppercase tracking-wider mb-2 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
							Notes edited ({selectedNotes.length})
						</div>
						{selectedNotes.length === 0 ? (
							<div className="text-[12px] text-text-tertiary font-sans">No notes touched</div>
						) : (
							<div className="flex flex-col gap-1">
								{selectedNotes.map((n) => (
									<div key={n.id} className="flex items-center gap-2 px-2 py-1.5 rounded-comfort bg-[rgba(255,255,255,0.02)] border border-border-subtle">
										<span className="text-[11px] flex-shrink-0">{n.icon ?? "📄"}</span>
										<div className="text-[12px] text-text-primary font-sans truncate" style={{ fontVariationSettings: '"wght" 510' }}>
											{n.title || "Untitled"}
										</div>
									</div>
								))}
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}

function DetailSection({ label, value }: { label: string; value: string }) {
	return (
		<div className="mb-5">
			<div className="text-[11px] text-text-quaternary uppercase tracking-wider mb-1 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
				{label}
			</div>
			<div className="text-[20px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
				{value}
			</div>
		</div>
	);
}
