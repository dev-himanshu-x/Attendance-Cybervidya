import { Slider as SliderPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../../lib/utils";

interface SliderProps extends ComponentProps<typeof SliderPrimitive.Root> {
	/** Accessible name for each thumb. */
	label: string;
}

export default function Slider({
	className,
	value,
	defaultValue,
	min = 0,
	max = 100,
	label,
	...props
}: SliderProps) {
	const count = (value ?? defaultValue ?? [min]).length;

	return (
		<SliderPrimitive.Root
			className={cn(
				"relative flex h-6 w-full touch-none items-center select-none",
				className,
			)}
			value={value}
			defaultValue={defaultValue}
			min={min}
			max={max}
			{...props}
		>
			<SliderPrimitive.Track className="relative h-1 grow overflow-hidden rounded-(--clay-radius-pill) bg-(--clay-divider)">
				<SliderPrimitive.Range className="absolute h-full bg-(--clay-ink)" />
			</SliderPrimitive.Track>
			{Array.from({ length: count }, (_, index) => (
				<SliderPrimitive.Thumb
					// biome-ignore lint/suspicious/noArrayIndexKey: fixed number of thumbs
					key={index}
					className="block size-3.5 shrink-0 cursor-grab rounded-full border border-(--clay-inset-border) bg-(--clay-surface-alt) shadow-[0_1px_2px_rgba(0,0,0,0.12)] [transition:transform_0.15s_ease,box-shadow_0.2s_ease] hover:shadow-[0_1px_2px_rgba(0,0,0,0.12),0_0_0_4px_color-mix(in_srgb,var(--clay-accent)_30%,transparent)] focus-visible:shadow-[0_1px_2px_rgba(0,0,0,0.12),0_0_0_4px_color-mix(in_srgb,var(--clay-accent)_45%,transparent)] focus-visible:outline-none active:cursor-grabbing active:shadow-[0_1px_2px_rgba(0,0,0,0.12),0_0_0_4px_color-mix(in_srgb,var(--clay-accent)_45%,transparent)] active:[transform:scale(1.1)] motion-reduce:[transition:none]"
					aria-label={label}
				/>
			))}
		</SliderPrimitive.Root>
	);
}
