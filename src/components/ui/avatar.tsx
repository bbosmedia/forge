import * as React from "react";
import { cn } from "@/lib/utils";

interface AvatarProps {
	src?: string;
	fallback: string;
	size?: "sm" | "md" | "lg";
	className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ src, fallback, size = "md", className }) => {
	const sizes = {
		sm: "w-6 h-6 text-label",
		md: "w-8 h-8 text-caption",
		lg: "w-10 h-10 text-body",
	};

	return (
		<div
			className={cn(
				"relative flex items-center justify-center rounded-circle",
				"bg-[rgba(255,255,255,0.05)] text-text-primary",
				"font-medium font-sans",
				sizes[size],
				className
			)}
		>
			{src ? (
				<img src={src} alt={fallback} className="w-full h-full rounded-circle object-cover" />
			) : (
				<span>{fallback}</span>
			)}
		</div>
	);
};

export { Avatar };
