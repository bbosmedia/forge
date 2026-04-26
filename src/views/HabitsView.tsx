import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useHabits } from "@/hooks/useHabits";
import type { Habit } from "@/lib/types";

const COLORS = ["#5e6ad2", "#7170ff", "#10b981", "#27a644", "#ef4444", "#f59e0b", "#7a7fad", "#8a8f98"];
const ICONS = ["💪", "📚", "🧘", "🏃", "💧", "🥗", "😴", "✍️", "🎯", "🌱", "🎨", "🧠"];

function isoDate(d: Date): string {
	return new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString().split("T")[0];
}

function lastNDays(n: number): Date[] {
	const today = new Date();
	const days: Date[] = [];
	for (let i = n - 1; i >= 0; i--) {
		const d = new Date(today);
		d.setDate(today.getDate() - i);
		days.push(d);
	}
	return days;
}

export function HabitsView() {
	const { habits, isLoading, createHabit, deleteHabit, toggleLog, isLogged, getStreak, logs } = useHabits();
	const [creating, setCreating] = useState(false);

	const today = isoDate(new Date());
	const last7 = useMemo(() => lastNDays(7), []);
	const last90 = useMemo(() => lastNDays(90), []);

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
				<h1 className="text-[20px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
					Habits
				</h1>
				<button
					onClick={() => setCreating(true)}
					className="px-3 py-1.5 text-[12px] text-white bg-brand-indigo hover:bg-brand-violet rounded-comfort transition-colors font-sans"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					+ New habit
				</button>
			</div>

			<div className="flex-1 overflow-y-auto p-6">
				{isLoading ? (
					<div className="text-[12px] text-text-quaternary font-sans">Loading…</div>
				) : habits.length === 0 && !creating ? (
					<EmptyState onCreate={() => setCreating(true)} />
				) : (
					<div className="max-w-[920px] mx-auto flex flex-col gap-3">
						{creating && (
							<NewHabitForm
								onCreate={async (data) => {
									await createHabit(data);
									setCreating(false);
								}}
								onCancel={() => setCreating(false)}
							/>
						)}
						<div className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-x-4 px-3 pb-1 text-[10px] uppercase tracking-wider text-text-quaternary font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
							<div>Habit</div>
							<div>Last 7 days</div>
							<div>Streak</div>
							<div>Today</div>
							<div></div>
						</div>
						{habits.map((h) => (
							<HabitRow
								key={h.id}
								habit={h}
								last7={last7}
								last90={last90}
								logs={logs}
								today={today}
								streak={getStreak(h.id)}
								isLogged={isLogged}
								onToggle={(date) => toggleLog(h.id, date)}
								onDelete={() => {
									if (confirm(`Delete "${h.name}"? All log data will be lost.`)) deleteHabit(h.id);
								}}
							/>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

interface HabitRowProps {
	habit: Habit;
	last7: Date[];
	last90: Date[];
	logs: Array<{ habit_id: string; date: string }>;
	today: string;
	streak: number;
	isLogged: (habitId: string, date: string) => boolean;
	onToggle: (date: string) => void;
	onDelete: () => void;
}

function HabitRow({ habit, last7, last90, logs, today, streak, isLogged, onToggle, onDelete }: HabitRowProps) {
	const [expanded, setExpanded] = useState(false);
	const loggedToday = isLogged(habit.id, today);

	const habitLogDates = useMemo(() => new Set(logs.filter((l) => l.habit_id === habit.id).map((l) => l.date)), [logs, habit.id]);
	const last30Logged = last90.slice(-30).filter((d) => habitLogDates.has(isoDate(d))).length;

	return (
		<div className="bg-[rgba(255,255,255,0.02)] border border-border-subtle rounded-card overflow-hidden">
			<div className="grid grid-cols-[1fr_auto_auto_auto_auto] items-center gap-x-4 px-3 py-2.5">
				<button
					onClick={() => setExpanded((v) => !v)}
					className="flex items-center gap-2.5 min-w-0 text-left"
				>
					<span className="text-[16px] flex-shrink-0">{habit.icon ?? "🎯"}</span>
					<div className="min-w-0">
						<div className="text-[13px] text-text-primary font-sans truncate" style={{ fontVariationSettings: '"wght" 510' }}>
							{habit.name}
						</div>
						<div className="text-[10px] text-text-quaternary font-sans">
							{last30Logged} / 30 days · target {habit.target_per_week}/wk
						</div>
					</div>
				</button>

				<div className="flex items-center gap-1">
					{last7.map((d) => {
						const key = isoDate(d);
						const done = habitLogDates.has(key);
						return (
							<button
								key={key}
								onClick={() => onToggle(key)}
								title={d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
								className={cn(
									"w-5 h-5 rounded-[3px] border transition-colors",
									done ? "border-transparent" : "border-border-subtle bg-[rgba(255,255,255,0.02)] hover:border-text-tertiary"
								)}
								style={done ? { backgroundColor: habit.color } : undefined}
							/>
						);
					})}
				</div>

				<div className="text-[12px] font-sans flex items-center gap-1" style={{ fontVariationSettings: '"wght" 590' }}>
					{streak > 0 ? (
						<>
							<span>🔥</span>
							<span className="text-text-primary">{streak}</span>
						</>
					) : (
						<span className="text-text-quaternary">—</span>
					)}
				</div>

				<button
					onClick={() => onToggle(today)}
					className={cn(
						"w-7 h-7 rounded-comfort border flex items-center justify-center transition-colors",
						loggedToday ? "border-transparent" : "border-border-standard bg-[rgba(255,255,255,0.02)] hover:border-text-tertiary"
					)}
					style={loggedToday ? { backgroundColor: habit.color } : undefined}
					title={loggedToday ? "Mark not done" : "Mark done"}
				>
					{loggedToday && (
						<svg width="12" height="12" viewBox="0 0 12 12" fill="none">
							<path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					)}
				</button>

				<button
					onClick={onDelete}
					className="w-7 h-7 rounded-comfort text-text-quaternary hover:text-[#ef4444] hover:bg-[rgba(255,255,255,0.04)] flex items-center justify-center transition-colors"
				>
					<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
						<path d="M2.5 3.5h7M4 3.5v-1h4v1M3.5 3.5l.5 7h4l.5-7" />
					</svg>
				</button>
			</div>

			{expanded && (
				<div className="border-t border-border-subtle px-4 py-3">
					<div className="text-[11px] text-text-quaternary uppercase tracking-wider mb-2 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
						Last 90 days
					</div>
					<Heatmap days={last90} loggedDates={habitLogDates} color={habit.color} onToggle={onToggle} />
				</div>
			)}
		</div>
	);
}

function Heatmap({ days, loggedDates, color, onToggle }: { days: Date[]; loggedDates: Set<string>; color: string; onToggle: (date: string) => void }) {
	const weeks: Date[][] = [];
	const padded = [...days];
	const firstWeekday = (padded[0].getDay() + 6) % 7;
	for (let i = 0; i < firstWeekday; i++) padded.unshift(null as unknown as Date);
	for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));

	return (
		<div className="flex gap-1 overflow-x-auto pb-1">
			{weeks.map((week, wi) => (
				<div key={wi} className="flex flex-col gap-1">
					{week.map((d, di) => {
						if (!d) return <div key={di} className="w-3 h-3" />;
						const key = isoDate(d);
						const done = loggedDates.has(key);
						return (
							<button
								key={key}
								onClick={() => onToggle(key)}
								title={`${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}${done ? " — completed" : ""}`}
								className={cn(
									"w-3 h-3 rounded-[2px] transition-opacity",
									done ? "" : "bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)]"
								)}
								style={done ? { backgroundColor: color } : undefined}
							/>
						);
					})}
				</div>
			))}
		</div>
	);
}

function NewHabitForm({ onCreate, onCancel }: { onCreate: (data: { name: string; icon: string; color: string; target_per_week: number }) => void; onCancel: () => void }) {
	const [name, setName] = useState("");
	const [icon, setIcon] = useState(ICONS[0]);
	const [color, setColor] = useState(COLORS[0]);
	const [target, setTarget] = useState(7);

	return (
		<div className="bg-background-level3 border border-border-standard rounded-card p-4">
			<div className="flex items-center gap-3 mb-3">
				<input
					value={name}
					onChange={(e) => setName(e.target.value)}
					placeholder="Habit name"
					autoFocus
					className="flex-1 bg-transparent text-[14px] text-text-primary placeholder:text-text-quaternary outline-none border-none font-sans"
					style={{ fontVariationSettings: '"wght" 510' }}
				/>
			</div>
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
					<span className="text-[11px] text-text-tertiary font-sans">Target/wk</span>
					<input
						type="number"
						min={1}
						max={7}
						value={target}
						onChange={(e) => setTarget(Math.max(1, Math.min(7, parseInt(e.target.value) || 7)))}
						className="w-12 bg-[rgba(255,255,255,0.02)] border border-border-subtle rounded-micro px-2 py-1 text-[12px] text-text-primary text-center font-sans focus:outline-none focus:border-brand-indigo"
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
					onClick={() => name.trim() && onCreate({ name: name.trim(), icon, color, target_per_week: target })}
					disabled={!name.trim()}
					className="px-3 py-1.5 text-[12px] text-white bg-brand-indigo hover:bg-brand-violet rounded-comfort transition-colors font-sans disabled:opacity-50 disabled:cursor-not-allowed"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					Create habit
				</button>
			</div>
		</div>
	);
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
	return (
		<div className="h-full flex items-center justify-center">
			<div className="text-center max-w-sm">
				<div className="text-[40px] mb-3">🌱</div>
				<div className="text-[16px] text-text-primary font-sans mb-1" style={{ fontVariationSettings: '"wght" 590' }}>
					Track daily habits
				</div>
				<div className="text-[13px] text-text-tertiary font-sans mb-5">
					Build streaks, see your progress over time, and stay consistent with the things that matter.
				</div>
				<button
					onClick={onCreate}
					className="px-4 py-2 text-[13px] text-white bg-brand-indigo hover:bg-brand-violet rounded-comfort transition-colors font-sans"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					+ Create your first habit
				</button>
			</div>
		</div>
	);
}
