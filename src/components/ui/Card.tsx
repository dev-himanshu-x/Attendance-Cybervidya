import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
	fadeIn?: boolean;
}

export default function Card({ className, fadeIn = true, ...rest }: CardProps) {
	return (
		<div
			className={cn(
				"rounded-(--clay-radius-lg) border border-(--clay-raised-border) bg-(--clay-surface-alt) p-5 transition-[border-color] duration-300 ease-[ease] hover:border-(--clay-inset-border) sm:p-6 [&_h3]:text-[1.375rem]",
				fadeIn && "animate-[fadeIn_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards]",
				className,
			)}
			{...rest}
		/>
	);
}
