import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: "ghost" | "subtle" | "primary" | "icon" | "pill";
	size?: "sm" | "md" | "lg";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	({ className, variant = "ghost", size = "md", ...props }, ref) => {
		return (
			<button
				className={cn(
					"inline-flex items-center justify-center font-sans font-medium transition-colors focus:outline-none focus:shadow-focus",
					"font-medium",
					variants[variant],
					sizes[size],
					className
				)}
				ref={ref}
				{...props}
			/>
		);
	}
);
Button.displayName = "Button";

const variants = {
	ghost:
		"bg-[rgba(255,255,255,0.02)] text-text-primary hover:bg-[rgba(255,255,255,0.05)] border border-border-primary rounded-comfort",
	subtle:
		"bg-[rgba(255,255,255,0.04)] text-text-secondary hover:bg-[rgba(255,255,255,0.08)] rounded-comfort",
	primary:
		"bg-brand-indigo text-white hover:bg-brand-violet rounded-comfort",
	icon:
		"bg-[rgba(255,255,255,0.03)] text-text-primary hover:bg-[rgba(255,255,255,0.08)] border border-border-subtle rounded-circle",
	pill:
		"bg-transparent text-text-secondary hover:bg-[rgba(255,255,255,0.05)] border border-border-primary rounded-pill px-[10px]",
};

const sizes = {
	sm: "h-7 text-label px-3",
	md: "h-9 text-body px-4",
	lg: "h-11 text-body-lg px-6",
};

export { Button };
