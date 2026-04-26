import * as React from "react";
import { cn } from "@/lib/utils";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
	options: { value: string; label: string }[];
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
	({ className, options, ...props }, ref) => {
		return (
			<select
				className={cn(
					"w-full bg-[rgba(255,255,255,0.02)] text-text-primary",
					"border border-border-standard rounded-comfort",
					"px-3 py-2.5 text-body",
					"focus:outline-none focus:border-brand-indigo focus:shadow-focus",
					"transition-colors cursor-pointer",
					"appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIiIGhlaWdodD0iOCIgdmlld0JveD0iMCAwIDEyIDgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEgMUw2IDZMMTEgMSIgc3Ryb2tlPSIjOGE4Zjk4IiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+')] bg-no-repeat bg-right-[12px] bg-center pr-10",
					className
				)}
				ref={ref}
				{...props}
			>
				{options.map((option) => (
					<option key={option.value} value={option.value} className="bg-background-level3">
						{option.label}
					</option>
				))}
			</select>
		);
	}
);
Select.displayName = "Select";

export { Select };
