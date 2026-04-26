import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useBookmarks } from "@/hooks/useBookmarks";
import type { Bookmark, BookmarkStatus } from "@/lib/types";

type Filter = "all" | "unread" | "read" | "archived" | "favorites";

const FILTER_LABELS: Record<Filter, string> = {
	all: "All",
	unread: "To read",
	read: "Read",
	archived: "Archived",
	favorites: "Favorites",
};

export function BookmarksView() {
	const { bookmarks, isLoading, allTags, counts, createBookmark, updateBookmark, deleteBookmark, toggleStatus, toggleFavorite } = useBookmarks();
	const [creating, setCreating] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [filter, setFilter] = useState<Filter>("unread");
	const [activeTag, setActiveTag] = useState<string | null>(null);
	const [search, setSearch] = useState("");

	const filtered = useMemo(() => {
		let list = bookmarks;
		if (filter === "favorites") list = list.filter((b) => b.favorite);
		else if (filter !== "all") list = list.filter((b) => b.status === filter);
		if (activeTag) list = list.filter((b) => b.tags.includes(activeTag));
		if (search) {
			const q = search.toLowerCase();
			list = list.filter(
				(b) =>
					b.title.toLowerCase().includes(q) ||
					b.url.toLowerCase().includes(q) ||
					b.description.toLowerCase().includes(q) ||
					b.tags.some((t) => t.toLowerCase().includes(q))
			);
		}
		return list;
	}, [bookmarks, filter, activeTag, search]);

	const editing = editingId ? bookmarks.find((b) => b.id === editingId) ?? null : null;

	return (
		<div className="h-full flex flex-col">
			<div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
				<h1 className="text-[20px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 590' }}>
					Bookmarks
				</h1>
				<button
					onClick={() => {
						setCreating(true);
						setEditingId(null);
					}}
					className="px-3 py-1.5 text-[12px] text-white bg-brand-indigo hover:bg-brand-violet rounded-comfort transition-colors font-sans"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					+ Save link
				</button>
			</div>

			<div className="flex-1 flex overflow-hidden">
				{/* Filters sidebar */}
				<aside className="w-[200px] flex-shrink-0 border-r border-border-subtle bg-background-panel overflow-y-auto p-3">
					<div className="text-[10px] uppercase tracking-wider text-text-quaternary px-2 py-1 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
						Status
					</div>
					{(["unread", "read", "archived", "favorites", "all"] as Filter[]).map((f) => (
						<button
							key={f}
							onClick={() => setFilter(f)}
							className={cn(
								"w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-comfort text-[12px] font-sans transition-colors",
								filter === f
									? "bg-[rgba(255,255,255,0.06)] text-text-primary"
									: "text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.03)]"
							)}
							style={{ fontVariationSettings: '"wght" 510' }}
						>
							<span>{FILTER_LABELS[f]}</span>
							<span className="text-text-quaternary text-[11px]">{counts[f]}</span>
						</button>
					))}

					{allTags.length > 0 && (
						<>
							<div className="text-[10px] uppercase tracking-wider text-text-quaternary px-2 py-1 mt-4 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
								Tags
							</div>
							<button
								onClick={() => setActiveTag(null)}
								className={cn(
									"w-full text-left px-2 py-1 rounded-comfort text-[12px] font-sans transition-colors",
									activeTag === null
										? "bg-[rgba(255,255,255,0.06)] text-text-primary"
										: "text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.03)]"
								)}
								style={{ fontVariationSettings: '"wght" 510' }}
							>
								All tags
							</button>
							{allTags.map((tag) => {
								const tagCount = bookmarks.filter((b) => b.tags.includes(tag)).length;
								return (
									<button
										key={tag}
										onClick={() => setActiveTag(activeTag === tag ? null : tag)}
										className={cn(
											"w-full flex items-center justify-between gap-2 px-2 py-1 rounded-comfort text-[12px] font-sans transition-colors",
											activeTag === tag
												? "bg-[rgba(94,106,210,0.15)] text-brand-violet"
												: "text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.03)]"
										)}
										style={{ fontVariationSettings: '"wght" 510' }}
									>
										<span className="truncate">#{tag}</span>
										<span className="text-text-quaternary text-[11px]">{tagCount}</span>
									</button>
								);
							})}
						</>
					)}
				</aside>

				{/* List */}
				<div className="flex-1 flex flex-col overflow-hidden">
					<div className="px-6 pt-4 pb-3 border-b border-border-subtle">
						<div className="relative max-w-md">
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
								placeholder="Search bookmarks…"
								className="w-full bg-[rgba(255,255,255,0.02)] text-[12px] text-text-primary placeholder:text-text-quaternary border border-border-subtle rounded-comfort pl-7 pr-2 py-1.5 focus:outline-none focus:border-brand-indigo transition-colors font-sans"
								style={{ fontVariationSettings: '"wght" 510' }}
							/>
						</div>
					</div>

					<div className="flex-1 overflow-y-auto p-6">
						<div className="max-w-[820px] mx-auto flex flex-col gap-2">
							{creating && (
								<BookmarkForm
									onSave={async (data) => {
										await createBookmark(data);
										setCreating(false);
									}}
									onCancel={() => setCreating(false)}
								/>
							)}
							{editing && (
								<BookmarkForm
									bookmark={editing}
									onSave={async (data) => {
										await updateBookmark(editing.id, data);
										setEditingId(null);
									}}
									onCancel={() => setEditingId(null)}
								/>
							)}
							{isLoading ? (
								<div className="text-[12px] text-text-quaternary font-sans">Loading…</div>
							) : filtered.length === 0 && !creating && !editing ? (
								<EmptyState
									onCreate={() => setCreating(true)}
									label={search ? "No bookmarks match your search" : `No ${filter === "all" ? "" : filter} bookmarks`}
								/>
							) : (
								filtered.map((b) => (
									editingId === b.id ? null : (
										<BookmarkRow
											key={b.id}
											bookmark={b}
											onEdit={() => setEditingId(b.id)}
											onToggleStatus={() => toggleStatus(b.id)}
											onToggleFavorite={() => toggleFavorite(b.id)}
											onArchive={() => updateBookmark(b.id, { status: b.status === "archived" ? "unread" : "archived" })}
											onDelete={() => {
												if (confirm(`Delete "${b.title || b.url}"?`)) deleteBookmark(b.id);
											}}
											onTagClick={(tag) => setActiveTag(activeTag === tag ? null : tag)}
										/>
									)
								))
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

interface BookmarkRowProps {
	bookmark: Bookmark;
	onEdit: () => void;
	onToggleStatus: () => void;
	onToggleFavorite: () => void;
	onArchive: () => void;
	onDelete: () => void;
	onTagClick: (tag: string) => void;
}

function BookmarkRow({ bookmark, onEdit, onToggleStatus, onToggleFavorite, onArchive, onDelete, onTagClick }: BookmarkRowProps) {
	const isRead = bookmark.status === "read";
	const isArchived = bookmark.status === "archived";
	const host = useMemo(() => {
		try {
			return new URL(bookmark.url).hostname.replace(/^www\./, "");
		} catch {
			return bookmark.url;
		}
	}, [bookmark.url]);

	const created = new Date(bookmark.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

	return (
		<div className={cn("group bg-[rgba(255,255,255,0.02)] border border-border-subtle rounded-card p-4 transition-colors hover:border-border-standard", isArchived && "opacity-50")}>
			<div className="flex items-start gap-3">
				<button
					onClick={onToggleStatus}
					title={isRead ? "Mark unread" : "Mark as read"}
					className={cn(
						"mt-1 w-4 h-4 rounded-[4px] border flex items-center justify-center flex-shrink-0 transition-colors",
						isRead
							? "bg-status-emerald border-status-emerald"
							: "border-border-standard bg-[rgba(255,255,255,0.02)] hover:border-text-tertiary"
					)}
				>
					{isRead && (
						<svg width="10" height="10" viewBox="0 0 10 10" fill="none">
							<path d="M2 5L4.5 7.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					)}
				</button>

				<div className="flex-1 min-w-0">
					<div className="flex items-start gap-2">
						<a
							href={bookmark.url}
							target="_blank"
							rel="noopener noreferrer"
							className={cn(
								"text-[14px] font-sans hover:text-brand-violet transition-colors truncate flex-1",
								isRead ? "text-text-tertiary" : "text-text-primary"
							)}
							style={{ fontVariationSettings: '"wght" 590' }}
						>
							{bookmark.title || host}
						</a>
						{bookmark.favorite && (
							<svg width="13" height="13" viewBox="0 0 13 13" fill="#f59e0b" className="flex-shrink-0 mt-0.5">
								<path d="M6.5 1l1.7 3.5 3.8.5-2.8 2.7.7 3.8L6.5 9.7 3.1 11.5l.7-3.8L1 5l3.8-.5L6.5 1z" />
							</svg>
						)}
					</div>
					<a
						href={bookmark.url}
						target="_blank"
						rel="noopener noreferrer"
						className="text-[11px] text-text-quaternary hover:text-text-tertiary transition-colors font-sans truncate block mt-0.5"
					>
						{host}
					</a>

					{bookmark.description && (
						<div className="text-[12px] text-text-secondary font-sans mt-2 line-clamp-2">
							{bookmark.description}
						</div>
					)}

					<div className="flex items-center gap-2 mt-2 flex-wrap">
						{bookmark.tags.map((tag) => (
							<button
								key={tag}
								onClick={() => onTagClick(tag)}
								className="text-[10px] px-1.5 py-0.5 rounded-micro bg-[rgba(94,106,210,0.12)] text-brand-violet hover:bg-[rgba(94,106,210,0.2)] transition-colors font-sans"
								style={{ fontVariationSettings: '"wght" 510' }}
							>
								#{tag}
							</button>
						))}
						<span className="text-[10px] text-text-quaternary font-sans ml-auto">
							{isRead && bookmark.read_at
								? `Read ${new Date(bookmark.read_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
								: `Added ${created}`}
						</span>
					</div>
				</div>

				<div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
					<IconButton onClick={onToggleFavorite} title={bookmark.favorite ? "Unfavorite" : "Favorite"}>
						<svg width="12" height="12" viewBox="0 0 13 13" fill={bookmark.favorite ? "#f59e0b" : "none"} stroke={bookmark.favorite ? "#f59e0b" : "currentColor"} strokeWidth="1.4">
							<path d="M6.5 1l1.7 3.5 3.8.5-2.8 2.7.7 3.8L6.5 9.7 3.1 11.5l.7-3.8L1 5l3.8-.5L6.5 1z" strokeLinejoin="round" />
						</svg>
					</IconButton>
					<IconButton onClick={onEdit} title="Edit">
						<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
							<path d="M8.5 1.5l2 2-7 7H1.5v-2l7-7z" />
						</svg>
					</IconButton>
					<IconButton onClick={onArchive} title={isArchived ? "Unarchive" : "Archive"}>
						<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
							<rect x="1.5" y="2" width="9" height="2.5" />
							<path d="M2 4.5v5.5h8V4.5M5 6.5h2" />
						</svg>
					</IconButton>
					<IconButton onClick={onDelete} title="Delete" hoverColor="#ef4444">
						<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
							<path d="M2.5 3.5h7M4 3.5v-1h4v1M3.5 3.5l.5 7h4l.5-7" />
						</svg>
					</IconButton>
				</div>
			</div>
		</div>
	);
}

function IconButton({ children, onClick, title, hoverColor }: { children: React.ReactNode; onClick: () => void; title: string; hoverColor?: string }) {
	return (
		<button
			onClick={onClick}
			title={title}
			className={cn(
				"w-7 h-7 rounded-comfort flex items-center justify-center transition-colors text-text-quaternary hover:bg-[rgba(255,255,255,0.06)]",
				hoverColor ? "" : "hover:text-text-primary"
			)}
			style={hoverColor ? ({ "--hc": hoverColor } as React.CSSProperties) : undefined}
			onMouseEnter={(e) => {
				if (hoverColor) e.currentTarget.style.color = hoverColor;
			}}
			onMouseLeave={(e) => {
				if (hoverColor) e.currentTarget.style.color = "";
			}}
		>
			{children}
		</button>
	);
}

interface BookmarkFormProps {
	bookmark?: Bookmark;
	onSave: (data: { url: string; title: string; description: string; tags: string[] }) => void;
	onCancel: () => void;
}

function BookmarkForm({ bookmark, onSave, onCancel }: BookmarkFormProps) {
	const [url, setUrl] = useState(bookmark?.url ?? "");
	const [title, setTitle] = useState(bookmark?.title ?? "");
	const [description, setDescription] = useState(bookmark?.description ?? "");
	const [tagInput, setTagInput] = useState("");
	const [tags, setTags] = useState<string[]>(bookmark?.tags ?? []);

	const addTag = (raw: string) => {
		const tag = raw.trim().replace(/^#/, "").toLowerCase();
		if (tag && !tags.includes(tag)) setTags([...tags, tag]);
		setTagInput("");
	};

	const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

	const valid = url.trim() && /^(https?:\/\/|\/\/)/.test(url.trim()) || (url.trim() && url.includes("."));

	const handleSave = () => {
		if (!url.trim()) return;
		let normalized = url.trim();
		if (!/^https?:\/\//.test(normalized)) normalized = `https://${normalized}`;
		onSave({ url: normalized, title: title.trim(), description: description.trim(), tags });
	};

	return (
		<div className="bg-background-level3 border border-border-standard rounded-card p-4">
			<div className="text-[11px] uppercase tracking-wider text-text-quaternary mb-2 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
				URL
			</div>
			<input
				value={url}
				onChange={(e) => setUrl(e.target.value)}
				placeholder="https://example.com/article"
				autoFocus={!bookmark}
				className="w-full bg-[rgba(255,255,255,0.02)] border border-border-subtle rounded-comfort px-3 py-2 text-[13px] text-text-primary placeholder:text-text-quaternary outline-none focus:border-brand-indigo transition-colors font-sans mb-3"
				style={{ fontVariationSettings: '"wght" 510' }}
			/>

			<div className="text-[11px] uppercase tracking-wider text-text-quaternary mb-2 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
				Title
			</div>
			<input
				value={title}
				onChange={(e) => setTitle(e.target.value)}
				placeholder="Optional title"
				className="w-full bg-[rgba(255,255,255,0.02)] border border-border-subtle rounded-comfort px-3 py-2 text-[13px] text-text-primary placeholder:text-text-quaternary outline-none focus:border-brand-indigo transition-colors font-sans mb-3"
				style={{ fontVariationSettings: '"wght" 510' }}
			/>

			<div className="text-[11px] uppercase tracking-wider text-text-quaternary mb-2 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
				Notes
			</div>
			<textarea
				value={description}
				onChange={(e) => setDescription(e.target.value)}
				placeholder="Why are you saving this?"
				rows={3}
				className="w-full bg-[rgba(255,255,255,0.02)] border border-border-subtle rounded-comfort px-3 py-2 text-[13px] text-text-primary placeholder:text-text-quaternary outline-none focus:border-brand-indigo transition-colors font-sans resize-none mb-3"
			/>

			<div className="text-[11px] uppercase tracking-wider text-text-quaternary mb-2 font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
				Tags
			</div>
			<div className="flex items-center flex-wrap gap-1.5 bg-[rgba(255,255,255,0.02)] border border-border-subtle rounded-comfort px-2 py-1.5 mb-4 focus-within:border-brand-indigo transition-colors">
				{tags.map((tag) => (
					<span
						key={tag}
						className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded-micro bg-[rgba(94,106,210,0.15)] text-brand-violet font-sans"
						style={{ fontVariationSettings: '"wght" 510' }}
					>
						#{tag}
						<button onClick={() => removeTag(tag)} className="text-text-quaternary hover:text-text-secondary leading-none">
							×
						</button>
					</span>
				))}
				<input
					value={tagInput}
					onChange={(e) => setTagInput(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter" || e.key === ",") {
							e.preventDefault();
							addTag(tagInput);
						} else if (e.key === "Backspace" && tagInput === "" && tags.length > 0) {
							setTags(tags.slice(0, -1));
						}
					}}
					onBlur={() => tagInput && addTag(tagInput)}
					placeholder={tags.length === 0 ? "Add tags (press Enter)" : ""}
					className="flex-1 min-w-[100px] bg-transparent text-[12px] text-text-primary placeholder:text-text-quaternary outline-none font-sans"
					style={{ fontVariationSettings: '"wght" 510' }}
				/>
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
					onClick={handleSave}
					disabled={!valid}
					className="px-3 py-1.5 text-[12px] text-white bg-brand-indigo hover:bg-brand-violet rounded-comfort transition-colors font-sans disabled:opacity-50 disabled:cursor-not-allowed"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					{bookmark ? "Save changes" : "Save bookmark"}
				</button>
			</div>
		</div>
	);
}

function EmptyState({ onCreate, label }: { onCreate: () => void; label: string }) {
	return (
		<div className="py-16 flex items-center justify-center">
			<div className="text-center max-w-sm">
				<div className="text-[40px] mb-3">🔖</div>
				<div className="text-[16px] text-text-primary font-sans mb-1" style={{ fontVariationSettings: '"wght" 590' }}>
					{label}
				</div>
				<div className="text-[13px] text-text-tertiary font-sans mb-5">
					Save URLs to read later, tag them by topic, and add notes about why they matter.
				</div>
				<button
					onClick={onCreate}
					className="px-4 py-2 text-[13px] text-white bg-brand-indigo hover:bg-brand-violet rounded-comfort transition-colors font-sans"
					style={{ fontVariationSettings: '"wght" 510' }}
				>
					+ Save your first link
				</button>
			</div>
		</div>
	);
}
