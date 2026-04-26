import { useMemo } from "react";
import {
	BarChart,
	Bar,
	LineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	Cell,
} from "recharts";
import { usePomodoroSessions } from "@/hooks/usePomodoroSessions";
import { useTasks } from "@/hooks/useTasks";

const tooltipStyle = {
	backgroundColor: "#1a1a1f",
	border: "1px solid rgba(255,255,255,0.08)",
	borderRadius: "8px",
	padding: "10px 14px",
	boxShadow: "rgba(0,0,0,0.4) 0px 2px 4px",
};

const tooltipLabelStyle = {
	color: "#f7f8f8",
	fontSize: "12px",
	fontFamily: "Inter, sans-serif",
	fontVariationSettings: '"wght" 590',
	marginBottom: "4px",
};

const tooltipItemStyle = {
	color: "#d0d6e0",
	fontSize: "11px",
	fontFamily: "Inter, sans-serif",
};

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

export function AnalyticsView() {
	const { sessions, getStats, minutesByDate } = usePomodoroSessions();
	const { tasks } = useTasks();

	const stats = useMemo(() => getStats(), [getStats]);
	const minutesMap = useMemo(() => minutesByDate(), [minutesByDate]);

	const last30 = useMemo(() => lastNDays(30), []);
	const last7 = useMemo(() => lastNDays(7), []);

	const dailyData = useMemo(() => {
		return last30.map((d) => {
			const key = isoDate(d);
			return {
				date: key,
				label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
				minutes: minutesMap[key] ?? 0,
			};
		});
	}, [last30, minutesMap]);

	const weeklyData = useMemo(() => {
		const weeks: Array<{ week: string; minutes: number; sessions: number }> = [];
		const today = new Date();
		for (let i = 11; i >= 0; i--) {
			const end = new Date(today);
			end.setDate(today.getDate() - i * 7);
			const start = new Date(end);
			start.setDate(end.getDate() - 6);
			let mins = 0;
			let count = 0;
			for (const s of sessions) {
				if (s.date >= isoDate(start) && s.date <= isoDate(end)) {
					mins += s.minutes;
					count++;
				}
			}
			weeks.push({
				week: start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
				minutes: mins,
				sessions: count,
			});
		}
		return weeks;
	}, [sessions]);

	const hourlyData = useMemo(() => {
		const buckets = Array.from({ length: 24 }, (_, i) => ({ hour: i, minutes: 0 }));
		for (const s of sessions) {
			const h = new Date(s.completed_at).getHours();
			buckets[h].minutes += s.minutes;
		}
		return buckets;
	}, [sessions]);

	const peakHour = useMemo(() => {
		const max = hourlyData.reduce((best, cur) => (cur.minutes > best.minutes ? cur : best), hourlyData[0]);
		return max.minutes > 0 ? max.hour : null;
	}, [hourlyData]);

	const last7Sessions = sessions.filter((s) => last7.some((d) => isoDate(d) === s.date)).length;

	const taskStats = useMemo(() => {
		const completed = tasks.filter((t) => t.status === "done").length;
		const active = tasks.filter((t) => t.status !== "done" && t.status !== "canceled").length;
		const completedThisWeek = tasks.filter((t) => {
			if (t.status !== "done") return false;
			const updated = new Date(t.updated_at);
			const sevenAgo = new Date();
			sevenAgo.setDate(sevenAgo.getDate() - 7);
			return updated >= sevenAgo;
		}).length;
		return { completed, active, completedThisWeek };
	}, [tasks]);

	const longestStreak = useMemo(() => {
		const dates = Object.keys(minutesMap).filter((d) => minutesMap[d] > 0).sort();
		if (dates.length === 0) return 0;
		let best = 1;
		let current = 1;
		for (let i = 1; i < dates.length; i++) {
			const prev = new Date(dates[i - 1]);
			const cur = new Date(dates[i]);
			const diff = (cur.getTime() - prev.getTime()) / 86400000;
			if (diff === 1) {
				current++;
				best = Math.max(best, current);
			} else {
				current = 1;
			}
		}
		return best;
	}, [minutesMap]);

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
				<h1 className="text-[20px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
					Time Analytics
				</h1>
				<div className="text-[11px] text-text-quaternary font-sans">
					{stats.totalSessions} sessions · {Math.floor(stats.totalMinutes / 60)}h {stats.totalMinutes % 60}m total
				</div>
			</div>

			<div className="flex-1 overflow-y-auto p-6">
				<div className="max-w-[1100px] mx-auto space-y-6">
					{/* Stat cards */}
					<div className="grid grid-cols-4 gap-3">
						<StatCard label="Today" value={formatMinutes(stats.todayMinutes)} sub="focus time" />
						<StatCard label="This week" value={formatMinutes(stats.weekMinutes)} sub={`${last7Sessions} sessions`} />
						<StatCard label="Daily avg" value={formatMinutes(Math.round(stats.avgPerDay))} sub="across active days" />
						<StatCard label="Longest streak" value={`${longestStreak}d`} sub="consecutive days" />
					</div>

					{/* Daily focus bar chart */}
					<ChartCard title="Focus time per day" subtitle="Last 30 days">
						{dailyData.every((d) => d.minutes === 0) ? (
							<EmptyChart label="Complete a Pomodoro session to see your focus time here" />
						) : (
							<ResponsiveContainer width="100%" height={220}>
								<BarChart data={dailyData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
									<CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
									<XAxis
										dataKey="label"
										tick={{ fill: "#62666d", fontSize: 10, fontFamily: "Inter" }}
										axisLine={{ stroke: "rgba(255,255,255,0.05)" }}
										tickLine={false}
										interval={4}
									/>
									<YAxis
										tick={{ fill: "#62666d", fontSize: 10, fontFamily: "Inter" }}
										axisLine={false}
										tickLine={false}
										tickFormatter={(v) => `${v}m`}
									/>
									<Tooltip
										contentStyle={tooltipStyle}
										labelStyle={tooltipLabelStyle}
										itemStyle={tooltipItemStyle}
										cursor={{ fill: "rgba(255,255,255,0.03)" }}
										formatter={(value: number) => [`${value}m`, "Focus"]}
									/>
									<Bar dataKey="minutes" radius={[2, 2, 0, 0]}>
										{dailyData.map((d, i) => (
											<Cell key={i} fill={d.minutes > 0 ? "#5e6ad2" : "rgba(255,255,255,0.05)"} />
										))}
									</Bar>
								</BarChart>
							</ResponsiveContainer>
						)}
					</ChartCard>

					{/* Two-column row */}
					<div className="grid grid-cols-2 gap-3">
						<ChartCard title="Weekly trend" subtitle="Last 12 weeks">
							{weeklyData.every((w) => w.minutes === 0) ? (
								<EmptyChart label="No weekly data yet" />
							) : (
								<ResponsiveContainer width="100%" height={200}>
									<LineChart data={weeklyData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
										<CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
										<XAxis
											dataKey="week"
											tick={{ fill: "#62666d", fontSize: 10, fontFamily: "Inter" }}
											axisLine={{ stroke: "rgba(255,255,255,0.05)" }}
											tickLine={false}
											interval={1}
										/>
										<YAxis
											tick={{ fill: "#62666d", fontSize: 10, fontFamily: "Inter" }}
											axisLine={false}
											tickLine={false}
											tickFormatter={(v) => `${v}m`}
										/>
										<Tooltip
											contentStyle={tooltipStyle}
											labelStyle={tooltipLabelStyle}
											itemStyle={tooltipItemStyle}
											cursor={{ stroke: "rgba(255,255,255,0.1)" }}
											formatter={(value: number) => [`${value}m`, "Total"]}
										/>
										<Line type="monotone" dataKey="minutes" stroke="#7170ff" strokeWidth={2} dot={{ fill: "#7170ff", r: 3 }} activeDot={{ r: 4 }} />
									</LineChart>
								</ResponsiveContainer>
							)}
						</ChartCard>

						<ChartCard title="Productive hours" subtitle={peakHour !== null ? `Peak at ${formatHour(peakHour)}` : "When you focus"}>
							{hourlyData.every((h) => h.minutes === 0) ? (
								<EmptyChart label="Complete sessions to see hourly breakdown" />
							) : (
								<ResponsiveContainer width="100%" height={200}>
									<BarChart data={hourlyData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
										<CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
										<XAxis
											dataKey="hour"
											tick={{ fill: "#62666d", fontSize: 10, fontFamily: "Inter" }}
											axisLine={{ stroke: "rgba(255,255,255,0.05)" }}
											tickLine={false}
											tickFormatter={(h) => (h % 6 === 0 ? formatHour(h) : "")}
										/>
										<YAxis
											tick={{ fill: "#62666d", fontSize: 10, fontFamily: "Inter" }}
											axisLine={false}
											tickLine={false}
											tickFormatter={(v) => `${v}m`}
										/>
										<Tooltip
											contentStyle={tooltipStyle}
											labelStyle={tooltipLabelStyle}
											itemStyle={tooltipItemStyle}
											cursor={{ fill: "rgba(255,255,255,0.03)" }}
											formatter={(value: number) => [`${value}m`, "Focus"]}
											labelFormatter={(h: number) => formatHour(h)}
										/>
										<Bar dataKey="minutes" radius={[2, 2, 0, 0]}>
											{hourlyData.map((h, i) => (
												<Cell key={i} fill={h.hour === peakHour ? "#7170ff" : h.minutes > 0 ? "#5e6ad2" : "rgba(255,255,255,0.05)"} />
											))}
										</Bar>
									</BarChart>
								</ResponsiveContainer>
							)}
						</ChartCard>
					</div>

					{/* Task velocity */}
					<ChartCard title="Task velocity" subtitle="Lifetime completion overview">
						<div className="grid grid-cols-3 gap-6 px-2 py-1">
							<div>
								<div className="text-[28px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
									{taskStats.completed}
								</div>
								<div className="text-[11px] text-text-tertiary font-sans">tasks completed</div>
							</div>
							<div>
								<div className="text-[28px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
									{taskStats.completedThisWeek}
								</div>
								<div className="text-[11px] text-text-tertiary font-sans">completed this week</div>
							</div>
							<div>
								<div className="text-[28px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
									{taskStats.active}
								</div>
								<div className="text-[11px] text-text-tertiary font-sans">tasks open</div>
							</div>
						</div>
					</ChartCard>
				</div>
			</div>
		</div>
	);
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
	return (
		<div className="p-4 rounded-card border border-border-subtle bg-[rgba(255,255,255,0.02)]">
			<div className="text-[10px] uppercase tracking-wider text-text-quaternary font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
				{label}
			</div>
			<div className="text-[24px] text-text-primary font-sans mt-1" style={{ fontVariationSettings: '"wght" 590' }}>
				{value}
			</div>
			<div className="text-[11px] text-text-tertiary font-sans mt-0.5">{sub}</div>
		</div>
	);
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
	return (
		<div className="p-4 rounded-card border border-border-subtle bg-[rgba(255,255,255,0.02)]">
			<div className="flex items-baseline justify-between mb-3">
				<div className="text-[13px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
					{title}
				</div>
				{subtitle && (
					<div className="text-[11px] text-text-quaternary font-sans">{subtitle}</div>
				)}
			</div>
			{children}
		</div>
	);
}

function EmptyChart({ label }: { label: string }) {
	return (
		<div className="h-[200px] flex items-center justify-center text-[12px] text-text-tertiary font-sans text-center px-4">
			{label}
		</div>
	);
}

function formatMinutes(m: number): string {
	if (m === 0) return "0m";
	if (m < 60) return `${m}m`;
	const h = Math.floor(m / 60);
	const rem = m % 60;
	return rem === 0 ? `${h}h` : `${h}h ${rem}m`;
}

function formatHour(h: number): string {
	if (h === 0) return "12 AM";
	if (h === 12) return "12 PM";
	if (h < 12) return `${h} AM`;
	return `${h - 12} PM`;
}
