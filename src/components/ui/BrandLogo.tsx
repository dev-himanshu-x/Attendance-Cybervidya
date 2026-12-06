import { cn } from "../../lib/utils";

interface BrandLogoProps {
	className?: string;
}

export default function BrandLogo({ className }: BrandLogoProps) {
	return (
		<div
			className={cn(
				"font-(family-name:--font-serif) text-[2.5rem] leading-none tracking-[-0.03em] text-(--clay-text)",
				className,
			)}
		>
			Cyber
			<span className="tracking-[-0.02em] text-(--clay-muted) italic">
				Vidya
			</span>
		</div>
	);
}
