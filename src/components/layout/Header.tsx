import { cn } from "@/lib/utils";
import { PlusIcon, BellIcon, SettingsIcon } from "@/components/icons";

interface HeaderProps {
	title: string;
	onNewTask: () => void;
}

export function Header({ title, onNewTask }: HeaderProps) {
	return (
		<header className="h-[52px] border-b border-border-subtle flex items-center justify-between px-6 bg-background-panel">
			<div className="flex items-center gap-4">
				<h1 className="text-h3 font-semibold text-text-primary font-sans">
					{title}
				</h1>
			</div>

			<div className="flex items-center gap-2">
				<button
					className={cn(
						"w-8 h-8 rounded-comfort flex items-center justify-center",
						"text-text-tertiary hover:text-text-primary",
						"hover:bg-[rgba(255,255,255,0.05)]",
						"transition-colors"
					)}
				>
					<BellIcon className="w-5 h-5" />
				</button>
				<button
					className={cn(
						"w-8 h-8 rounded-comfort flex items-center justify-center",
						"text-text-tertiary hover:text-text-primary",
						"hover:bg-[rgba(255,255,255,0.05)]",
						"transition-colors"
					)}
				>
					<SettingsIcon className="w-5 h-5" />
				</button>
				<button
					onClick={onNewTask}
					className={cn(
						"flex items-center gap-2 px-3 py-1.5 rounded-comfort",
						"bg-brand-indigo text-white text-body font-medium",
						"hover:bg-brand-violet transition-colors",
						"font-sans font-feature-settings 'cv01', 'ss03'"
					)}
				>
					<PlusIcon className="w-4 h-4" />
					<span>New Task</span>
				</button>
			</div>
		</header>
	);
}
