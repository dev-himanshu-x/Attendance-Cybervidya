import { useEffect, useRef, useState } from "react";
import BrandLogo from "../ui/BrandLogo";

// Must match the opacity transition duration on the wrapper below.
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
			className="fixed inset-0 z-[1000] grid place-items-center bg-(--body-bg) text-(--clay-text) transition-opacity duration-[450ms] ease-[ease] data-[done]:pointer-events-none data-[done]:opacity-0 motion-reduce:transition-none"
			data-done={fadingOut || undefined}
			role="status"
			aria-label="Loading"
		>
			<div className="flex flex-col items-center gap-6 px-6">
				<BrandLogo />
				<span
					className="size-6 animate-spin rounded-full border-2 border-(--clay-divider) border-t-(--clay-text) [animation-duration:0.7s] motion-reduce:animate-none"
					aria-hidden="true"
				/>
			</div>
		</div>
	);
}
