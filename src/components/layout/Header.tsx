import clsx from "clsx";
import { LogOut, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../../lib/utils";
import {
	FORM_CONTROL_CLASS,
	FORM_FIELD_CLASS,
	FORM_FIELD_ICON_CLASS,
} from "../ui/formStyles";
import { ICON_BUTTON_CLASS } from "../ui/iconButton";
import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	navigationMenuTriggerStyle,
} from "../ui/navigation-menu";
import RippleButton from "../ui/RippleButton";
import ThemeToggle from "./ThemeToggle";

export type AppPage = "attendance" | "planner" | "exams";

const NAV_ITEMS: { page: AppPage; label: string }[] = [
	{ page: "attendance", label: "Attendance" },
	{ page: "planner", label: "Bunk Planner" },
	{ page: "exams", label: "Exams" },
];

interface HeaderProps {
	page: AppPage;
	onPageChange: (page: AppPage) => void;
	searchQuery: string;
	onSearchChange: (value: string) => void;
	onLogout: () => void;
}

export default function Header({
	page,
	onPageChange,
	searchQuery,
	onSearchChange,
	onLogout,
}: HeaderProps) {
	const [isScrolled, setIsScrolled] = useState(false);

	useEffect(() => {
		const onScroll = () => setIsScrolled(window.scrollY > 10);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	return (
		<header
			className={clsx(
				"sticky top-0 z-40 border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-400 ease-in-out",
				isScrolled &&
					"border-(--clay-divider) bg-[color-mix(in_srgb,var(--clay-surface-alt)_72%,transparent)] backdrop-blur-md",
			)}
		>
			<div className="mx-auto flex w-full max-w-(--page-max) px-6 sm:px-8 lg:px-12 min-h-16 flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2">
				<div className="flex min-w-0 items-center gap-6 sm:gap-12 max-[36rem]:w-full max-[36rem]:flex-col max-[36rem]:items-start max-[36rem]:gap-2">
					<div className="shrink-0 font-(family-name:--font-serif) text-2xl leading-none tracking-[-0.01em] text-(--clay-text)">
						Cyber<span className="italic text-(--clay-muted)">Vidya</span>
					</div>
					<NavigationMenu
						className="max-[36rem]:max-w-full max-[36rem]:overflow-x-auto max-[36rem]:[scrollbar-width:none] max-[36rem]:[&::-webkit-scrollbar]:hidden"
						aria-label="Pages"
					>
						<NavigationMenuList>
							{NAV_ITEMS.map((item) => (
								<NavigationMenuItem key={item.page}>
									<NavigationMenuLink
										active={page === item.page}
										aria-current={page === item.page ? "page" : undefined}
										className={navigationMenuTriggerStyle()}
										render={<button type="button" />}
										onClick={() => onPageChange(item.page)}
									>
										{item.label}
									</NavigationMenuLink>
								</NavigationMenuItem>
							))}
						</NavigationMenuList>
					</NavigationMenu>
				</div>

				<div className="flex min-w-0 items-center gap-1 max-[36rem]:w-full max-[36rem]:justify-end max-[36rem]:gap-2">
					{page === "attendance" && (
						<div
							className={cn(
								FORM_FIELD_CLASS,
								"w-36 sm:w-72 lg:w-96 max-[36rem]:w-auto max-[36rem]:min-w-0 max-[36rem]:flex-auto",
							)}
						>
							<span className={FORM_FIELD_ICON_CLASS}>
								<Search size={15} />
							</span>
							<input
								type="search"
								placeholder="Search"
								value={searchQuery}
								onChange={(e) => onSearchChange(e.target.value)}
								aria-label="Search courses"
								className={cn(
									FORM_CONTROL_CLASS,
									"h-9 py-0 pr-3 pl-9 text-[0.8125rem]",
								)}
							/>
						</div>
					)}
					<ThemeToggle />
					<RippleButton
						type="button"
						onClick={onLogout}
						className={ICON_BUTTON_CLASS}
						aria-label="Log out"
						title="Log out"
					>
						<LogOut size={16} />
					</RippleButton>
				</div>
			</div>
		</header>
	);
}
