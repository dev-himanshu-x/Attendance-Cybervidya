import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";

const THEME_STORAGE_KEY = "theme";

// A circle grows from the top-right corner until the new theme covers the page; easing settles slowly.
const WIPE_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const WIPE_MS = 500;

interface ThemeContextValue {
	theme: Theme;
	toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function getInitialTheme(): Theme {
	const stored = localStorage.getItem(THEME_STORAGE_KEY);
	if (stored === "light" || stored === "dark") return stored;
	return window.matchMedia("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
	const [theme, setTheme] = useState<Theme>(getInitialTheme);
	const switching = useRef(false);

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		localStorage.setItem(THEME_STORAGE_KEY, theme);
	}, [theme]);

	const toggleTheme = useCallback(() => {
		// Taps during a running transition are ignored: stacked view transitions
		// cancel each other and can leave the page stuck or crash.
		if (switching.current) return;
		const next: Theme =
			document.documentElement.dataset.theme === "dark" ? "light" : "dark";
		const swap = () => {
			document.documentElement.dataset.theme = next;
			flushSync(() => setTheme(next));
		};
		const reduceMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		if (reduceMotion || !document.startViewTransition) {
			swap();
			return;
		}
		switching.current = true;
		const wipe = document.startViewTransition(swap);
		wipe.finished
			.catch(() => {})
			.finally(() => {
				switching.current = false;
			});
		wipe.ready
			.then(() =>
				document.documentElement.animate(
					{
						"--wipe-r": [
							"0px",
							`${Math.hypot(window.innerWidth, window.innerHeight) + 2}px`,
						],
					},
					{
						duration: WIPE_MS,
						easing: WIPE_EASING,
						fill: "forwards",
						pseudoElement: "::view-transition-new(root)",
					},
				),
			)
			.catch(() => {});
	}, []);

	const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

	return (
		<ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
	);
}

export function useTheme(): ThemeContextValue {
	const ctx = useContext(ThemeContext);
	if (!ctx) {
		throw new Error("useTheme must be used within a ThemeProvider");
	}
	return ctx;
}
