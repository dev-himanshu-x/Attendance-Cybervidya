interface BrandLogoProps {
	className?: string;
}

export default function BrandLogo({ className }: BrandLogoProps) {
	return (
		<div className={`brand-logo ${className ?? ""}`}>
			Cyber<span className="brand-logo__accent">Vidya</span>
		</div>
	);
}
