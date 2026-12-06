import { cn } from "../../lib/utils";
import RippleButton from "../ui/RippleButton";

interface FooterProps {
	onShowTerms: () => void;
}

const LINK_CLASS =
	"cursor-pointer border-0 bg-transparent p-0 [font:inherit] text-(--clay-muted) no-underline transition-colors duration-200 ease-[ease] hover:text-(--clay-text)";

const GITHUB_URL = "https://github.com/dev-himanshu-x";
const SOURCE_CODE_URL =
	"https://github.com/dev-himanshu-x/Attendance-cybervidya";
const X_URL = "https://x.com/io_ohimanshu";
const LINKEDIN_URL = "https://www.linkedin.com/in/dev-himanshu-jaiswal";

function Footer({ onShowTerms }: FooterProps) {
	return (
		<footer
			className={cn(
				"w-full pt-10 pb-10",
				`[.app-shell:has(.auth-split)_>_&]:absolute [.app-shell:has(.auth-split)_>_&]:inset-x-0 [.app-shell:has(.auth-split)_>_&]:bottom-0 [.app-shell:has(.auth-split)_>_&]:z-2 [.app-shell:has(.auth-split)_>_&]:w-auto [.app-shell:has(.auth-split)_>_&]:pt-0 [.app-shell:has(.auth-split)_>_&]:pb-6`,
			)}
		>
			<div className="mx-auto w-full max-w-(--page-max) px-6 sm:px-8 lg:px-12">
				<div
					className={cn(
						"flex flex-col gap-3 border-t border-(--clay-divider) pt-6 text-sm text-(--clay-muted) sm:flex-row sm:items-center sm:justify-between",
						`[.app-shell:has(.auth-split)_>_footer_&]:flex-wrap [.app-shell:has(.auth-split)_>_footer_&]:justify-between [.app-shell:has(.auth-split)_>_footer_&]:gap-x-8 [.app-shell:has(.auth-split)_>_footer_&]:gap-y-2 [.app-shell:has(.auth-split)_>_footer_&]:border-t-transparent`,
					)}
				>
					<span>© {new Date().getFullYear()} Himanshu Jaiswal</span>
					<div className="flex flex-wrap items-center gap-x-5 gap-y-2">
						<a
							href={GITHUB_URL}
							target="_blank"
							rel="noopener noreferrer"
							className={LINK_CLASS}
						>
							GitHub
						</a>
						<a
							href={LINKEDIN_URL}
							target="_blank"
							rel="noopener noreferrer"
							className={LINK_CLASS}
						>
							LinkedIn
						</a>
						<a
							href={X_URL}
							target="_blank"
							rel="noopener noreferrer"
							className={LINK_CLASS}
						>
							X
						</a>
						<a
							href={SOURCE_CODE_URL}
							target="_blank"
							rel="noopener noreferrer"
							className={LINK_CLASS}
						>
							Source code
						</a>
						<RippleButton
							type="button"
							onClick={onShowTerms}
							className={LINK_CLASS}
						>
							Terms
						</RippleButton>
					</div>
				</div>
			</div>
		</footer>
	);
}

export default Footer;
