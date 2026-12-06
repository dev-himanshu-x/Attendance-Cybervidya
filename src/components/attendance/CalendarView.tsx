import { ChevronLeft, ChevronRight, Clock, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useToast } from "../../hooks/useToast";
import type {
	CourseDay,
	DayMap,
} from "../../queries/useCalendarAttendanceQuery";
import { useCalendarAttendanceQuery } from "../../queries/useCalendarAttendanceQuery";
import type { StudentDetails } from "../../types/response";
import Badge from "../ui/Badge";
import Modal from "../ui/Modal";
import RippleButton from "../ui/RippleButton";
import Skeleton from "../ui/Skeleton";
import { btnPlain, cardPanel, fadeIn, navBtn, todayLink } from "./styles";

const dividerBottom = "border-b border-[var(--clay-divider)]";
const dividerTop = "border-t border-[var(--clay-divider)]";
const calendarBody = "px-2 pt-3 pb-2 sm:px-4 sm:pt-4 sm:pb-4";
const gridBase = "grid gap-1 sm:gap-1.5";
const cellBase =
	"min-h-16 min-w-0 overflow-hidden rounded-[var(--clay-radius-sm)] bg-[image:var(--clay-cell-sheen)] transition-[background-color,outline-color,transform] duration-150 sm:min-h-[5.5rem]";
const cellHover =
	"hover:bg-[var(--clay-tinted-bg)] focus-visible:bg-[var(--clay-tinted-bg)] hover:outline-[1.5px] focus-visible:outline-[1.5px] hover:outline-offset-[-1.5px] focus-visible:outline-offset-[-1.5px] hover:outline-[color-mix(in_srgb,var(--clay-accent)_35%,transparent)] focus-visible:outline-[color-mix(in_srgb,var(--clay-accent)_35%,transparent)]";
const chipBase =
	"inline-flex items-center gap-[0.1875rem] rounded-[var(--clay-radius-pill)] bg-[var(--clay-chip-bg)] px-1.5 py-[0.1875rem] text-[0.5625rem] leading-none font-semibold backdrop-blur-[3px] sm:gap-[0.3125rem] sm:px-[0.5625rem] sm:py-[0.3125rem] sm:text-[0.6875rem]";

function cellBg(idx: number, empty: boolean) {
	if (empty) return "bg-transparent";
	return idx % 7 === 0 || idx % 7 === 6
		? "bg-[color-mix(in_srgb,var(--clay-accent)_6%,var(--clay-surface))]"
		: "bg-[var(--clay-surface)]";
}

interface CalendarViewProps {
	token: string;
	studentId: number;
	attendanceData: StudentDetails | null;
}

const MONTH_NAMES = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatDateLabel(dateKey: string): string {
	const [y, m, d] = dateKey.split("-");
	const dayName = new Date(`${y}-${m}-${d}`).toLocaleDateString("en-US", {
		weekday: "long",
	});
	return `${dayName}, ${d} ${MONTH_NAMES[Number(m) - 1]} ${y}`;
}

// Extracts the start time of a slot like "09:00 AM - 10:00 AM" into minutes-since-midnight
function timeSlotStartMinutes(timeSlot: string): number {
	const match = timeSlot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
	if (!match) return 0;
	let hours = Number(match[1]);
	const minutes = Number(match[2]);
	const period = match[3]?.toUpperCase();
	if (period === "PM" && hours !== 12) hours += 12;
	if (period === "AM" && hours === 12) hours = 0;
	return hours * 60 + minutes;
}

// ── Day Detail Modal ────────────────────────────────────────────────────────
interface DayModalProps {
	dateKey: string;
	entries: CourseDay[];
	onClose: () => void;
}

