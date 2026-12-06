const focusRing =
	"focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color-mix(in_srgb,var(--clay-accent)_55%,transparent)]";

const btnCore = `inline-flex items-center justify-center gap-1.5 text-[0.8125rem] cursor-pointer font-[family-name:var(--font-sans)] ${focusRing} disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:transition-transform [&_svg]:duration-200`;

const outlineCore = `${btnCore} px-3.5 py-2 font-medium rounded-[var(--clay-radius-sm)] border border-[var(--clay-raised-border)] bg-transparent text-[var(--clay-text)] duration-200 hover:bg-[var(--clay-tint)] hover:border-[var(--clay-inset-border)]`;

export const btnOutline = `${outlineCore} transition-[background-color,border-color,color]`;

export const btnPlain = `${btnCore} p-0 font-normal border-0 bg-transparent text-[var(--clay-muted)] underline underline-offset-[3px] transition-[background-color,border-color,color] duration-200 hover:bg-transparent hover:text-[var(--clay-text)]`;

export const btnAccent = `${btnCore} px-4 py-2.5 font-medium rounded-[var(--clay-radius-sm)] border border-transparent bg-[var(--clay-surface)] text-[var(--clay-text)] transition-[background-color,border-color,color] duration-200 hover:bg-[color-mix(in_srgb,var(--clay-surface)_70%,var(--clay-inset-border))] hover:border-transparent hover:[&_svg]:translate-x-0.5`;

export const btnAccentDanger = `${btnCore} px-4 py-2.5 font-medium rounded-[var(--clay-radius-sm)] border border-transparent bg-[var(--clay-surface-alt)] text-[var(--clay-text)] transition-[background-color,border-color,color] duration-200 hover:bg-[color-mix(in_srgb,var(--status-critical)_10%,var(--clay-surface-alt))] hover:border-transparent hover:[&_svg]:translate-x-0.5`;

export const navBtn = `${outlineCore} relative z-[1] transition-[transform,color,border-color,background] hover:text-[var(--clay-text)]`;

export const todayLink =
	"cursor-pointer border-0 bg-transparent p-0 text-xs font-medium text-[var(--clay-muted)] underline underline-offset-2 hover:text-[var(--clay-text)]";

export const fadeIn =
	"animate-[fadeIn_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards]";
export const fadeInOpacity = "animate-[fadeInOpacity_0.4s_ease-out_forwards]";

export const section = "border-t border-[var(--clay-divider)] pt-8 pb-8";
export const sectionFlush = "border-t border-[var(--clay-divider)] pt-8 pb-0";

export const sectionTitle = "m-0 mb-5 text-2xl text-[var(--clay-text)]";

export const cardPanel =
	"rounded-[var(--clay-radius-lg)] border border-[var(--clay-raised-border)] bg-[var(--clay-surface-alt)] p-5 transition-[border-color] duration-300 hover:border-[var(--clay-inset-border)] sm:p-6 [&_h3]:text-[1.375rem]";

export const scrollHint =
	"inline-block md:hidden text-sm text-[var(--clay-muted)] bg-[var(--clay-surface)] px-2 py-1 rounded-full";

export const tableScroll =
	"overflow-x-auto [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-[#f1f5f9] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#cbd5e1] [&::-webkit-scrollbar-thumb]:transition-colors [&::-webkit-scrollbar-thumb:hover]:bg-[#94a3b8]";

export const tableScrollHidden =
	"overflow-x-auto [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";

export function meter(small: boolean) {
	return [
		"relative flex shrink-0 items-center justify-center rounded-full",
		"bg-[conic-gradient(var(--ring-color)_calc(var(--ring-value)_*_1%),var(--ring-track-color,var(--clay-raised-border))_0)]",
		"transition-[--ring-value,background-color] duration-[350ms] ease-[ease]",
		"before:content-[''] before:absolute before:rounded-full before:bg-[var(--clay-surface-alt)] before:border before:border-[var(--clay-raised-border)]",
		small ? "size-18 before:inset-2" : "size-28 before:inset-[0.625rem]",
	].join(" ");
}

export function meterValue(small: boolean) {
	return `relative z-[1] font-[family-name:var(--font-serif)] font-normal tracking-[-0.01em] leading-none text-[var(--clay-text)] ${
		small ? "text-xl" : "text-[1.875rem]"
	}`;
}

export const meterLabel =
	"relative z-[1] mt-0.5 text-[0.6875rem] tracking-[0.02em] text-[var(--clay-muted)]";

const toggleBase =
	"relative grid grid-cols-2 select-none p-1 border border-[var(--clay-inset-border)] rounded-[var(--clay-radius-sm)] bg-[var(--clay-surface)]";

export const toggleRoot = `${toggleBase} w-full max-w-64`;
export const toggleRootIcon = `${toggleBase} w-auto max-w-none shrink-0`;

export function toggleBtn(active: boolean, icon = false) {
	return `relative z-[1] flex items-center justify-center gap-1.5 py-1.5 text-center text-xs font-medium border-0 bg-transparent cursor-pointer transition-colors duration-200 hover:text-[var(--clay-text)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color-mix(in_srgb,var(--clay-accent)_55%,transparent)] focus-visible:rounded-[calc(var(--clay-radius-sm)-2px)] ${
		icon ? "px-3.5" : "px-0"
	} ${active ? "text-[var(--clay-ink-contrast)]" : "text-[var(--clay-muted)]"}`;
}

export function toggleIndicator(right: boolean) {
	return `absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-[calc(var(--clay-radius-sm)-2px)] bg-[var(--clay-ink)] transition-[left] duration-200 ease-in-out ${
		right ? "left-1/2" : "left-1"
	}`;
}

export const toggleLabel = "max-[352px]:hidden";

export const tableBrutal =
	"w-full border-separate border-spacing-0 overflow-hidden rounded-[var(--clay-radius-md)] bg-[var(--clay-surface-alt)] [&_th]:border-b [&_th]:border-[var(--clay-raised-border)] [&_th]:px-3 [&_th]:py-2.5 [&_td]:border-b [&_td]:border-[var(--clay-raised-border)] [&_td]:px-3 [&_td]:py-2.5 [&_thead]:bg-[var(--clay-surface)] [&_thead]:text-sm [&_thead]:font-semibold [&_thead]:text-[var(--clay-muted)] [&_tbody_tr:hover]:bg-[var(--clay-hover-tint)] [&_tbody_tr:last-child_td]:border-b-0";
