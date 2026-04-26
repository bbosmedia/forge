import { cn } from "@/lib/utils";

type View = "dashboard" | "issues" | "calendar" | "pomodoro" | "habits" | "goals" | "analytics" | "notes" | "bookmarks";

interface SidebarProps {
	currentView: View;
	onNavigate: (view: View) => void;
	taskCounts: {
		total: number;
	};
}

const navItems: { id: View; label: string; icon: React.ReactNode }[] = [
	{
		id: "dashboard",
		label: "Dashboard",
		icon: (
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<path d="M2 12L6 8L9 11L14 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M14 5V9M14 5H10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
			</svg>
		),
	},
	{
		id: "issues",
		label: "My Issues",
		icon: (
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
				<circle cx="8" cy="8" r="2.5" fill="currentColor" />
			</svg>
		),
	},
	{
		id: "calendar",
		label: "Calendar",
		icon: (
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<rect x="2.5" y="3.5" width="11" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
				<path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
			</svg>
		),
	},
	{
		id: "pomodoro",
		label: "Pomodoro",
		icon: (
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
				<path d="M8 4.5V8L10.5 10.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
			</svg>
		),
	},
	{
		id: "habits",
		label: "Habits",
		icon: (
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<path d="M8 2v3M8 13.5l-3-3 3-2 3 2-3 3z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
				<path d="M3.5 5.5C3.5 8.5 5.5 10.5 8 10.5s4.5-2 4.5-5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
			</svg>
		),
	},
	{
		id: "goals",
		label: "Goals",
		icon: (
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
				<circle cx="8" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.2" />
				<circle cx="8" cy="8" r="1.2" fill="currentColor" />
			</svg>
		),
	},
	{
		id: "analytics",
		label: "Analytics",
		icon: (
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<path d="M2.5 13.5h11M4 11V8M7 11V5M10 11V7.5M13 11V4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
			</svg>
		),
	},
	{
		id: "notes",
		label: "Notes",
		icon: (
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<path d="M3.5 2.5h6L12.5 5.5V13a.5.5 0 0 1-.5.5H3.5a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
				<path d="M9.5 2.5V5.5h3M5.5 8.5h5M5.5 10.5h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
			</svg>
		),
	},
	{
		id: "bookmarks",
		label: "Bookmarks",
		icon: (
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<path d="M4 2.5h8v11l-4-2.5-4 2.5v-11z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
			</svg>
		),
	},
];

export function Sidebar({ currentView, onNavigate, taskCounts }: SidebarProps) {
	return (
		<aside className="w-[220px] h-full bg-background-panel border-r border-border-subtle flex flex-col flex-shrink-0">
			{/* Logo */}
			<div className="flex items-center gap-3 px-4 py-4">
				<div className="w-7 h-7 rounded-[6px] bg-brand-indigo flex items-center justify-center">
					<svg width="16" height="16" viewBox="0 0 20 20" fill="none">
						<path d="M10 2L12.5 7.5L18.5 8L14 12.5L15.5 18.5L10 15.5L4.5 18.5L6 12.5L1.5 8L7.5 7.5L10 2Z" fill="white" />
					</svg>
				</div>
				<span className="text-[15px] font-semibold text-text-primary font-sans">Forge</span>
			</div>

			{/* Nav */}
			<nav className="flex-1 px-3 py-2 space-y-0.5">
				{navItems.map((item) => {
					const isActive = currentView === item.id;
					return (
						<button
							key={item.id}
							onClick={() => onNavigate(item.id)}
							className={cn(
								"w-full flex items-center gap-3 px-3 py-2 rounded-comfort text-[13px] font-medium transition-colors font-sans",
								isActive
									? "bg-[rgba(255,255,255,0.08)] text-text-primary"
									: "text-text-secondary hover:bg-[rgba(255,255,255,0.05)] hover:text-text-primary"
							)}
						>
							<span className={cn(isActive ? "text-brand-violet" : "text-text-tertiary")}>{item.icon}</span>
							<span>{item.label}</span>
							{item.id === "issues" && taskCounts.total > 0 && (
								<span className={cn("ml-auto text-[12px]", isActive ? "text-text-primary" : "text-text-quaternary")}>
									{taskCounts.total}
								</span>
							)}
						</button>
					);
				})}
			</nav>

		</aside>
	);
}
