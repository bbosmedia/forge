import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import type { Block, BlockType } from "@/lib/types";

interface BlockEditorProps {
	blocks: Block[];
	onChange: (blocks: Block[]) => void;
}

interface SlashMenuItem {
	type: BlockType;
	label: string;
	description: string;
}

const SLASH_ITEMS: SlashMenuItem[] = [
	{ type: "paragraph", label: "Text", description: "Plain paragraph" },
	{ type: "heading1", label: "Heading 1", description: "Large section heading" },
	{ type: "heading2", label: "Heading 2", description: "Medium section heading" },
	{ type: "heading3", label: "Heading 3", description: "Small section heading" },
	{ type: "bullet", label: "Bullet list", description: "Unordered list" },
	{ type: "numbered", label: "Numbered list", description: "Ordered list" },
	{ type: "todo", label: "To-do", description: "Task with checkbox" },
	{ type: "quote", label: "Quote", description: "Block quotation" },
	{ type: "code", label: "Code", description: "Monospace block" },
	{ type: "divider", label: "Divider", description: "Horizontal line" },
];

function newId() {
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const MD_SHORTCUTS: Array<[RegExp, BlockType]> = [
	[/^# $/, "heading1"],
	[/^## $/, "heading2"],
	[/^### $/, "heading3"],
	[/^- $/, "bullet"],
	[/^\* $/, "bullet"],
	[/^1\. $/, "numbered"],
	[/^\[\] $/, "todo"],
	[/^\[ \] $/, "todo"],
	[/^> $/, "quote"],
	[/^``` $/, "code"],
	[/^--- $/, "divider"],
];

interface BlockRowProps {
	block: Block;
	index: number;
	totalBlocks: number;
	numberInList: number;
	slashOpen: boolean;
	slashItems: SlashMenuItem[];
	slashSelection: number;
	onTextChange: (index: number, text: string) => void;
	onTransform: (index: number, type: BlockType) => void;
	onEnter: (index: number) => void;
	onBackspaceAtStart: (index: number) => void;
	onArrowUp: (index: number) => void;
	onArrowDown: (index: number) => void;
	onSlashSelect: (i: number) => void;
	onSlashClose: () => void;
	onToggleChecked: (index: number) => void;
	registerFocus: (id: string, focus: () => void) => void;
}

function BlockRow({
	block,
	index,
	totalBlocks,
	numberInList,
	slashOpen,
	slashItems,
	slashSelection,
	onTextChange,
	onTransform,
	onEnter,
	onBackspaceAtStart,
	onArrowUp,
	onArrowDown,
	onSlashSelect,
	onSlashClose,
	onToggleChecked,
	registerFocus,
}: BlockRowProps) {
	const ref = useRef<HTMLDivElement | null>(null);
	const lastTypeRef = useRef(block.type);

	// Set initial content once. Only resync if the type changed (external transform).
	useEffect(() => {
		if (!ref.current) return;
		if (lastTypeRef.current !== block.type || ref.current.innerText !== block.text) {
			if (lastTypeRef.current !== block.type) {
				ref.current.innerText = block.text;
				lastTypeRef.current = block.type;
			} else if (document.activeElement !== ref.current) {
				ref.current.innerText = block.text;
			}
		}
	}, [block.type, block.text]);

	useEffect(() => {
		registerFocus(block.id, () => {
			const el = ref.current;
			if (!el) return;
			el.focus();
			const range = document.createRange();
			range.selectNodeContents(el);
			range.collapse(false);
			const sel = window.getSelection();
			sel?.removeAllRanges();
			sel?.addRange(range);
		});
	}, [block.id, registerFocus]);

	const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
		const text = (e.currentTarget as HTMLDivElement).innerText;

		for (const [re, type] of MD_SHORTCUTS) {
			if (re.test(text)) {
				if (ref.current) ref.current.innerText = "";
				onTransform(index, type);
				return;
			}
		}
		onTextChange(index, text);
	};

	const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
		if (slashOpen && slashItems.length > 0) {
			if (e.key === "ArrowDown") {
				e.preventDefault();
				onSlashSelect(Math.min(slashSelection + 1, slashItems.length - 1));
				return;
			}
			if (e.key === "ArrowUp") {
				e.preventDefault();
				onSlashSelect(Math.max(slashSelection - 1, 0));
				return;
			}
			if (e.key === "Enter" || e.key === "Tab") {
				e.preventDefault();
				const item = slashItems[slashSelection];
				if (ref.current) ref.current.innerText = "";
				onTransform(index, item.type);
				return;
			}
			if (e.key === "Escape") {
				e.preventDefault();
				onSlashClose();
				return;
			}
		}

		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			onEnter(index);
			return;
		}

		const sel = window.getSelection();
		const atStart = sel && sel.anchorOffset === 0 && sel.focusOffset === 0;
		const text = ref.current?.innerText ?? "";

		if (e.key === "Backspace" && atStart && text === "") {
			e.preventDefault();
			onBackspaceAtStart(index);
			return;
		}

		if (e.key === "ArrowUp" && atStart) {
			e.preventDefault();
			onArrowUp(index);
			return;
		}

		if (e.key === "ArrowDown") {
			const range = sel?.getRangeAt(0);
			if (range && ref.current) {
				const lastNode = ref.current.lastChild;
				const atEnd = !lastNode || (range.endContainer === lastNode && range.endOffset === (lastNode.textContent?.length ?? 0)) || range.endContainer === ref.current;
				if (atEnd) {
					e.preventDefault();
					onArrowDown(index);
				}
			}
		}
	};

	const editable = (extraClass: string) => (
		<div
			ref={ref}
			contentEditable
			suppressContentEditableWarning
			onInput={handleInput}
			onKeyDown={handleKeyDown}
			data-placeholder={placeholderFor(block, index, totalBlocks)}
			className={cn(
				"outline-none break-words whitespace-pre-wrap empty:before:content-[attr(data-placeholder)] empty:before:text-text-quaternary",
				extraClass
			)}
		/>
	);

	let content: React.ReactNode;
	switch (block.type) {
		case "heading1":
			content = editable("text-[28px] leading-[1.2] text-text-primary tracking-[-0.5px] py-1");
			break;
		case "heading2":
			content = editable("text-[22px] leading-[1.25] text-text-primary tracking-[-0.35px] py-1");
			break;
		case "heading3":
			content = editable("text-[18px] leading-[1.3] text-text-primary tracking-[-0.24px] py-0.5");
			break;
		case "bullet":
			content = (
				<div className="flex items-start gap-2 py-0.5">
					<span className="text-text-tertiary mt-[7px] leading-none select-none">•</span>
					{editable("flex-1 text-[15px] leading-[1.6] text-text-secondary")}
				</div>
			);
			break;
		case "numbered":
			content = (
				<div className="flex items-start gap-2 py-0.5">
					<span className="text-text-tertiary text-[15px] leading-[1.6] min-w-[18px] select-none">{numberInList}.</span>
					{editable("flex-1 text-[15px] leading-[1.6] text-text-secondary")}
				</div>
			);
			break;
		case "todo":
			content = (
				<div className="flex items-start gap-2 py-0.5">
					<button
						onClick={() => onToggleChecked(index)}
						className={cn(
							"mt-[5px] w-4 h-4 rounded-[4px] border flex items-center justify-center flex-shrink-0 transition-colors",
							block.checked
								? "bg-brand-indigo border-brand-indigo"
								: "border-border-standard bg-[rgba(255,255,255,0.02)] hover:border-text-tertiary"
						)}
					>
						{block.checked && (
							<svg width="10" height="10" viewBox="0 0 10 10" fill="none">
								<path d="M2 5L4.5 7.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
							</svg>
						)}
					</button>
					{editable(cn("flex-1 text-[15px] leading-[1.6]", block.checked ? "text-text-tertiary line-through" : "text-text-secondary"))}
				</div>
			);
			break;
		case "quote":
			content = (
				<div className="border-l-2 border-border-standard pl-4 py-1">
					{editable("text-[15px] leading-[1.6] text-text-secondary italic")}
				</div>
			);
			break;
		case "code":
			content = (
				<div className="bg-[rgba(255,255,255,0.02)] border border-border-standard rounded-card px-4 py-3">
					{editable("font-mono text-[13px] leading-[1.5] text-text-primary")}
				</div>
			);
			break;
		case "divider":
			content = (
				<div className="py-3 select-none" contentEditable={false}>
					<div className="h-px bg-border-standard" />
				</div>
			);
			break;
		default:
			content = editable("text-[15px] leading-[1.6] text-text-secondary py-0.5");
	}

	return content;
}

export function BlockEditor({ blocks, onChange }: BlockEditorProps) {
	const blocksRef = useRef(blocks);
	blocksRef.current = blocks;

	const [slashState, setSlashState] = useState<{ blockId: string; query: string } | null>(null);
	const [slashSelection, setSlashSelection] = useState(0);
	const focusFns = useRef<Map<string, () => void>>(new Map());
	const pendingFocusId = useRef<string | null>(null);

	const registerFocus = useRef((id: string, fn: () => void) => {
		focusFns.current.set(id, fn);
	}).current;

	useEffect(() => {
		if (pendingFocusId.current) {
			const fn = focusFns.current.get(pendingFocusId.current);
			if (fn) {
				fn();
				pendingFocusId.current = null;
			}
		}
	}, [blocks]);

	const setBlocks = (next: Block[]) => onChange(next);

	const handleTextChange = (index: number, text: string) => {
		const block = blocksRef.current[index];
		if (text.startsWith("/")) {
			setSlashState({ blockId: block.id, query: text.slice(1).toLowerCase() });
			setSlashSelection(0);
		} else if (slashState?.blockId === block.id) {
			setSlashState(null);
		}
		const next = blocksRef.current.map((b, i) => (i === index ? { ...b, text } : b));
		setBlocks(next);
	};

	const handleTransform = (index: number, type: BlockType) => {
		const next = blocksRef.current.map((b, i) => (i === index ? { ...b, type, text: "" } : b));
		setBlocks(next);
		setSlashState(null);
		pendingFocusId.current = blocksRef.current[index].id;
	};

	const handleEnter = (index: number) => {
		const current = blocksRef.current[index];
		if (current.type === "divider") {
			insertAfter(index, "paragraph");
			return;
		}
		if (current.text === "" && (current.type === "bullet" || current.type === "numbered" || current.type === "todo" || current.type === "quote")) {
			const next = blocksRef.current.map((b, i) => (i === index ? { ...b, type: "paragraph" as BlockType } : b));
			setBlocks(next);
			pendingFocusId.current = current.id;
			return;
		}
		const continueType: BlockType =
			current.type === "heading1" || current.type === "heading2" || current.type === "heading3"
				? "paragraph"
				: current.type;
		insertAfter(index, continueType);
	};

	const insertAfter = (index: number, type: BlockType) => {
		const block: Block = { id: newId(), type, text: "" };
		const next = [...blocksRef.current.slice(0, index + 1), block, ...blocksRef.current.slice(index + 1)];
		setBlocks(next);
		pendingFocusId.current = block.id;
	};

	const handleBackspaceAtStart = (index: number) => {
		const current = blocksRef.current[index];
		if (current.type !== "paragraph") {
			const next = blocksRef.current.map((b, i) => (i === index ? { ...b, type: "paragraph" as BlockType } : b));
			setBlocks(next);
			pendingFocusId.current = current.id;
			return;
		}
		if (blocksRef.current.length > 1) {
			const target = blocksRef.current[index - 1];
			const next = blocksRef.current.filter((_, i) => i !== index);
			setBlocks(next);
			if (target) pendingFocusId.current = target.id;
		}
	};

	const handleArrowUp = (index: number) => {
		if (index > 0) pendingFocusId.current = blocksRef.current[index - 1].id;
	};

	const handleArrowDown = (index: number) => {
		if (index < blocksRef.current.length - 1) pendingFocusId.current = blocksRef.current[index + 1].id;
	};

	const handleToggleChecked = (index: number) => {
		const next = blocksRef.current.map((b, i) => (i === index ? { ...b, checked: !b.checked } : b));
		setBlocks(next);
	};

	const filteredSlashItems = slashState
		? SLASH_ITEMS.filter((i) => i.label.toLowerCase().includes(slashState.query) || i.type.includes(slashState.query))
		: [];

	const numberMap = computeNumberMap(blocks);

	return (
		<div className="flex flex-col gap-1">
			{blocks.map((block, index) => {
				const slashOpen = slashState?.blockId === block.id;
				return (
					<div key={block.id} className="relative group">
						<BlockRow
							block={block}
							index={index}
							totalBlocks={blocks.length}
							numberInList={numberMap[index]}
							slashOpen={slashOpen}
							slashItems={filteredSlashItems}
							slashSelection={slashSelection}
							onTextChange={handleTextChange}
							onTransform={handleTransform}
							onEnter={handleEnter}
							onBackspaceAtStart={handleBackspaceAtStart}
							onArrowUp={handleArrowUp}
							onArrowDown={handleArrowDown}
							onSlashSelect={setSlashSelection}
							onSlashClose={() => setSlashState(null)}
							onToggleChecked={handleToggleChecked}
							registerFocus={registerFocus}
						/>
						{slashOpen && filteredSlashItems.length > 0 && (
							<div className="absolute left-0 top-full mt-1 z-30 w-[280px] bg-background-level3 border border-border-standard rounded-card shadow-dialog overflow-hidden">
								<div className="px-3 py-2 text-[11px] text-text-quaternary border-b border-border-subtle font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
									Insert block
								</div>
								<div className="max-h-[280px] overflow-y-auto py-1">
									{filteredSlashItems.map((item, i) => (
										<button
											key={item.type}
											onMouseDown={(e) => {
												e.preventDefault();
												handleTransform(index, item.type);
											}}
											onMouseEnter={() => setSlashSelection(i)}
											className={cn(
												"w-full text-left px-3 py-2 transition-colors flex flex-col gap-0.5",
												i === slashSelection ? "bg-[rgba(255,255,255,0.05)]" : "hover:bg-[rgba(255,255,255,0.03)]"
											)}
										>
											<span className="text-[13px] text-text-primary font-sans" style={{ fontVariationSettings: '"wght" 510' }}>
												{item.label}
											</span>
											<span className="text-[11px] text-text-tertiary font-sans">{item.description}</span>
										</button>
									))}
								</div>
							</div>
						)}
					</div>
				);
			})}
		</div>
	);
}

function computeNumberMap(blocks: Block[]): number[] {
	const result: number[] = [];
	let counter = 0;
	for (let i = 0; i < blocks.length; i++) {
		if (blocks[i].type === "numbered") {
			counter++;
			result.push(counter);
		} else {
			counter = 0;
			result.push(0);
		}
	}
	return result;
}

function placeholderFor(block: Block, index: number, total: number): string {
	if (block.text) return "";
	switch (block.type) {
		case "heading1":
			return "Heading 1";
		case "heading2":
			return "Heading 2";
		case "heading3":
			return "Heading 3";
		case "bullet":
			return "List item";
		case "numbered":
			return "List item";
		case "todo":
			return "To-do";
		case "quote":
			return "Quote";
		case "code":
			return "Code";
		default:
			return index === 0 && total === 1 ? "Type '/' for commands…" : "";
	}
}
