import { useEffect, useState } from "react";

export function useKeyboardShortcut(
	key: string,
	callback: () => void,
	modifiers: { ctrl?: boolean; shift?: boolean; alt?: boolean } = {}
) {
	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			const keyMatches = event.key.toLowerCase() === key.toLowerCase();
			const ctrlMatches = modifiers.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey;
			const shiftMatches = modifiers.shift ? event.shiftKey : !event.shiftKey;
			const altMatches = modifiers.alt ? event.altKey : !event.altKey;

			if (keyMatches && ctrlMatches && shiftMatches && altMatches) {
				event.preventDefault();
				callback();
			}
		};

		document.addEventListener("keydown", handleKeyDown);
		return () => document.removeEventListener("keydown", handleKeyDown);
	}, [key, callback, modifiers.ctrl, modifiers.shift, modifiers.alt]);
}

export function useCommandPalette(open: boolean, onOpenChange: (open: boolean) => void) {
	useKeyboardShortcut("k", () => onOpenChange(!open), { ctrl: true });
	
	useEffect(() => {
		const handleSlash = (event: KeyboardEvent) => {
			if (event.key === "/" && !open) {
				event.preventDefault();
				onOpenChange(true);
			}
		};

		document.addEventListener("keydown", handleSlash);
		return () => document.removeEventListener("keydown", handleSlash);
	}, [open, onOpenChange]);
}
