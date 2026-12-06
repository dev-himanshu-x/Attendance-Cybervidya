import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/utils";
import RippleButton from "./RippleButton";

const FOCUS =
	"focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[color-mix(in_srgb,var(--clay-accent)_55%,transparent)] [.auth-split_&]:focus-visible:outline-offset-3 [.auth-split_&]:focus-visible:outline-(--clay-accent)";

export const buttonVariants = cva(
	`inline-flex cursor-pointer items-center justify-center gap-1.5 font-(family-name:--font-sans) transition-[background-color,border-color,color] duration-200 ease-[ease] disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:transition-transform [&_svg]:duration-200 [&_svg]:ease-[ease] ${FOCUS}`,
	{
		variants: {
			variant: {
				default:
					"rounded-(--clay-radius-sm) border border-(--clay-raised-border) bg-(--clay-surface-alt) px-3.5 py-2 text-[0.8125rem] font-medium text-(--clay-text) hover:border-(--clay-inset-border) hover:bg-(--clay-surface)",
				primary:
					"w-full rounded-(--clay-radius-md) border border-(--clay-ink) bg-(--clay-ink) px-4 py-3 text-[0.9375rem] font-medium text-(--clay-ink-contrast) hover:border-transparent hover:bg-[color-mix(in_srgb,var(--clay-ink)_85%,transparent)] hover:[&_svg]:translate-x-[2px] [.auth-split_&]:flex [.auth-split_&]:rounded-xl [.auth-split_&]:text-sm [.auth-split_&]:leading-[1.45] [.auth-split_&]:transition-[background-color,opacity]",
				outline:
					"rounded-(--clay-radius-sm) border border-(--clay-raised-border) bg-transparent px-3.5 py-2 text-[0.8125rem] font-medium text-(--clay-text) hover:border-(--clay-inset-border) hover:bg-(--clay-tint)",
				accent:
					"rounded-(--clay-radius-sm) border border-transparent bg-(--clay-surface) px-4 py-2.5 text-[0.8125rem] font-medium text-(--clay-text) hover:border-transparent hover:bg-[color-mix(in_srgb,var(--clay-surface)_70%,var(--clay-inset-border))] hover:[&_svg]:translate-x-[2px]",
				tinted:
					"rounded-(--clay-radius-sm) border border-transparent bg-(--clay-tinted-bg) px-3.5 py-2 text-[0.8125rem] font-medium text-(--clay-tinted-text) hover:border-transparent hover:bg-(--clay-tinted-bg-hover)",
				plain:
					"rounded-(--clay-radius-sm) border-0 bg-transparent p-0 text-[0.8125rem] font-normal text-(--clay-muted) underline underline-offset-[3px] hover:bg-transparent hover:text-(--clay-text)",
			},
			active: {
				true: "border-(--clay-ink) bg-(--clay-ink) text-(--clay-ink-contrast) hover:border-(--clay-ink) hover:bg-(--clay-ink)",
				false: "",
			},
		},
		defaultVariants: { variant: "default", active: false },
	},
);

type ButtonVariant = NonNullable<
	VariantProps<typeof buttonVariants>["variant"]
>;

interface ButtonProps
	extends Omit<
		ButtonHTMLAttributes<HTMLButtonElement>,
		"onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
	> {
	variant?: Exclude<ButtonVariant, "default">;
	active?: boolean;
	icon?: ReactNode;
	hideTextOnMobile?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
	(
		{
			variant = "outline",
			active,
			icon,
			hideTextOnMobile,
			className,
			children,
			type = "button",
			...rest
		},
		ref,
	) => {
		return (
			<RippleButton
				ref={ref}
				type={type}
				className={cn(
					buttonVariants({ variant, active: Boolean(active) }),
					className,
				)}
				{...rest}
			>
				{icon}
				{children != null &&
					(hideTextOnMobile ? (
						<span className="max-[352px]:hidden">{children}</span>
					) : (
						children
					))}
			</RippleButton>
		);
	},
);

Button.displayName = "Button";

export default Button;
