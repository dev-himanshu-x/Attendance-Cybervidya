import { useEffect, useRef, useState } from "react";
import BrandLogo from "../ui/BrandLogo";

// Must match the opacity transition duration in main.css (.loader).
const FADE_MS = 450;

interface LoaderProps {
	/** True once whatever we were waiting for has actually finished. */
	done: boolean;
	/** Called once, after the fade-out, so the parent can unmount this. */
	onFinished: () => void;
}

/**
 * Full-screen waiting screen shown while a session restores. Purely
 * indeterminate: no manufactured percentage, no minimum hold time — it
 * starts fading the instant `done` turns true and not a moment before.
 */
export default function Loader({ done, onFinished }: LoaderProps) {
	const [fadingOut, setFadingOut] = useState(false);
	const startedFadeRef = useRef(false);
	// Read through a ref so a parent re-render (a new `onFinished` closure)
	// never restarts or delays the fade-out timer below.
	const onFinishedRef = useRef(onFinished);

	useEffect(() => {
		onFinishedRef.current = onFinished;
	});

	useEffect(() => {
		if (!done || startedFadeRef.current) return;
		startedFadeRef.current = true;
		setFadingOut(true);
		const timer = window.setTimeout(() => onFinishedRef.current(), FADE_MS);
		return () => clearTimeout(timer);
	}, [done]);

	return (
		<div
			className="loader"
			data-done={fadingOut || undefined}
			role="status"
			aria-label="Loading"
		>
			<div className="loader__inner">
				<BrandLogo />
				<span className="loader__spinner" aria-hidden="true" />
			</div>
		</div>
	);
}
