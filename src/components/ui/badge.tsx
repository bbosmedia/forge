import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
	children: React.ReactNode;
	variant?: "default" | "success" | "neutral";
	className?: string;
}

const Badge: React.FC<BadgeProps> = ({ children, variant = "default", className }) => {
	const variants = {
		default: "bg-[rgba(255,255,255,0.05)] text-text-primary",
		success: "bg-status-emerald text-text-primary",
		neutral: "bg-transparent text-text-secondary border border-border-primary",
	};

	return (
		<span
			className={cn(
				"inline-flex items-center px-2 py-0.5 rounded-micro text-micro font-medium",
				"font-sans font-feature-settings 'cv01', 'ss03'",
				variants[variant],
				className
			)}
		>
			{children}
		</span>
	);
};

export { Badge };
