import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
	"inline-flex items-center gap-1 rounded-(--clay-radius-sm) border border-(--clay-raised-border) bg-(--clay-surface-alt) px-2 py-0.5 font-(family-name:--font-sans) text-xs font-medium whitespace-nowrap text-(--clay-text)",
	{
		variants: {
			variant: {
				present:
					"border-transparent bg-[color-mix(in_srgb,var(--status-good)_16%,var(--clay-surface-alt))] text-(--clay-present-text)",
				absent: "border-transparent bg-(--clay-danger) text-white",
				adjusted:
					"border-transparent bg-[color-mix(in_srgb,var(--status-warning)_22%,var(--clay-surface-alt))] text-(--clay-warning)",
				neutral: "border-transparent bg-(--clay-surface) text-(--clay-muted)",
				tinted:
					"border-transparent bg-(--clay-tinted-bg) text-(--clay-tinted-text)",
				highlight: "bg-transparent text-(--clay-muted)",
			},
			size: {
				sm: "px-1.5 py-[0.0625rem] text-[0.6875rem]",
				md: "",
			},
		},
		defaultVariants: { size: "md" },
	},
);

interface BadgeProps
	extends HTMLAttributes<HTMLSpanElement>,
		Required<Pick<VariantProps<typeof badgeVariants>, "variant">>,
		Pick<VariantProps<typeof badgeVariants>, "size"> {}

export default function Badge({
	variant,
	size = "md",
	className,
	...rest
}: BadgeProps) {
	return (
		<span
			className={cn(badgeVariants({ variant, size }), className)}
			{...rest}
		/>
	);
}
