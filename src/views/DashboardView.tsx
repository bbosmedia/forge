import { cn } from "@/lib/utils";
import type { Task } from "@/lib/types";
import { useAnalytics } from "@/hooks/useAnalytics";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
	LineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	BarChart,
	Bar,
	Cell,
	Legend,
} from "recharts";

interface DashboardViewProps {
	tasks: Task[];
}

function StatBox({ label, value, color }: { label: string; value: string | number; color: string }) {
	return (
		<div className="p-4 rounded-card border border-border-standard bg-[rgba(255,255,255,0.02)]">
			<div className="text-[12px] text-text-quaternary uppercase tracking-wide font-medium">{label}</div>
			<div className="text-[24px] font-semibold font-sans mt-1" style={{ color }}>{value}</div>
		</div>
	);
}

const tooltipStyle = {
	backgroundColor: "#191a1b",
	border: "1px solid rgba(255,255,255,0.08)",
	borderRadius: "8px",
	padding: "10px 14px",
	boxShadow: "rgba(0,0,0,0.4) 0px 2px 4px",
};

const tooltipLabelStyle = {
	color: "#f7f8f8",
	fontSize: 12,
	fontWeight: 590,
	fontFamily: "Inter, sans-serif",
	marginBottom: 6,
};

const tooltipItemStyle = {
	fontSize: 12,
	fontFamily: "Inter, sans-serif",
};

const axisTickStyle = {
	fontSize: 11,
	fontFamily: "Inter, sans-serif",
	fill: "#8a8f98",
};

