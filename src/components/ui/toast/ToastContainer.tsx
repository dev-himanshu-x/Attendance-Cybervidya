import { useState } from "react";
import { createPortal } from "react-dom";
import Toast from "./Toast";
import type { ToastItem } from "./ToastProvider";

interface ToastContainerProps {
	toasts: ToastItem[];
	onDismiss: (id: string) => void;
}

// Visible behind the frontmost toast before the stack is fully hidden.
const MAX_VISIBLE_BEHIND = 2;

export default function ToastContainer({
	toasts,
	onDismiss,
}: ToastContainerProps) {
	// Hover/focus-within expand the stack on a mouse or keyboard, but there is
	// no hover on touch — so the first tap on the stack (not on a toast's own
	// button) expands it instead of dismissing anything.
	const [expanded, setExpanded] = useState(false);

	if (toasts.length === 0) return null;

	// Newest last in `toasts`; render newest first so it sits on top of the
	// DOM stack, with `--i` counting back from the front (0 = frontmost).
	const stacked = [...toasts].reverse();

	// A tap anywhere on the stack expands it on touch, the same as
	// :hover/:focus-within already do for mouse and keyboard; every toast is
	// still a real, independently reachable alert with its own button, so
	// this is progressive enhancement, never the only way to reach one.
	return createPortal(
		// biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: progressive enhancement for touch; :focus-within in the container styles covers keyboard
		<div
			data-toasts
			className="fixed top-4 right-4 z-[1100] h-18 w-[min(360px,calc(100vw-2rem))] [&:is(:hover,:focus-within,[data-expanded])]:h-auto"
			data-expanded={expanded || undefined}
			onClick={() => {
				if (!expanded && stacked.length > 1) setExpanded(true);
			}}
		>
			{stacked.map((toast, i) => (
				<Toast
					key={toast.id}
					toast={toast}
					onDismiss={onDismiss}
					style={
						{
							"--i": i,
							zIndex: stacked.length - i,
						} as React.CSSProperties
					}
					hidden={i >= MAX_VISIBLE_BEHIND + 1}
				/>
			))}
		</div>,
		document.body,
	);
}
