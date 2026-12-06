import { type HTMLMotionProps, motion, useReducedMotion } from "motion/react";
import type { MouseEvent, ReactNode } from "react";
import {
	forwardRef,
	useCallback,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
} from "react";
import { cn } from "../../lib/utils";

interface Ripple {
	id: number;
	x: number;
	y: number;
	scale: number;
}

const RIPPLE_MS = 600;
const RIPPLE_SIZE = 20;

export interface RippleButtonProps extends HTMLMotionProps<"button"> {
	tapScale?: number;
}

const RippleButton = forwardRef<HTMLButtonElement, RippleButtonProps>(
	(
		{ tapScale = 0.97, onClick, disabled, children, className, ...rest },
		ref,
	) => {
		const buttonRef = useRef<HTMLButtonElement>(null);
		const nextId = useRef(0);
		const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
		const [ripples, setRipples] = useState<Ripple[]>([]);
		const reduce = useReducedMotion();

		useImperativeHandle(ref, () => buttonRef.current as HTMLButtonElement);

		useEffect(() => {
			const pending = timers.current;
			return () => {
				for (const timer of pending) clearTimeout(timer);
			};
		}, []);

		const handleClick = useCallback(
			(event: MouseEvent<HTMLButtonElement>) => {
				const button = buttonRef.current;
				if (button && !reduce && !disabled) {
					const rect = button.getBoundingClientRect();
					// Keyboard clicks have no pointer position: ripple from the centre.
					const fromKeyboard = event.detail === 0;
					const x = fromKeyboard ? rect.width / 2 : event.clientX - rect.left;
					const y = fromKeyboard ? rect.height / 2 : event.clientY - rect.top;
					const reach = Math.hypot(
						Math.max(x, rect.width - x),
						Math.max(y, rect.height - y),
					);
					const ripple = {
						id: nextId.current++,
						x,
						y,
						scale: (reach * 2) / RIPPLE_SIZE + 1,
					};
					setRipples((prev) => [...prev, ripple]);
					const timer = setTimeout(() => {
						timers.current.delete(timer);
						setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
					}, RIPPLE_MS);
					timers.current.add(timer);
				}
				onClick?.(event);
			},
			[disabled, onClick, reduce],
		);

		return (
			<motion.button
				ref={buttonRef}
				data-slot="ripple-button"
				className={cn("relative overflow-hidden", className)}
				disabled={disabled}
				onClick={handleClick}
				whileTap={reduce || disabled ? undefined : { scale: tapScale }}
				transition={{ type: "spring", stiffness: 500, damping: 30 }}
				{...rest}
			>
				{children as ReactNode}
				{ripples.map((ripple) => (
					<motion.span
						key={ripple.id}
						aria-hidden="true"
						className="pointer-events-none absolute size-5 rounded-full bg-current"
						initial={{ scale: 0, opacity: 0.35 }}
						animate={{ scale: ripple.scale, opacity: 0 }}
						transition={{ duration: RIPPLE_MS / 1000, ease: "easeOut" }}
						style={{
							top: ripple.y - RIPPLE_SIZE / 2,
							left: ripple.x - RIPPLE_SIZE / 2,
						}}
					/>
				))}
			</motion.button>
		);
	},
);

RippleButton.displayName = "RippleButton";

export default RippleButton;
