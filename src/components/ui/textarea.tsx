import * as React from "react";
import { cn } from "@/lib/utils";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
	({ className, ...props }, ref) => {
		return (
			<textarea
				className={cn(
					"w-full bg-[rgba(255,255,255,0.02)] text-text-primary",
					"placeholder:text-text-tertiary",
					"border border-border-standard rounded-comfort",
					"px-3.5 py-3 text-body resize-none",
					"focus:outline-none focus:border-brand-indigo focus:shadow-focus",
					"transition-colors",
					"min-h-[100px]",
					className
				)}
				ref={ref}
				{...props}
			/>
		);
	}
);
Textarea.displayName = "Textarea";

export { Textarea };
