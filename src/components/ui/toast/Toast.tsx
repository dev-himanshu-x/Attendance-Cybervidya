import clsx from "clsx";
import { AlertTriangle, CheckCircle, Info, X } from "lucide-react";
import type { CSSProperties } from "react";
import RippleButton from "../RippleButton";
import type { ToastItem } from "./ToastProvider";

interface ToastProps {
	toast: ToastItem;
	onDismiss: (id: string) => void;
	style?: CSSProperties;
	/** True once this toast is further back than the stack shows when collapsed. */
	hidden?: boolean;
}

const ICONS = {
	error: AlertTriangle,
	success: CheckCircle,
	info: Info,
};

export default function Toast({ toast, onDismiss, style, hidden }: ToastProps) {
	const Icon = ICONS[toast.type];

	return (
		<div
			className={clsx(
				"toast-brutal",
				`toast-brutal--${toast.type}`,
				hidden && "toast-brutal--hidden",
			)}
			style={style}
			role="alert"
		>
			<Icon className="toast-brutal__icon" size={18} />
			<div className="toast-brutal__message">
				<p>{toast.message}</p>
				{toast.action && (
					<RippleButton
						type="button"
						className="btn-brutal btn-brutal--plain"
						onClick={(e) => {
							// Don't also trigger the container's tap-to-expand (see
							// ToastContainer) when a tap was really meant for this button.
							e.stopPropagation();
							toast.action?.onClick();
						}}
					>
						{toast.action.label}
					</RippleButton>
				)}
			</div>
			<RippleButton
				type="button"
				className="toast-brutal__close"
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
