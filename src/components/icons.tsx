import { cn } from "@/lib/utils";

interface IconProps {
	className?: string;
}

export function InboxIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M3.33333 5.83333L4.86111 3.88889C5.22222 3.41667 5.77778 3.125 6.375 3.125H13.625C14.2222 3.125 14.7778 3.41667 15.1389 3.88889L16.6667 5.83333M3.33333 5.83333V14.5833C3.33333 15.9667 4.45833 17.0833 5.83333 17.0833H14.1667C15.5417 17.0833 16.6667 15.9667 16.6667 14.5833V5.83333M3.33333 5.83333H16.6667M7.5 11.25C7.5 11.25 8.75 13.3333 10 13.3333C11.25 13.3333 12.5 11.25 12.5 11.25"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function TodayIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<circle cx="10" cy="10" r="6.66667" stroke="currentColor" strokeWidth="1.5" />
			<path
				d="M10 6.66667V10L12.5 12.5"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function UpcomingIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<rect x="3.33333" y="4.16667" width="13.3333" height="13.3333" rx="2" stroke="currentColor" strokeWidth="1.5" />
			<path
				d="M6.66667 1.66667V5M13.3333 1.66667V5M3.33333 8.33333H16.6667"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function CompletedIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<circle cx="10" cy="10" r="6.66667" stroke="currentColor" strokeWidth="1.5" />
			<path
				d="M7.5 10L9.16667 12.5L12.5 7.5"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function PlusIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M10 4.16667V15.8333M4.16667 10H15.8333"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function SearchIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<circle cx="9.16667" cy="9.16667" r="5.83333" stroke="currentColor" strokeWidth="1.5" />
			<path
				d="M13.3333 13.3333L15.8333 15.8333"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function BellIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-5 h-5", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M10 2.5C7.5 2.5 5.41667 4.33333 5.41667 6.66667V9.16667C5.41667 9.72222 5.22222 10.25 4.88889 10.6667L3.75 12.0833C3.33333 12.5833 3.66667 13.3333 4.33333 13.3333H15.6667C16.3333 13.3333 16.6667 12.5833 16.25 12.0833L15.1111 10.6667C14.7778 10.25 14.5833 9.72222 14.5833 9.16667V6.66667C14.5833 4.33333 12.5 2.5 10 2.5ZM7.5 15.8333C7.5 15.8333 8.33333 17.5 10 17.5C11.6667 17.5 12.5 15.8333 12.5 15.8333"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function SettingsIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-5 h-5", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M10 12.5C11.3807 12.5 12.5 11.3807 12.5 10C12.5 8.61929 11.3807 7.5 10 7.5C8.61929 7.5 7.5 8.61929 7.5 10C7.5 11.3807 8.61929 12.5 10 12.5Z"
				stroke="currentColor"
				strokeWidth="1.5"
			/>
			<path
				d="M17.5 10C17.5 10.3056 17.4722 10.6111 17.4167 10.9028L19.1667 12.0833L17.0833 15.4167L15.0833 14.5833C14.5278 14.9722 13.9306 15.3056 13.2917 15.5694L12.9167 17.9167H8.75L8.375 15.5694C7.73611 15.3056 7.13889 14.9722 6.58333 14.5833L4.58333 15.4167L2.5 12.0833L4.25 10.9028C4.19444 10.6111 4.16667 10.3056 4.16667 10C4.16667 9.69444 4.19444 9.38889 4.25 9.09722L2.5 7.91667L4.58333 4.58333L6.58333 5.41667C7.13889 5.02778 7.73611 4.69444 8.375 4.43056L8.75 2.08333H12.9167L13.2917 4.43056C13.9306 4.69444 14.5278 5.02778 15.0833 5.41667L17.0833 4.58333L19.1667 7.91667L17.4167 9.09722C17.4722 9.38889 17.5 9.69444 17.5 10Z"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function CheckIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M4.16667 10L7.5 14.1667L15.8333 5.83333"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function TrashIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M5 5.83333L5.83333 15.8333H14.1667L15 5.83333M7.5 5.83333V4.16667C7.5 3.70833 7.875 3.33333 8.33333 3.33333H11.6667C12.125 3.33333 12.5 3.70833 12.5 4.16667V5.83333M3.33333 5.83333H16.6667"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function EditIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M12.5 3.33333L16.6667 7.5L8.33333 15.8333H4.16667V11.6667L12.5 3.33333Z"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function CloseIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M5 5L15 15M15 5L5 15"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function CalendarIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<rect x="2.5" y="3.33333" width="15" height="15" rx="2" stroke="currentColor" strokeWidth="1.5" />
			<path
				d="M6.66667 1.66667V5M13.3333 1.66667V5M2.5 8.33333H17.5"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function FlagIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-4 h-4", className)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M5 2.5V17.5M5 3.33333H12.5C13.3333 3.33333 14.1667 4.16667 14.1667 5V8.33333C14.1667 9.16667 13.3333 10 12.5 10H5"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function CircleIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-3.5 h-3.5", className)}
			viewBox="0 0 16 16"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<circle
				cx="8"
				cy="8"
				r="7.25"
				stroke="currentColor"
				strokeWidth="1.5"
			/>
		</svg>
	);
}

export function UserIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-3.5 h-3.5", className)}
			viewBox="0 0 16 16"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.5" />
			<path
				d="M3.5 13C3.5 10.5147 5.51472 8.5 8 8.5C10.4853 8.5 12.5 10.5147 12.5 13"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export function TagIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-3.5 h-3.5", className)}
			viewBox="0 0 16 16"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M10.6667 3.33333H5.16667C4.61438 3.33333 4.08466 3.55282 3.69404 3.94344L3.36071 4.27678C3.13477 4.50272 3.01769 4.80665 3.03369 5.12049L3.33333 11L9.21284 11.3003C9.52668 11.3163 9.83061 11.1992 10.0566 10.9733L10.3899 10.64C10.7805 10.2493 11 9.71962 11 9.16733V3.66667C11 3.48257 10.8508 3.33333 10.6667 3.33333Z"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinejoin="round"
			/>
			<circle cx="6.33333" cy="6.33333" r="1" fill="currentColor" />
		</svg>
	);
}

export function PaperclipIcon({ className }: IconProps) {
	return (
		<svg
			className={cn("w-3.5 h-3.5", className)}
			viewBox="0 0 16 16"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M10.3333 5.66667V10.3333C10.3333 11.8061 9.13946 13 7.66667 13C6.1939 13 5 11.8061 5 10.3333V4.33333C5 2.1242 6.79086 0.333333 9 0.333333C11.2091 0.333333 13 2.1242 13 4.33333V10.3333C13 14.0152 10.0152 17 6.33333 17C2.65144 17 -0.333333 14.0152 -0.333333 10.3333V4.33333"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				transform="translate(-2 -2)"
			/>
		</svg>
	);
}
