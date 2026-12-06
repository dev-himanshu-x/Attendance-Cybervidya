import { AlertTriangle, CheckCircle, Info, X } from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "../../../lib/utils";
import Button from "../Button";
import RippleButton from "../RippleButton";
import type { ToastItem } from "./ToastProvider";

interface ToastProps {
	toast: ToastItem;
	onDismiss: (id: string) => void;
	style?: CSSProperties;
	/** True once this toast is further back than the stack shows when collapsed. */
	hidden?: boolean;
}

const TYPE_CLASSES = {
	error: "bg-[#fdecec] text-(--clay-danger)",
	success: "bg-[#e1f7ec] text-(--clay-present-text)",
	info: "bg-[#e9f2fe] text-[#1d4ed8]",
};

const ICONS = {
	error: AlertTriangle,
	success: CheckCircle,
	info: Info,
};

export default function Toast({ toast, onDismiss, style, hidden }: ToastProps) {
	const Icon = ICONS[toast.type];

	return (
		<div
			className={cn(
				"absolute inset-x-0 top-0 flex origin-top animate-[fadeIn_0.3s_ease-out_forwards] items-start gap-2 rounded-(--clay-radius-md) border border-(--clay-raised-border) bg-(--clay-surface-alt) px-4 py-3 text-[0.8rem] opacity-[calc(1_-_var(--i,0)_*_0.35)] [transform:translateY(calc(var(--i,0)_*_10px))_scale(calc(1_-_var(--i,0)_*_0.06))] [transition:transform_0.3s_cubic-bezier(0.16,1,0.3,1),opacity_0.3s_ease,box-shadow_0.3s_ease] motion-reduce:[transition:none] [:is([data-toasts]:hover,[data-toasts]:focus-within,[data-expanded])_&]:static [:is([data-toasts]:hover,[data-toasts]:focus-within,[data-expanded])_&]:mb-2 [:is([data-toasts]:hover,[data-toasts]:focus-within,[data-expanded])_&]:opacity-100 [:is([data-toasts]:hover,[data-toasts]:focus-within,[data-expanded])_&]:[transform:none]",
				TYPE_CLASSES[toast.type],
				hidden && "opacity-0",
			)}
			style={style}
			role="alert"
		>
			<Icon className="mt-px shrink-0" size={18} />
			<div className="flex-1 font-(family-name:--font-sans) font-medium">
				<p>{toast.message}</p>
				{toast.action && (
					<Button
						variant="plain"
						onClick={(e) => {
							// Don't also trigger the container's tap-to-expand (see
							// ToastContainer) when a tap was really meant for this button.
							e.stopPropagation();
							toast.action?.onClick();
						}}
					>
						{toast.action.label}
					</Button>
				)}
			</div>
			<RippleButton
				type="button"
				className="flex shrink-0 cursor-pointer border-0 bg-transparent p-0 text-inherit"
				onClick={(e) => {
					e.stopPropagation();
					onDismiss(toast.id);
				}}
				aria-label="Dismiss notification"
			>
				<X size={16} />
			</RippleButton>
		</div>
	);
}
