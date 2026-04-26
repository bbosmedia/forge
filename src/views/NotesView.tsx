import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useNotes } from "@/hooks/useNotes";
import { BlockEditor } from "@/components/notes/BlockEditor";
import type { Note } from "@/lib/types";

export function NotesView() {
	const { notes, isLoading, createNote, updateNote, deleteNote } = useNotes();
	const [activeId, setActiveId] = useState<string | null>(null);
	const [expanded, setExpanded] = useState<Set<string>>(new Set());
	const [search, setSearch] = useState("");

	useEffect(() => {
		if (!activeId && notes.length > 0) {
			setActiveId(notes[0].id);
		}
	}, [notes, activeId]);

	const active = useMemo(() => notes.find((n) => n.id === activeId) ?? null, [notes, activeId]);

	const tree = useMemo(() => {
		const filtered = search
			? notes.filter((n) => {
					const t = search.toLowerCase();
					return n.title.toLowerCase().includes(t) || n.blocks.some((b) => b.text.toLowerCase().includes(t));
				})
			: notes;
		return filtered;
	}, [notes, search]);

	const roots = tree.filter((n) => !n.parent_id);
	const childrenOf = (id: string) => tree.filter((n) => n.parent_id === id);

	const handleCreate = async (parentId: string | null = null) => {
		const note = await createNote(parentId);
		if (parentId) setExpanded((prev) => new Set(prev).add(parentId));
		setActiveId(note.id);
	};

	const handleDelete = async (id: string) => {
		await deleteNote(id);
		if (activeId === id) {
			const remaining = notes.filter((n) => n.id !== id);
			setActiveId(remaining[0]?.id ?? null);
		}
	};

	const toggleExpanded = (id: string) => {
		setExpanded((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};

	return (
		<div className="h-full flex">
			{/* Page tree sidebar */}
			<div className="w-[260px] flex-shrink-0 h-full border-r border-border-subtle bg-background-panel flex flex-col">
				<div className="px-4 py-4 border-b border-border-subtle flex items-center justify-between">
					<h2 className="text-[13px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
						Notes
					</h2>
					<button
						onClick={() => handleCreate(null)}
						className="w-6 h-6 rounded-comfort bg-[rgba(255,255,255,0.04)] border border-border-subtle text-text-tertiary hover:text-text-primary hover:bg-[rgba(255,255,255,0.08)] transition-colors flex items-center justify-center"
						title="New page"
					>
						<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
							<path d="M6 2v8M2 6h8" />
						</svg>
					</button>
				</div>

				<div className="px-3 pt-3">
					<div className="relative">
						<svg
							className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-quaternary"
							width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"
						>
							<circle cx="5" cy="5" r="3.5" />
							<path d="M8 8l2 2" strokeLinecap="round" />
						</svg>
						<input
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="Search pages…"
							className="w-full bg-[rgba(255,255,255,0.02)] text-[12px] text-text-primary placeholder:text-text-quaternary border border-border-subtle rounded-comfort pl-7 pr-2 py-1.5 focus:outline-none focus:border-brand-indigo transition-colors font-sans"
							style={{ fontVariationSettings: '"wght" 510' }}
						/>
					</div>
				</div>

				<div className="flex-1 overflow-y-auto py-2 px-1.5">
					{isLoading ? (
						<div className="text-[12px] text-text-quaternary px-3 py-2 font-sans">Loading…</div>
					) : roots.length === 0 ? (
						<div className="px-3 py-8 text-center">
							<div className="text-[12px] text-text-tertiary font-sans mb-3">
								{search ? "No pages match" : "No pages yet"}
							</div>
							{!search && (
								<button
									onClick={() => handleCreate(null)}
									className="text-[12px] text-text-secondary hover:text-text-primary transition-colors font-sans"
									style={{ fontVariationSettings: '"wght" 510' }}
								>
									+ Create your first page
								</button>
							)}
						</div>
					) : (
						roots.map((note) => (
							<TreeItem
								key={note.id}
								note={note}
								depth={0}
								activeId={activeId}
								expanded={expanded}
								onToggle={toggleExpanded}
								onSelect={setActiveId}
								onCreateChild={handleCreate}
								onDelete={handleDelete}
								childrenOf={childrenOf}
							/>
						))
					)}
				</div>
			</div>

			{/* Editor pane */}
			<div className="flex-1 h-full overflow-y-auto">
				{active ? (
					<NoteEditor key={active.id} note={active} onUpdate={updateNote} />
				) : (
					<div className="h-full flex items-center justify-center">
						<div className="text-center">
							<div className="text-[15px] text-text-tertiary font-sans mb-3">No page selected</div>
							<button
								onClick={() => handleCreate(null)}
								className="px-4 py-2 rounded-comfort bg-brand-indigo text-white text-[13px] font-sans hover:bg-brand-violet transition-colors"
								style={{ fontVariationSettings: '"wght" 510' }}
							>
								Create new page
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

interface TreeItemProps {
	note: Note;
	depth: number;
	activeId: string | null;
	expanded: Set<string>;
	onToggle: (id: string) => void;
	onSelect: (id: string) => void;
	onCreateChild: (parentId: string) => void;
	onDelete: (id: string) => void;
	childrenOf: (id: string) => Note[];
}

function TreeItem({ note, depth, activeId, expanded, onToggle, onSelect, onCreateChild, onDelete, childrenOf }: TreeItemProps) {
	const children = childrenOf(note.id);
	const hasChildren = children.length > 0;
	const isExpanded = expanded.has(note.id);
	const isActive = activeId === note.id;

	return (
		<>
			<div
				className={cn(
					"group flex items-center gap-1 px-2 py-1 rounded-comfort cursor-pointer transition-colors",
					isActive ? "bg-[rgba(255,255,255,0.06)]" : "hover:bg-[rgba(255,255,255,0.03)]"
				)}
				style={{ paddingLeft: `${8 + depth * 14}px` }}
				onClick={() => onSelect(note.id)}
			>
				<button
					onClick={(e) => {
						e.stopPropagation();
						if (hasChildren) onToggle(note.id);
					}}
					className={cn(
						"w-4 h-4 flex items-center justify-center text-text-quaternary flex-shrink-0",
						!hasChildren && "invisible"
					)}
				>
					<svg
						width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
						className={cn("transition-transform", isExpanded && "rotate-90")}
					>
						<path d="M2.5 1.5L5.5 4L2.5 6.5" />
					</svg>
				</button>
				<span className="text-[12px] text-text-tertiary flex-shrink-0">
					{note.icon ?? "📄"}
				</span>
				<span
					className={cn(
						"flex-1 text-[13px] font-sans truncate",
						isActive ? "text-text-primary" : "text-text-secondary"
					)}
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					{note.title || "Untitled"}
				</span>
				<div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
					<button
						onClick={(e) => {
							e.stopPropagation();
							onCreateChild(note.id);
						}}
						className="w-5 h-5 rounded-micro text-text-quaternary hover:text-text-primary hover:bg-[rgba(255,255,255,0.06)] flex items-center justify-center"
						title="Add subpage"
					>
						<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
							<path d="M5 1.5v7M1.5 5h7" />
						</svg>
					</button>
					<button
						onClick={(e) => {
							e.stopPropagation();
							if (confirm(`Delete "${note.title || "Untitled"}" and its subpages?`)) onDelete(note.id);
						}}
						className="w-5 h-5 rounded-micro text-text-quaternary hover:text-[#ef4444] hover:bg-[rgba(255,255,255,0.06)] flex items-center justify-center"
						title="Delete page"
					>
						<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
							<path d="M2 3h6M3.5 3v-1h3v1M3 3l.5 6h3L7 3" />
						</svg>
					</button>
				</div>
			</div>
			{isExpanded && children.map((child) => (
				<TreeItem
					key={child.id}
					note={child}
					depth={depth + 1}
					activeId={activeId}
					expanded={expanded}
					onToggle={onToggle}
					onSelect={onSelect}
					onCreateChild={onCreateChild}
					onDelete={onDelete}
					childrenOf={childrenOf}
				/>
			))}
		</>
	);
}

interface NoteEditorProps {
	note: Note;
	onUpdate: (id: string, patch: Partial<Pick<Note, "title" | "blocks" | "icon">>) => void;
}

const ICON_OPTIONS = ["📄", "📝", "📒", "📓", "📕", "📗", "📘", "📙", "💡", "⭐", "🔥", "🎯", "🚀", "🧠", "✨", "📌"];

function NoteEditor({ note, onUpdate }: NoteEditorProps) {
	const [title, setTitle] = useState(note.title);
	const [iconPickerOpen, setIconPickerOpen] = useState(false);

	useEffect(() => {
		setTitle(note.title);
	}, [note.id]);

	useEffect(() => {
		if (title !== note.title) {
			const t = setTimeout(() => onUpdate(note.id, { title }), 200);
			return () => clearTimeout(t);
		}
	}, [title, note.id, note.title, onUpdate]);

	const updatedDate = new Date(note.updated_at).toLocaleString(undefined, {
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
	});

	return (
		<div className="max-w-[760px] mx-auto px-12 py-12">
			{/* Icon */}
			<div className="relative mb-3">
				<button
					onClick={() => setIconPickerOpen((v) => !v)}
					className="text-[44px] leading-none hover:bg-[rgba(255,255,255,0.04)] rounded-comfort p-1 -ml-1 transition-colors"
				>
					{note.icon ?? "📄"}
				</button>
				{iconPickerOpen && (
					<div className="absolute top-full left-0 mt-2 z-20 p-2 bg-background-level3 border border-border-standard rounded-card shadow-dialog grid grid-cols-8 gap-1">
						{ICON_OPTIONS.map((emoji) => (
							<button
								key={emoji}
								onClick={() => {
									onUpdate(note.id, { icon: emoji });
									setIconPickerOpen(false);
								}}
								className="w-7 h-7 rounded-micro hover:bg-[rgba(255,255,255,0.06)] transition-colors text-[18px] flex items-center justify-center"
							>
								{emoji}
							</button>
						))}
					</div>
				)}
			</div>

			{/* Title */}
			<input
				value={title}
				onChange={(e) => setTitle(e.target.value)}
				placeholder="Untitled"
				className="w-full bg-transparent text-[36px] leading-[1.2] text-text-primary placeholder:text-text-quaternary outline-none border-none font-sans tracking-[-0.7px] mb-1"
				style={{ fontVariationSettings: '"wght" 590' }}
			/>

			<div className="text-[11px] text-text-quaternary font-sans mb-8" style={{ fontVariationSettings: '"wght" 400' }}>
				Last edited {updatedDate}
			</div>

			{/* Blocks */}
			<BlockEditor
				blocks={note.blocks}
				onChange={(blocks) => onUpdate(note.id, { blocks })}
			/>
		</div>
	);
}
