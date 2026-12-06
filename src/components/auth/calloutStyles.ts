export type CalloutVariant = "danger" | "warning" | "info";

export const CALLOUT_BASE =
	"rounded-[var(--clay-radius-md)] border border-transparent p-4";

export const CALLOUT_VARIANTS: Record<CalloutVariant, string> = {
	danger:
		"bg-[#fdecec] text-[#a53a30] [:root[data-theme=dark]_&]:bg-[rgba(208,59,59,0.16)] [:root[data-theme=dark]_&]:text-[#fca5a5]",
	warning:
		"bg-[#fdf3dc] text-[#8a5c0b] [:root[data-theme=dark]_&]:bg-[rgba(250,178,25,0.16)] [:root[data-theme=dark]_&]:text-[#fcd34d]",
	info: "bg-[#e9f2fe] text-[#2a5aa8] [:root[data-theme=dark]_&]:bg-[rgba(59,130,246,0.16)] [:root[data-theme=dark]_&]:text-[#8ab4fd]",
};
