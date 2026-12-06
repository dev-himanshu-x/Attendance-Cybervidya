import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/utils";

interface RevealProps {
	children: ReactNode;
	className?: string;
	delay?: number;
}

export default function Reveal({
	children,
	className,
	delay = 0,
}: RevealProps) {
	const ref = useRef<HTMLDivElement>(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const node = ref.current;
		if (!node || typeof IntersectionObserver === "undefined") {
			setVisible(true);
			return;
		}
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setVisible(true);
					observer.disconnect();
				}
			},
			{ rootMargin: "0px 0px -40px 0px" },
		);
		observer.observe(node);
		return () => observer.disconnect();
	}, []);

	return (
		<div
			ref={ref}
			className={cn(
				"[transition:opacity_0.5s_ease,transform_0.5s_cubic-bezier(0.16,1,0.3,1)] motion-reduce:opacity-100 motion-reduce:[transform:none] motion-reduce:[transition:none]",
				visible
					? "opacity-100 [transform:none]"
					: "opacity-0 [transform:translateY(14px)]",
				className,
			)}
			style={delay ? { transitionDelay: `${delay}ms` } : undefined}
		>
			{children}
		</div>
	);
}
