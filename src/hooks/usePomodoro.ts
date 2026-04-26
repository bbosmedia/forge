import { useState, useEffect, useCallback, useRef } from "react";
import { getDb, schedulePersist } from "@/lib/db";

interface PomodoroSession {
	date: string;
	minutes: number;
}

export interface PomodoroSettings {
	workMinutes: number;
	shortBreakMinutes: number;
	longBreakMinutes: number;
}

const STORAGE_KEY = "pomodoro-sessions";
const SETTINGS_KEY = "pomodoro-settings";

const DEFAULT_SETTINGS: PomodoroSettings = {
	workMinutes: 25,
	shortBreakMinutes: 5,
	longBreakMinutes: 15,
};

type TimerMode = "work" | "shortBreak" | "longBreak";

function loadSettings(): PomodoroSettings {
	try {
		const raw = localStorage.getItem(SETTINGS_KEY);
		if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
	} catch {}
	return DEFAULT_SETTINGS;
}

export function usePomodoro() {
	const [settings, setSettings] = useState<PomodoroSettings>(loadSettings);
	const [mode, setMode] = useState<TimerMode>("work");
	const [isRunning, setIsRunning] = useState(false);
	const [sessions, setSessions] = useState<PomodoroSession[]>([]);
	const [completedToday, setCompletedToday] = useState(0);
	const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

	const getDuration = useCallback(
		(m: TimerMode, s: PomodoroSettings = settings) =>
			m === "work" ? s.workMinutes * 60 : m === "shortBreak" ? s.shortBreakMinutes * 60 : s.longBreakMinutes * 60,
		[settings]
	);

	const [timeLeft, setTimeLeft] = useState(() => getDuration("work", loadSettings()));

	useEffect(() => {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (stored) {
			const data: PomodoroSession[] = JSON.parse(stored);
			setSessions(data);
			const today = new Date().toISOString().split("T")[0];
			setCompletedToday(data.filter((s) => s.date === today).reduce((sum, s) => sum + s.minutes, 0));
		}
	}, []);

	const saveSession = useCallback((minutes: number) => {
		const now = new Date();
		const today = now.toISOString().split("T")[0];
		const newSession: PomodoroSession = { date: today, minutes };
		setSessions((prev) => {
			const updated = [...prev, newSession];
			localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
			return updated;
		});
		setCompletedToday((prev) => prev + minutes);
		getDb().then((db) => {
			const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
			db.run(
				"INSERT INTO pomodoro_sessions (id, date, minutes, completed_at) VALUES (?, ?, ?, ?)",
				[id, today, minutes, now.toISOString()]
			);
			schedulePersist();
		}).catch((err) => console.error("Failed to save pomodoro session to SQLite:", err));
	}, []);

	const start = useCallback(() => setIsRunning(true), []);
	const pause = useCallback(() => setIsRunning(false), []);

	const reset = useCallback(() => {
		setIsRunning(false);
		setTimeLeft(getDuration(mode));
	}, [mode, getDuration]);

	const skip = useCallback(() => {
		setIsRunning(false);
		if (mode === "work") {
			setMode("shortBreak");
			setTimeLeft(settings.shortBreakMinutes * 60);
		} else {
			setMode("work");
			setTimeLeft(settings.workMinutes * 60);
		}
	}, [mode, settings]);

	const setTimerMode = useCallback(
		(m: TimerMode) => {
			setIsRunning(false);
			setMode(m);
			setTimeLeft(getDuration(m));
		},
		[getDuration]
	);

	const updateSettings = useCallback(
		(next: PomodoroSettings) => {
			localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
			setSettings(next);
			setIsRunning(false);
			setTimeLeft(getDuration(mode, next));
		},
		[mode, getDuration]
	);

	useEffect(() => {
		if (isRunning) {
			intervalRef.current = setInterval(() => {
				setTimeLeft((prev) => {
					if (prev <= 1) {
						setIsRunning(false);
						if (mode === "work") {
							saveSession(settings.workMinutes);
							setMode("shortBreak");
							return settings.shortBreakMinutes * 60;
						} else {
							setMode("work");
							return settings.workMinutes * 60;
						}
					}
					return prev - 1;
				});
			}, 1000);
		}
		return () => {
			if (intervalRef.current) clearInterval(intervalRef.current);
		};
	}, [isRunning, mode, saveSession, settings]);

	const formatTime = (seconds: number) => {
		const m = Math.floor(seconds / 60);
		const s = seconds % 60;
		return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
	};

	const progress = 1 - timeLeft / getDuration(mode);

	return {
		mode,
		timeLeft,
		formattedTime: formatTime(timeLeft),
		isRunning,
		progress,
		completedToday,
		sessions,
		settings,
		start,
		pause,
		reset,
		skip,
		setTimerMode,
		updateSettings,
	};
}