function DayModal({ dateKey, entries, onClose }: DayModalProps) {
	const sorted = useMemo(
		() =>
			[...entries].sort(
				(a, b) =>
					timeSlotStartMinutes(a.timeSlot) - timeSlotStartMinutes(b.timeSlot),
			),
		[entries],
	);

	const presentCount = sorted.filter(
		(e) => e.attendance === "PRESENT" || e.attendance === "ADJUSTED",
	).length;
	const absentCount = sorted.filter((e) => e.attendance === "ABSENT").length;

	return (
		<Modal onClose={onClose}>
			<div
				className={`flex justify-between items-start sm:items-center gap-2 mb-6 pb-4 ${dividerBottom}`}
			>
				<div className="flex items-center gap-2 flex-wrap min-w-0">
					<h2 className="text-base sm:text-xl font-bold text-[var(--clay-text)] mb-0 whitespace-nowrap">
						{formatDateLabel(dateKey)}
					</h2>
					<Badge size="sm" variant="present">
						{presentCount} Present
					</Badge>
					<Badge size="sm" variant="absent">
						{absentCount} Absent
					</Badge>
				</div>
				<RippleButton
					type="button"
					onClick={onClose}
					className={`${btnPlain} shrink-0`}
					aria-label="Close"
				>
					<X size={24} />
				</RippleButton>
			</div>

			<div className="flex flex-1 flex-col gap-4 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
				{sorted.map((entry, i) => (
					<div
						// biome-ignore lint/suspicious/noArrayIndexKey: list by position
						key={i}
						className={`${cardPanel} !p-4`}
					>
						<div className="flex items-start justify-between gap-2">
							<div className="truncate">
								<p className="font-bold text-[var(--clay-text)] mb-1">
									{entry.courseName}
								</p>
								<p className="text-sm font-semibold text-[var(--clay-muted)] mb-0">
									{entry.componentName} • {entry.courseCode}
								</p>
							</div>
							<Badge
								size="sm"
								variant={
									entry.attendance === "PRESENT"
										? "present"
										: entry.attendance === "ADJUSTED"
											? "adjusted"
											: "absent"
								}
							>
								{entry.attendance}
							</Badge>
						</div>
						<div
							className={`flex items-center gap-1 mt-2 font-semibold text-[var(--clay-muted)] pt-2 ${dividerTop}`}
						>
							<Clock size={16} />
							<span className="text-sm">{entry.timeSlot}</span>
						</div>
					</div>
				))}
			</div>
		</Modal>
	);
}

// ── Loading Skeleton ────────────────────────────────────────────────────────
function SkeletonCalendar() {
	return (
		<div className={calendarBody}>
			<div
				className="grid mb-1 sm:mb-2"
				style={{ gridTemplateColumns: "repeat(7, 1fr)" }}
			>
				{DAY_NAMES.map((d) => (
					<Skeleton
						key={d}
						className="mx-auto bg-[var(--clay-skeleton-light)]!"
						style={{ height: "0.9rem", width: "1.75rem" }}
					/>
				))}
			</div>
			<div
				className={gridBase}
				style={{ gridTemplateColumns: "repeat(7, 1fr)" }}
			>
				{Array.from({ length: 35 }).map((_, i) => (
					<div
						// biome-ignore lint/suspicious/noArrayIndexKey: skeleton
						key={i}
						className={`${cellBase} ${cellBg(i, false)}`}
					/>
				))}
			</div>
		</div>
	);
}

