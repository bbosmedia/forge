import * as React from "react";
import { cn } from "@/lib/utils";

interface SeparatorProps {
	orientation?: "horizontal" | "vertical";
	className?: string;
}

const Separator: React.FC<SeparatorProps> = ({ orientation = "horizontal", className }) => {
	return (
		<div
			className={cn(
				"bg-border-subtle",
				orientation === "horizontal" ? "h-px w-full" : "w-px h-full",
				className
			)}
		/>
	);
};

export { Separator };
