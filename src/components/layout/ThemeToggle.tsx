import clsx from "clsx";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import { ICON_BUTTON_CLASS } from "../ui/iconButton";
import RippleButton from "../ui/RippleButton";

interface ThemeToggleProps {
	floating?: boolean;
}

export default function ThemeToggle({ floating = false }: ThemeToggleProps) {
	const { theme, toggleTheme } = useTheme();

	return (
		<RippleButton
			type="button"
			onClick={toggleTheme}
			className={clsx(
				ICON_BUTTON_CLASS,
				floating && "theme-toggle--floating fixed top-3 right-3 z-30",
			)}
			aria-label={
				theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
			}
		>
			{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
		</RippleButton>
	);
}
