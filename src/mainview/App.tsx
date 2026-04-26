import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { DashboardView } from "@/views/DashboardView";
import { IssuesView } from "@/views/IssuesView";
import { PomodoroView } from "@/views/PomodoroView";
import { NotesView } from "@/views/NotesView";
import { CalendarView } from "@/views/CalendarView";
import { HabitsView } from "@/views/HabitsView";
import { GoalsView } from "@/views/GoalsView";
import { AnalyticsView } from "@/views/AnalyticsView";
import { BookmarksView } from "@/views/BookmarksView";
import { QuickAddTask } from "@/components/tasks";
import { useTasks } from "@/hooks/useTasks";
import type { Task } from "@/lib/types";

type View = "dashboard" | "issues" | "calendar" | "pomodoro" | "habits" | "goals" | "analytics" | "notes" | "bookmarks";

function App() {
	const { tasks, addTask, updateTask, deleteTask } = useTasks();
	const [currentView, setCurrentView] = useState<View>("dashboard");
	const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
	const [editingTask, setEditingTask] = useState<Task | null>(null);

	const handleSaveTask = (taskData: Omit<Task, "id" | "created_at" | "updated_at">) => {
		if (editingTask) {
			updateTask(editingTask.id, taskData);
		} else {
			addTask(taskData);
		}
		setEditingTask(null);
		setIsQuickAddOpen(false);
	};

	const handleEditTask = (task: Task) => {
		setEditingTask(task);
		setIsQuickAddOpen(true);
	};

	const handleNewTask = () => {
		setEditingTask(null);
		setIsQuickAddOpen(true);
	};

	const handleCloseQuickAdd = () => {
		setIsQuickAddOpen(false);
		setEditingTask(null);
	};

	const taskCounts = {
		total: tasks.length,
	};

	const renderView = () => {
		switch (currentView) {
			case "dashboard":
				return <DashboardView tasks={tasks} />;
			case "issues":
				return (
					<IssuesView
						onNewTask={handleNewTask}
						onEditTask={handleEditTask}
					/>
				);
			case "calendar":
				return <CalendarView />;
			case "pomodoro":
				return <PomodoroView />;
			case "habits":
				return <HabitsView />;
			case "goals":
				return <GoalsView />;
			case "analytics":
				return <AnalyticsView />;
			case "notes":
				return <NotesView />;
			case "bookmarks":
				return <BookmarksView />;
			default:
				return <DashboardView tasks={tasks} />;
		}
	};

	return (
		<div className="h-screen w-screen bg-background-marketing text-text-primary overflow-hidden flex">
			<Sidebar
				currentView={currentView}
				onNavigate={(view) => {
					setCurrentView(view);
					setIsQuickAddOpen(false);
				}}
				taskCounts={taskCounts}
			/>
			<main className="flex-1 overflow-hidden">
				{renderView()}
			</main>

			{/* Global Quick Add/Edit Modal */}
			<QuickAddTask
				isOpen={isQuickAddOpen}
				onSave={handleSaveTask}
				onCancel={handleCloseQuickAdd}
				task={editingTask}
			/>
		</div>
	);
}

export default App;
