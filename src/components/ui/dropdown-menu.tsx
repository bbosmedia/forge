import { useState, useRef, useEffect, createContext, useContext } from "react";
import { cn } from "@/lib/utils";

interface DropdownMenuContextType {
	open: boolean;
	setOpen: (open: boolean) => void;
}

const DropdownMenuContext = createContext<DropdownMenuContextType>({
	open: false,
	setOpen: () => {},
});

function DropdownMenu({ children }: { children: React.ReactNode }) {
	const [open, setOpen] = useState(false);
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (ref.current && !ref.current.contains(event.target as Node)) {
				setOpen(false);
			}
		}
		if (open) {
			document.addEventListener("mousedown", handleClickOutside);
		}
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [open]);

	return (
		<DropdownMenuContext.Provider value={{ open, setOpen }}>
			<div ref={ref} className="relative inline-block">{children}</div>
		</DropdownMenuContext.Provider>
	);
}

function DropdownMenuTrigger({ children, className }: { children: React.ReactNode; className?: string }) {
	const { open, setOpen } = useContext(DropdownMenuContext);
	return (
		<button
			type="button"
			onClick={(e) => {
				e.stopPropagation();
				setOpen(!open);
			}}
			className={cn(
				"flex items-center gap-1.5 px-3 py-1.5 rounded-pill bg-[rgba(255,255,255,0.06)] border border-[#2a2a30] text-text-secondary text-[13px] font-medium hover:bg-[rgba(255,255,255,0.1)] transition-colors font-sans",
				className
			)}
		>
			{children}
		</button>
	);
}

function DropdownMenuContent({
	children,
	className,
}: {
	children: React.ReactNode;
	className?: string;
}) {
	const { open } = useContext(DropdownMenuContext);
	if (!open) return null;
	return (
		<div
			className={cn(
				"absolute z-50 min-w-[220px] bg-[#1c1c22] border border-[#2a2a32] rounded-[10px] shadow-elevated overflow-hidden",
				className
			)}
		>
			{children}
		</div>
	);
}

function DropdownMenuLabel({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex items-center justify-between px-3 py-2 text-[11px] text-text-quaternary font-medium border-b border-[rgba(255,255,255,0.05)]">
			{children}
		</div>
	);
}

function DropdownMenuItem({
	children,
	onClick,
	className,
}: {
	children: React.ReactNode;
	onClick?: () => void;
	className?: string;
}) {
	const { setOpen } = useContext(DropdownMenuContext);
	return (
		<button
			type="button"
			onClick={(e) => {
				e.stopPropagation();
				onClick?.();
				setOpen(false);
			}}
			className={cn(
				"w-full flex items-center justify-between px-3 py-2 text-[13px] text-text-secondary hover:bg-[rgba(255,255,255,0.05)] font-sans transition-colors",
				className
			)}
		>
			{children}
		</button>
	);
}

export {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuItem,
};
