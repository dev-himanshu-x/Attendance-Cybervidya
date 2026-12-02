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
			className={cn("ui-slider", className)}
			value={value}
			defaultValue={defaultValue}
			min={min}
			max={max}
			{...props}
		>
			<SliderPrimitive.Track className="ui-slider__track">
				<SliderPrimitive.Range className="ui-slider__range" />
			</SliderPrimitive.Track>
			{Array.from({ length: count }, (_, index) => (
				<SliderPrimitive.Thumb
					// biome-ignore lint/suspicious/noArrayIndexKey: fixed number of thumbs
					key={index}
					className="ui-slider__thumb"
					aria-label={label}
				/>
			))}
		</SliderPrimitive.Root>
	);
}
