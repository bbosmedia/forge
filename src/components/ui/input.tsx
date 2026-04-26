import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
	({ className, type, icon, ...props }, ref) => {
		return (
			<div className="relative">
				{icon && (
					<div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary">
						{icon}
					</div>
				)}
				<input
					type={type}
					className={cn(
						"w-full bg-[rgba(255,255,255,0.02)] text-text-primary",
						"placeholder:text-text-tertiary",
						"border border-border-standard rounded-comfort",
						"px-3 py-2.5 text-body",
						"focus:outline-none focus:border-brand-indigo focus:shadow-focus",
						"transition-colors",
						icon && "pl-10",
						className
					)}
					ref={ref}
					{...props}
				/>
			</div>
		);
	}
);
Input.displayName = "Input";

export { Input };
