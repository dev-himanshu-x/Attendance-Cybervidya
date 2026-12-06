import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export default function Skeleton({
	className,
	...rest
}: HTMLAttributes<HTMLDivElement>) {
	return (
		<div
			className={cn(
				"animate-[pulse_1.5s_ease-in-out_infinite] rounded-(--clay-radius-sm) bg-(--clay-surface)",
				className,
			)}
			{...rest}
		/>
	);
}
