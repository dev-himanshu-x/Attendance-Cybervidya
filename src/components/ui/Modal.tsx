import type { ReactNode } from "react";
import { useEffect } from "react";
import { cn } from "../../lib/utils";
import RippleButton from "./RippleButton";

interface ModalProps {
	onClose: () => void;
	children: ReactNode;
	variant?: "brutal" | "soft";
	className?: string;
}

export default function Modal({
	onClose,
	children,
	variant = "brutal",
	className,
}: ModalProps) {
	useEffect(() => {
		function onKey(e: KeyboardEvent) {
			if (e.key === "Escape") onClose();
		}
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [onClose]);

	useEffect(() => {
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = "auto";
		};
	}, []);

	return (
		<div className="fixed inset-0 z-[1050] flex items-center justify-center p-4">
			<RippleButton
				type="button"
				className="absolute inset-0 size-full cursor-default border-0 bg-[color-mix(in_srgb,var(--clay-text)_18%,transparent)] p-0 backdrop-blur-[4px]"
				onClick={onClose}
				aria-label="Close modal"
				tabIndex={-1}
			/>
			<div
				data-lenis-prevent
				className={cn(
					"relative flex max-h-[85vh] w-full max-w-3xl flex-col rounded-(--clay-radius-lg) border border-(--clay-raised-border) bg-(--clay-surface-alt) p-5 sm:p-6",
					variant === "soft" && "max-h-none",
					className,
				)}
			>
				{children}
			</div>
		</div>
	);
}
