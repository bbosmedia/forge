import * as React from "react";
import { cn } from "@/lib/utils";

interface ScrollAreaProps {
	children: React.ReactNode;
	className?: string;
}

const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(
	({ className, children }, ref) => {
		return (
			<div
				ref={ref}
				className={cn("overflow-auto scrollbar-thin scrollbar-track-transparent", className)}
			>
				{children}
			</div>
		);
	}
);
ScrollArea.displayName = "ScrollArea";

export { ScrollArea };
