import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { PomodoroSettings } from "@/hooks/usePomodoro";

interface Props {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	settings: PomodoroSettings;
	onSave: (next: PomodoroSettings) => void;
}

function clamp(val: number, min: number, max: number) {
	return Math.max(min, Math.min(max, val));
}

export function PomodoroSettingsModal({ open, onOpenChange, settings, onSave }: Props) {
	const [work, setWork] = useState(String(settings.workMinutes));
	const [shortBreak, setShortBreak] = useState(String(settings.shortBreakMinutes));
	const [longBreak, setLongBreak] = useState(String(settings.longBreakMinutes));

	const handleOpen = (next: boolean) => {
		if (next) {
			setWork(String(settings.workMinutes));
			setShortBreak(String(settings.shortBreakMinutes));
			setLongBreak(String(settings.longBreakMinutes));
		}
		onOpenChange(next);
	};

	const handleSave = () => {
		onSave({
			workMinutes: clamp(parseInt(work) || settings.workMinutes, 1, 120),
			shortBreakMinutes: clamp(parseInt(shortBreak) || settings.shortBreakMinutes, 1, 60),
			longBreakMinutes: clamp(parseInt(longBreak) || settings.longBreakMinutes, 1, 60),
		});
		onOpenChange(false);
	};

	const handleReset = () => {
		setWork("25");
		setShortBreak("5");
		setLongBreak("15");
	};

	return (
		<Dialog open={open} onOpenChange={handleOpen}>
			<DialogContent className="max-w-sm">
				<DialogHeader>
					<DialogTitle>Timer Settings</DialogTitle>
					<DialogDescription className="text-[12px]">Adjust durations for each phase. Changes apply immediately.</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col gap-5 mt-2">
					<FieldRow
						label="Focus"
						sublabel="Work session"
						value={work}
						onChange={setWork}
						color="#5e6ad2"
					/>
					<FieldRow
						label="Short Break"
						sublabel="Quick rest"
						value={shortBreak}
						onChange={setShortBreak}
						color="#10b981"
					/>
					<FieldRow
						label="Long Break"
						sublabel="Extended rest"
						value={longBreak}
						onChange={setLongBreak}
						color="#10b981"
					/>
				</div>

				<DialogFooter className="mt-6 flex items-center justify-between w-full">
					<button
						onClick={handleReset}
						className="text-[13px] text-text-tertiary hover:text-text-secondary transition-colors font-sans"
						style={{ fontVariationSettings: '"wght" 400' }}
					>
						Reset to defaults
					</button>
					<div className="flex items-center gap-2">
						<button
							onClick={() => onOpenChange(false)}
							className="px-4 py-2 rounded-comfort text-[13px] font-sans text-text-secondary bg-[rgba(255,255,255,0.04)] border border-border-subtle hover:bg-[rgba(255,255,255,0.08)] transition-colors"
							style={{ fontVariationSettings: '"wght" 510' }}
						>
							Cancel
						</button>
						<button
							onClick={handleSave}
							className="px-4 py-2 rounded-comfort text-[13px] font-sans text-white bg-brand-indigo hover:bg-brand-violet transition-colors"
							style={{ fontVariationSettings: '"wght" 510' }}
						>
							Save
						</button>
					</div>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

interface FieldRowProps {
	label: string;
	sublabel: string;
	value: string;
	onChange: (v: string) => void;
	color: string;
}

function FieldRow({ label, sublabel, value, onChange, color }: FieldRowProps) {
	return (
		<div className="flex items-center justify-between gap-4">
			<div className="flex items-center gap-3 min-w-0">
				<span
					className="w-2 h-2 rounded-full flex-shrink-0"
					style={{ backgroundColor: color }}
				/>
				<div className="min-w-0">
					<div
						className="text-[14px] text-text-primary font-sans leading-tight"
						style={{ fontVariationSettings: '"wght" 510' }}
					>
						{label}
					</div>
					<div className="text-[11px] text-text-tertiary font-sans leading-tight mt-0.5">
						{sublabel}
					</div>
				</div>
			</div>
			<div className="flex items-center gap-2 flex-shrink-0">
				<Input
					type="number"
					min={1}
					max={120}
					value={value}
					onChange={(e) => onChange(e.target.value)}
					className="w-24 text-center text-[14px] py-1.5"
				/>
				<span className="text-[11px] text-text-tertiary font-sans w-6">min</span>
			</div>
		</div>
	);
}
