import { Check, ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import { cn } from "../../lib/utils";
import { FORM_CONTROL_BASE_CLASS } from "./formStyles";

export interface SelectOption {
	value: string;
	label: string;
}

interface SelectProps {
	value: string;
	options: SelectOption[];
	onValueChange: (value: string) => void;
	"aria-label": string;
	placeholder?: string;
	className?: string;
}

export default function Select({
	value,
	options,
	onValueChange,
	"aria-label": ariaLabel,
	placeholder,
	className,
}: SelectProps) {
	return (
		<SelectPrimitive.Root value={value} onValueChange={onValueChange}>
			<SelectPrimitive.Trigger
				aria-label={ariaLabel}
				className={cn(
					FORM_CONTROL_BASE_CLASS,
					"flex cursor-pointer items-center justify-between gap-3 text-left data-[state=open]:border-(--clay-text) data-[state=open]:shadow-[0_0_0_3px_color-mix(in_srgb,var(--clay-text)_10%,transparent)] focus-visible:border-(--clay-text) focus-visible:shadow-[0_0_0_3px_color-mix(in_srgb,var(--clay-text)_10%,transparent)] [&>span:first-child]:min-w-0 [&>span:first-child]:truncate",
					className,
				)}
			>
				<SelectPrimitive.Value placeholder={placeholder} />
				<SelectPrimitive.Icon className="flex shrink-0 text-(--clay-muted)">
					<ChevronsUpDown size={15} />
				</SelectPrimitive.Icon>
			</SelectPrimitive.Trigger>
			<SelectPrimitive.Portal>
				<SelectPrimitive.Content
					position="popper"
					sideOffset={6}
					className="z-[60] max-h-[min(20rem,var(--radix-select-content-available-height))] w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin) animate-in overflow-hidden rounded-(--clay-radius-md) border border-(--clay-raised-border) bg-[color-mix(in_srgb,var(--clay-surface-alt)_92%,transparent)] p-1 text-(--clay-text) shadow-[0_12px_32px_rgba(0,0,0,0.25)] backdrop-blur-[16px] backdrop-saturate-[1.4] duration-[160ms] fade-in-0 zoom-in-95 motion-reduce:animate-none"
				>
					<SelectPrimitive.ScrollUpButton className="flex cursor-default items-center justify-center bg-(--clay-surface-alt) py-1 text-(--clay-muted)">
						<ChevronUp size={14} />
					</SelectPrimitive.ScrollUpButton>
					<SelectPrimitive.Viewport>
						{options.map((option) => (
							<SelectPrimitive.Item
								key={option.value}
								value={option.value}
								className="flex cursor-pointer items-center justify-between gap-3 rounded-(--clay-radius-sm) px-3 py-2 text-[0.9375rem] outline-none select-none data-[highlighted]:bg-(--clay-hover-tint) data-[state=checked]:font-semibold"
							>
								<SelectPrimitive.ItemText>
									{option.label}
								</SelectPrimitive.ItemText>
								<SelectPrimitive.ItemIndicator className="flex text-(--clay-muted)">
									<Check size={14} />
								</SelectPrimitive.ItemIndicator>
							</SelectPrimitive.Item>
						))}
					</SelectPrimitive.Viewport>
					<SelectPrimitive.ScrollDownButton className="flex cursor-default items-center justify-center bg-(--clay-surface-alt) py-1 text-(--clay-muted)">
						<ChevronDown size={14} />
					</SelectPrimitive.ScrollDownButton>
				</SelectPrimitive.Content>
			</SelectPrimitive.Portal>
		</SelectPrimitive.Root>
	);
}
