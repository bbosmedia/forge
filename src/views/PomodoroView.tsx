import { useState } from "react";
import { cn } from "@/lib/utils";
import { usePomodoro } from "@/hooks/usePomodoro";
import { PomodoroSettingsModal } from "@/components/ui/PomodoroSettingsModal";

type TimerMode = "work" | "shortBreak" | "longBreak";

const modes: { id: TimerMode; label: string }[] = [
	{ id: "work", label: "Focus" },
	{ id: "shortBreak", label: "Short Break" },
	{ id: "longBreak", label: "Long Break" },
];

export function PomodoroView() {
	const { mode, formattedTime, isRunning, progress, completedToday, settings, start, pause, reset, skip, setTimerMode, updateSettings } = usePomodoro();
	const [settingsOpen, setSettingsOpen] = useState(false);

	const circumference = 2 * Math.PI * 120;
	const strokeDashoffset = circumference * (1 - progress);

	const currentMode = modes.find((m) => m.id === mode)!;

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
				<h1 className="text-[20px] font-semibold text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
					Pomodoro Timer
				</h1>
				<button
					onClick={() => setSettingsOpen(true)}
					className="p-2 rounded-comfort bg-[rgba(255,255,255,0.04)] border border-border-subtle text-text-tertiary hover:text-text-secondary hover:bg-[rgba(255,255,255,0.08)] transition-colors"
					title="Timer settings"
				>
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
						<circle cx="12" cy="12" r="3" />
						<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
					</svg>
				</button>
			</div>

			<div className="flex-1 flex items-center justify-center">
				<div className="flex flex-col items-center gap-8">
					{/* Mode tabs */}
					<div className="flex items-center gap-2 p-1 rounded-comfort bg-[rgba(255,255,255,0.04)] border border-border-subtle">
						{modes.map((m) => (
							<button
								key={m.id}
								onClick={() => setTimerMode(m.id)}
								className={cn(
									"px-4 py-1.5 rounded-micro text-[13px] transition-colors font-sans",
									mode === m.id
										? "bg-[rgba(255,255,255,0.1)] text-text-primary"
										: "text-text-secondary hover:text-text-primary"
								)}
								style={{ fontVariationSettings: '"wght" 510' }}
							>
								{m.label}
							</button>
						))}
					</div>

					{/* Timer Circle */}
					<div className="relative w-[280px] h-[280px]">
						<svg className="w-full h-full -rotate-90" viewBox="0 0 280 280">
							<circle cx="140" cy="140" r="120" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
							<circle
								cx="140"
								cy="140"
								r="120"
								fill="none"
								stroke={mode === "work" ? "#5e6ad2" : "#10b981"}
								strokeWidth="8"
								strokeLinecap="round"
								strokeDasharray={circumference}
								strokeDashoffset={strokeDashoffset}
								style={{ transition: "stroke-dashoffset 1s linear" }}
							/>
						</svg>
						<div className="absolute inset-0 flex flex-col items-center justify-center">
							<div
								className="text-[56px] text-text-primary font-sans tracking-tight"
								style={{ fontVariationSettings: '"wght" 590' }}
							>
								{formattedTime}
							</div>
							<div className="text-[13px] text-text-tertiary font-sans mt-1" style={{ fontVariationSettings: '"wght" 510' }}>
								{currentMode.label}
							</div>
							<div className="text-[11px] text-text-quaternary font-sans mt-0.5" style={{ fontVariationSettings: '"wght" 400' }}>
								{mode === "work"
									? `${settings.workMinutes} min`
									: mode === "shortBreak"
									? `${settings.shortBreakMinutes} min`
									: `${settings.longBreakMinutes} min`}
							</div>
						</div>
					</div>

					{/* Controls */}
					<div className="flex items-center gap-3">
						<button
							onClick={reset}
							className="p-3 rounded-circle bg-[rgba(255,255,255,0.06)] border border-border-subtle text-text-secondary hover:bg-[rgba(255,255,255,0.1)] transition-colors"
							title="Reset"
						>
							<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2.5 9C2.5 5.41015 5.41015 2.5 9 2.5C11.5661 2.5 13.8209 4.02109 14.8393 6.25M15.5 9C15.5 12.5899 12.5899 15.5 9 15.5C6.43392 15.5 4.17908 13.9789 3.16071 11.75M2.5 2.5V6.25H6.25M15.5 15.5V11.75H11.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
						</button>

						<button
							onClick={isRunning ? pause : start}
							className={cn(
								"px-8 py-3 rounded-comfort text-[15px] font-sans transition-colors",
								isRunning
									? "bg-[rgba(255,255,255,0.08)] text-text-primary border border-border-standard hover:bg-[rgba(255,255,255,0.12)]"
									: "bg-brand-indigo text-white hover:bg-brand-violet"
							)}
							style={{ fontVariationSettings: '"wght" 590' }}
						>
							{isRunning ? "Pause" : "Start"}
						</button>

						<button
							onClick={skip}
							className="p-3 rounded-circle bg-[rgba(255,255,255,0.06)] border border-border-subtle text-text-secondary hover:bg-[rgba(255,255,255,0.1)] transition-colors"
							title="Skip"
						>
							<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3.5 4.5L10.5 9L3.5 13.5V4.5ZM10.5 4.5L17.5 9L10.5 13.5V4.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
						</button>
					</div>

					{/* Today's stats */}
					<div className="text-center">
						<div className="text-[13px] text-text-tertiary font-sans">Focus time today</div>
						<div
							className="text-[24px] text-text-primary font-sans mt-1"
							style={{ fontVariationSettings: '"wght" 590' }}
						>
							{Math.floor(completedToday / 60)}h {completedToday % 60}m
						</div>
					</div>
				</div>
			</div>

			<PomodoroSettingsModal
				open={settingsOpen}
				onOpenChange={setSettingsOpen}
				settings={settings}
				onSave={updateSettings}
			/>
		</div>
	);
}