// ── Main CalendarView ───────────────────────────────────────────────────────
export default function CalendarView({
	token,
	studentId,
	attendanceData,
}: CalendarViewProps) {
	const toast = useToast();
	const calendarQuery = useCalendarAttendanceQuery(
		token,
		studentId,
		attendanceData,
	);
	const dayMap: DayMap = calendarQuery.data ?? {};

	const today = new Date();
	const [viewYear, setViewYear] = useState(today.getFullYear());
	const [viewMonth, setViewMonth] = useState(today.getMonth());
	const [selectedDate, setSelectedDate] = useState<string | null>(null);
	const [direction, setDirection] = useState<"prev" | "next">("next");

	useEffect(() => {
		if (calendarQuery.isError) {
			toast.error("Some courses' attendance could not be loaded.");
		}
	}, [calendarQuery.isError, toast]);

	const { cells } = useMemo(() => {
		const firstDay = new Date(viewYear, viewMonth, 1).getDay();
		const dim = new Date(viewYear, viewMonth + 1, 0).getDate();
		const arr: (number | null)[] = [];
		for (let i = 0; i < firstDay; i++) arr.push(null);
		for (let d = 1; d <= dim; d++) arr.push(d);
		while (arr.length % 7 !== 0) arr.push(null);
		return { cells: arr };
	}, [viewYear, viewMonth]);

	const prevMonth = () => {
		setDirection("prev");
		if (viewMonth === 0) {
			setViewMonth(11);
			setViewYear((y) => y - 1);
		} else setViewMonth((m) => m - 1);
	};
	const nextMonth = () => {
		setDirection("next");
		if (viewMonth === 11) {
			setViewMonth(0);
			setViewYear((y) => y + 1);
		} else setViewMonth((m) => m + 1);
	};

	const loading = calendarQuery.isLoading;
	const isCurrentMonth =
		viewYear === today.getFullYear() && viewMonth === today.getMonth();
	const goToToday = () => {
		const todayIndex = today.getFullYear() * 12 + today.getMonth();
		const viewIndex = viewYear * 12 + viewMonth;
		setDirection(todayIndex < viewIndex ? "prev" : "next");
		setViewYear(today.getFullYear());
		setViewMonth(today.getMonth());
	};

	return (
		<>
			<div className={`${cardPanel} relative overflow-hidden p-0! ${fadeIn}`}>
				<div
					className={`flex items-center justify-between px-4 py-4 relative ${dividerBottom}`}
				>
					<RippleButton
						type="button"
						onClick={prevMonth}
						className={navBtn}
						aria-label="Previous month"
					>
						<ChevronLeft size={20} />
					</RippleButton>

					<div className="flex flex-col items-center">
						<h2 className="text-[1.75rem] font-bold mb-0 text-center text-[var(--clay-text)]">
							{MONTH_NAMES[viewMonth]} {viewYear}
						</h2>
						{!isCurrentMonth && (
							<RippleButton
								type="button"
								onClick={goToToday}
								className={todayLink}
							>
								Jump to today
							</RippleButton>
						)}
					</div>

					<RippleButton
						type="button"
						onClick={nextMonth}
						className={navBtn}
						aria-label="Next month"
					>
						<ChevronRight size={20} />
					</RippleButton>
				</div>

				<div>
					{loading && <SkeletonCalendar />}

					{!loading && (
						<div className={calendarBody}>
							<div
								className="grid mb-1 sm:mb-2"
								style={{ gridTemplateColumns: "repeat(7, 1fr)" }}
							>
								{DAY_NAMES.map((d) => (
									<div
										key={d}
										className="text-center text-sm font-semibold text-[var(--clay-muted)] py-1 uppercase"
									>
										{d}
									</div>
								))}
							</div>

							<div
								key={`${viewYear}-${viewMonth}`}
								className={`${gridBase} ${
									direction === "next"
										? "animate-[calendarSlideNext_0.3s_ease-out]"
										: "animate-[calendarSlidePrev_0.3s_ease-out]"
								}`}
								style={{ gridTemplateColumns: "repeat(7, 1fr)" }}
							>
								{cells.map((day, idx) => {
									const dateKey =
										day !== null
											? `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
											: "";
									const entries = dateKey ? (dayMap[dateKey] ?? []) : [];
									const isToday =
										day !== null &&
										today.getFullYear() === viewYear &&
										today.getMonth() === viewMonth &&
										today.getDate() === day;
									const hasClasses = entries.length > 0;
									const presentCount = entries.filter(
										(e) =>
											e.attendance === "PRESENT" || e.attendance === "ADJUSTED",
									).length;
									const absentCount = entries.filter(
										(e) => e.attendance === "ABSENT",
									).length;

									return (
										// biome-ignore lint/a11y/noStaticElementInteractions: interactivity is conditional on hasClasses
										<div
											// biome-ignore lint/suspicious/noArrayIndexKey: calendar grid by index
											key={idx}
											role={hasClasses ? "button" : undefined}
											tabIndex={hasClasses ? 0 : undefined}
											className={`${cellBase} ${cellBg(idx, day === null)} relative p-1 sm:p-2 ${hasClasses ? `cursor-pointer ${cellHover}` : ""} ${isToday ? "outline-[1.5px] outline-offset-[-1.5px] outline-[color-mix(in_srgb,var(--clay-text)_40%,transparent)]" : ""}`}
											onClick={() =>
												hasClasses && day !== null && setSelectedDate(dateKey)
											}
											onKeyDown={(e) =>
												e.key === "Enter" &&
												hasClasses &&
												day !== null &&
												setSelectedDate(dateKey)
											}
										>
											{day !== null && (
												<div className="h-full flex flex-col items-start">
													<span
														className={`inline-flex h-5 min-w-5 items-center justify-center rounded-[var(--clay-radius-pill)] px-0.5 text-[0.6875rem] font-bold sm:h-7 sm:min-w-7 sm:px-1 sm:text-base ${
															isToday
																? "bg-[var(--clay-ink)] text-[var(--clay-ink-contrast)]"
																: "text-[var(--clay-text)]"
														}`}
													>
														{day}
													</span>

													{hasClasses && (
														<div className="mt-auto pt-2 flex flex-wrap gap-1">
															{presentCount > 0 && (
																<span
																	className={`${chipBase} text-[var(--clay-present-text)]`}
																>
																	<span className="shrink-0 font-bold">P</span>
																	{presentCount}
																</span>
															)}
															{absentCount > 0 && (
																<span
																	className={`${chipBase} text-[var(--clay-danger)]`}
																>
																	<span className="shrink-0 font-bold">A</span>
																	{absentCount}
																</span>
															)}
														</div>
													)}
												</div>
											)}
										</div>
									);
								})}
							</div>
						</div>
					)}
				</div>
			</div>

			{selectedDate && (
				<DayModal
					dateKey={selectedDate}
					entries={dayMap[selectedDate] ?? []}
					onClose={() => setSelectedDate(null)}
				/>
			)}
		</>
	);
}
