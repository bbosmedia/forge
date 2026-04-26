import * as React from "react";
import { cn } from "@/lib/utils";

interface DialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	children: React.ReactNode;
}

const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children }) => {
	React.useEffect(() => {
		const handleEsc = (e: KeyboardEvent) => {
			if (e.key === "Escape") onOpenChange(false);
		};
		if (open) {
			document.addEventListener("keydown", handleEsc);
			document.body.style.overflow = "hidden";
		}
		return () => {
			document.removeEventListener("keydown", handleEsc);
			document.body.style.overflow = "";
		};
	}, [open, onOpenChange]);

	if (!open) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center">
			<div
				className="absolute inset-0 bg-overlay-primary"
				onClick={() => onOpenChange(false)}
			/>
			<div className="relative z-50 w-full max-w-lg mx-4 animate-in fade-in zoom-in duration-200">
				{children}
			</div>
		</div>
	);
};

interface DialogContentProps {
	children: React.ReactNode;
	className?: string;
}

const DialogContent: React.FC<DialogContentProps> = ({ children, className }) => {
	return (
		<div
			className={cn(
				"bg-background-level3 border border-border-standard rounded-panel shadow-dialog p-6",
				className
			)}
		>
			{children}
		</div>
	);
};

interface DialogHeaderProps {
	children: React.ReactNode;
	className?: string;
}

const DialogHeader: React.FC<DialogHeaderProps> = ({ children, className }) => {
	return (
		<div className={cn("mb-4", className)}>
			{children}
		</div>
	);
};

interface DialogTitleProps {
	children: React.ReactNode;
	className?: string;
}

const DialogTitle: React.FC<DialogTitleProps> = ({ children, className }) => {
	return (
		<h2
			className={cn(
				"text-h3 font-semibold text-text-primary font-sans",
				"font-feature-settings 'cv01', 'ss03'",
				className
			)}
		>
			{children}
		</h2>
	);
};

interface DialogDescriptionProps {
	children: React.ReactNode;
	className?: string;
}

const DialogDescription: React.FC<DialogDescriptionProps> = ({ children, className }) => {
	return (
		<p className={cn("text-body text-text-secondary mt-1", className)}>
			{children}
		</p>
	);
};

interface DialogFooterProps {
	children: React.ReactNode;
	className?: string;
}

const DialogFooter: React.FC<DialogFooterProps> = ({ children, className }) => {
	return (
		<div className={cn("flex items-center justify-end gap-2 mt-6", className)}>
			{children}
		</div>
	);
};

export {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
	DialogFooter,
};