export function DashboardView({ tasks }: DashboardViewProps) {
	const { stats, dailyStats, priorityDistribution } = useAnalytics(tasks);

	const priorityBarData = [
		{ label: "Urgent", value: priorityDistribution.urgent, color: "#ff5252" },
		{ label: "High", value: priorityDistribution.high, color: "#828fff" },
		{ label: "Medium", value: priorityDistribution.medium, color: "#6b75d9" },
		{ label: "Low", value: priorityDistribution.low, color: "#8a8f98" },
		{ label: "No Priority", value: priorityDistribution.no_priority, color: "#5a5a60" },
	];

	const statusBarData = [
		{ label: "Backlog", value: stats.backlog, color: "#8a8f98" },
		{ label: "Todo", value: stats.todo, color: "#a0a8b8" },
		{ label: "In Progress", value: stats.inProgress, color: "#34d399" },
		{ label: "Done", value: stats.completed, color: "#10b981" },
		{ label: "Canceled", value: stats.canceled, color: "#ff5252" },
	];

	const formatDate = (dateStr: string) => {
		return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
	};

	const CustomTooltip = ({ active, payload, label }: any) => {
		if (!active || !payload) return null;
		return (
			<div style={tooltipStyle}>
				<div style={tooltipLabelStyle}>{formatDate(label)}</div>
				{payload.map((entry: any, index: number) => (
					<div key={index} className="flex items-center gap-2" style={{ marginTop: 4 }}>
						<div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
						<span style={{ ...tooltipItemStyle, color: "#d0d6e0" }}>
							{entry.name}: <span style={{ color: "#f7f8f8", fontWeight: 510 }}>{entry.value}</span>
						</span>
					</div>
				))}
			</div>
		);
	};

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
				<h1 className="text-[20px] font-semibold text-text-primary font-sans">Dashboard</h1>
			</div>

			<ScrollArea className="flex-1">
				<div className="p-6 space-y-6">
					{/* Overview stats */}
					<div className="grid grid-cols-5 gap-4">
						<StatBox label="Total" value={stats.total} color="#f7f8f8" />
						<StatBox label="Completed" value={stats.completed} color="#10b981" />
						<StatBox label="In Progress" value={stats.inProgress} color="#34d399" />
						<StatBox label="Todo" value={stats.todo} color="#828fff" />
						<StatBox label="Completion Rate" value={`${stats.completionRate}%`} color="#5e6ad2" />
					</div>

					{/* Line Chart */}
					<div className={cn("p-6 rounded-card border border-border-standard bg-[rgba(255,255,255,0.02)]")}>
						<h2 className="text-[15px] font-semibold text-text-primary font-sans mb-1">Activity Over Time (14 Days)</h2>
						<div className="h-[280px]">
							<ResponsiveContainer width="100%" height="100%">
								<LineChart data={dailyStats} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
									<CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.08)" vertical={false} />
									<XAxis
										dataKey="date"
										tickFormatter={formatDate}
										tick={axisTickStyle}
										axisLine={{ stroke: "rgba(255,255,255,0.12)" }}
										tickLine={false}
										interval={2}
									/>
									<YAxis
										tick={axisTickStyle}
										axisLine={false}
										tickLine={false}
										allowDecimals={false}
									/>
									<Tooltip content={<CustomTooltip />} />
									<Legend
										wrapperStyle={{ fontSize: 12, fontFamily: "Inter, sans-serif", paddingTop: 16 }}
										iconType="circle"
										iconSize={8}
										formatter={(value: string) => (
											<span style={{ color: "#d0d6e0", fontSize: 12 }}>{value}</span>
										)}
									/>
									<Line
										type="monotone"
										dataKey="created"
										stroke="#828fff"
										strokeWidth={2.5}
										dot={{ r: 4, fill: "#828fff", strokeWidth: 0 }}
										activeDot={{ r: 6, fill: "#828fff", strokeWidth: 2, stroke: "#0c0c0e" }}
										name="Created"
									/>
									<Line
										type="monotone"
										dataKey="completed"
										stroke="#34d399"
										strokeWidth={2.5}
										dot={{ r: 4, fill: "#34d399", strokeWidth: 0 }}
										activeDot={{ r: 6, fill: "#34d399", strokeWidth: 2, stroke: "#0c0c0e" }}
										name="Completed"
									/>
								</LineChart>
							</ResponsiveContainer>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-6">
						{/* Priority Bar Chart */}
						<div className={cn("p-6 rounded-card border border-border-standard bg-[rgba(255,255,255,0.02)]")}>
							<h2 className="text-[15px] font-semibold text-text-primary font-sans mb-1">Priority Distribution</h2>
							<div className="h-[240px]">
								<ResponsiveContainer width="100%" height="100%">
									<BarChart data={priorityBarData} layout="vertical" margin={{ top: 10, right: 40, left: 10, bottom: 0 }}>
										<CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.08)" horizontal={false} />
										<XAxis
											type="number"
											tick={axisTickStyle}
											axisLine={{ stroke: "rgba(255,255,255,0.12)" }}
											tickLine={false}
											allowDecimals={false}
										/>
										<YAxis
											type="category"
											dataKey="label"
											tick={axisTickStyle}
											axisLine={false}
											tickLine={false}
											width={90}
										/>
										<Tooltip
											contentStyle={tooltipStyle}
											itemStyle={{ ...tooltipItemStyle, color: "#d0d6e0" }}
											labelStyle={{ display: "none" }}
											formatter={(value: number) => [<span style={{ color: "#f7f8f8", fontWeight: 510 }}>{value}</span>, "Issues"]}
										/>
										<Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={22}>
											{priorityBarData.map((entry, index) => (
												<Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.9} />
											))}
										</Bar>
									</BarChart>
								</ResponsiveContainer>
							</div>
						</div>

						{/* Status Bar Chart */}
						<div className={cn("p-6 rounded-card border border-border-standard bg-[rgba(255,255,255,0.02)]")}>
							<h2 className="text-[15px] font-semibold text-text-primary font-sans mb-1">Status Distribution</h2>
							<div className="h-[240px]">
								<ResponsiveContainer width="100%" height="100%">
									<BarChart data={statusBarData} layout="vertical" margin={{ top: 10, right: 40, left: 10, bottom: 0 }}>
										<CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.08)" horizontal={false} />
										<XAxis
											type="number"
											tick={axisTickStyle}
											axisLine={{ stroke: "rgba(255,255,255,0.12)" }}
											tickLine={false}
											allowDecimals={false}
										/>
										<YAxis
											type="category"
											dataKey="label"
											tick={axisTickStyle}
											axisLine={false}
											tickLine={false}
											width={90}
										/>
										<Tooltip
											contentStyle={tooltipStyle}
											itemStyle={{ ...tooltipItemStyle, color: "#d0d6e0" }}
											labelStyle={{ display: "none" }}
											formatter={(value: number) => [<span style={{ color: "#f7f8f8", fontWeight: 510 }}>{value}</span>, "Issues"]}
										/>
										<Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={22}>
											{statusBarData.map((entry, index) => (
												<Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.9} />
											))}
										</Bar>
									</BarChart>
								</ResponsiveContainer>
							</div>
						</div>
					</div>
				</div>
			</ScrollArea>
		</div>
	);
}
