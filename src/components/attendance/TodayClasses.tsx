import { CalendarClock, ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { getWeekRange } from "../../api/schedule";
import { formatShortTime, toLectureDateString } from "../../lib/schedule";
import {
	type CourseDay,
	toDateKey,
	useCalendarAttendanceQuery,
} from "../../queries/useCalendarAttendanceQuery";
import type { ScheduleEntry, StudentDetails } from "../../types/response";
import Badge from "../ui/Badge";
import Card from "../ui/Card";
import RippleButton from "../ui/RippleButton";
import Skeleton from "../ui/Skeleton";
import { navBtn, todayLink } from "./styles";

const slide =
	"animate-[todayClassesSlideNext_0.3s_cubic-bezier(0.16,1,0.3,1)_both] data-[dir=prev]:animate-[todayClassesSlidePrev_0.3s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none";

function toDateOnly(date: Date): Date {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatDayLabel(date: Date): string {
	return date.toLocaleDateString("en-US", {
		weekday: "short",
		day: "numeric",
		month: "short",
	});
}

interface TodayClassesProps {
	token: string | null;
	studentId: number | null;
	attendanceData: StudentDetails | null;
	schedule: ScheduleEntry[];
	isLoading: boolean;
}

function findAttendanceStatus(
	entries: CourseDay[],
	cls: ScheduleEntry,
): CourseDay["attendance"] | null {
	const exact = entries.find(
		(e) =>
			e.courseCode === cls.courseCode &&
			e.componentName.trim().toUpperCase() ===
				cls.courseCompName.trim().toUpperCase(),
	);
	if (exact) return exact.attendance;
	const byCourse = entries.find((e) => e.courseCode === cls.courseCode);
	return byCourse ? byCourse.attendance : null;
}

function badgeVariant(attendance: CourseDay["attendance"]) {
	if (attendance === "PRESENT") return "present" as const;
	if (attendance === "ADJUSTED") return "adjusted" as const;
	return "absent" as const;
}

export default function TodayClasses({
	token,
	studentId,
	attendanceData,
	schedule,
	isLoading,
}: TodayClassesProps) {
	const today = useMemo(() => toDateOnly(new Date()), []);
	const weekBounds = useMemo(() => getWeekRange(), []);
	const [selectedDate, setSelectedDate] = useState(today);
	// Which way the date just moved, so the slide-in animation below enters
	// from the matching side; "next" is the default for the very first render.
	const [direction, setDirection] = useState<"prev" | "next">("next");

	const isToday = selectedDate.getTime() === today.getTime();
	const canGoPrev = selectedDate.getTime() > weekBounds.startDate.getTime();
	const canGoNext = selectedDate.getTime() < weekBounds.endDate.getTime();

	const shiftSelectedDate = (days: number) => {
		setDirection(days > 0 ? "next" : "prev");
		setSelectedDate((prev) => {
			const next = new Date(prev);
			next.setDate(prev.getDate() + days);
			return next;
		});
	};
	const goPrevDay = () => canGoPrev && shiftSelectedDate(-1);
	const goNextDay = () => canGoNext && shiftSelectedDate(1);
	const goToToday = () => {
		setDirection(selectedDate.getTime() > today.getTime() ? "prev" : "next");
		setSelectedDate(today);
	};

	const classesForSelectedDate = useMemo(() => {
		const dateStr = toLectureDateString(selectedDate);
		return schedule
			.filter(
				(entry) => entry.type === "CLASS" && entry.lectureDate === dateStr,
			)
			.sort((a, b) => a.start.localeCompare(b.start));
	}, [schedule, selectedDate]);

	// Only fetch attendance history for the courses meeting this week, not
	// the student's whole course list — these badges only need these rows.
	const weekCourseCodes = useMemo(
		() =>
			new Set(
				schedule
					.filter((entry) => entry.type === "CLASS")
					.map((entry) => entry.courseCode),
			),
		[schedule],
	);

	const calendarQuery = useCalendarAttendanceQuery(
		token,
		studentId,
		attendanceData,
		weekCourseCodes,
	);
	const selectedDateEntries =
		calendarQuery.data?.[toDateKey(selectedDate)] ?? [];

	return (
		<Card className="h-full flex flex-col">
			<div className="mb-4 flex justify-center">
				<div className="flex items-center gap-3 min-w-0">
					<RippleButton
						type="button"
						onClick={goPrevDay}
						disabled={!canGoPrev}
						className={navBtn}
						aria-label="Previous day"
					>
						<ChevronLeft size={16} />
					</RippleButton>
					<div className="flex flex-col items-center min-w-[8rem] overflow-hidden">
						<div
							key={selectedDate.getTime()}
							data-dir={direction}
							className={slide}
						>
							<h3 className="text-[var(--clay-text)] mb-0 whitespace-nowrap">
								{isToday ? "Today's Classes" : formatDayLabel(selectedDate)}
							</h3>
							{!isToday && (
								<RippleButton
									type="button"
									onClick={goToToday}
									className={todayLink}
								>
									Jump to today
								</RippleButton>
							)}
						</div>
					</div>
					<RippleButton
						type="button"
						onClick={goNextDay}
						disabled={!canGoNext}
						className={navBtn}
						aria-label="Next day"
					>
						<ChevronRight size={16} />
					</RippleButton>
				</div>
			</div>

			{isLoading ? (
				<div className="flex flex-col gap-2">
					<Skeleton style={{ height: "2.5rem" }} />
					<Skeleton style={{ height: "2.5rem" }} />
				</div>
			) : (
				<div
					key={selectedDate.getTime()}
					data-dir={direction}
					className={`${slide} flex grow flex-col`}
				>
					{classesForSelectedDate.length === 0 ? (
						<div className="flex flex-col items-center text-center text-[var(--clay-muted)] py-4 grow justify-center">
							<CalendarClock size={28} className="mb-2" />
							<p className="text-sm mb-0">
								{isToday
									? "No classes scheduled today."
									: "No classes scheduled on this day."}
							</p>
						</div>
					) : (
						<div className="flex flex-col gap-2">
							{classesForSelectedDate.map((cls) => {
								const status = findAttendanceStatus(selectedDateEntries, cls);
								return (
									<div
										key={`${cls.courseCode}-${cls.start}`}
										className="flex items-center justify-between gap-3 rounded-[var(--clay-radius-sm)] bg-[var(--clay-surface)] px-3 py-2.5"
									>
										<div className="truncate min-w-0 flex-1">
											<div className="text-sm font-semibold text-[var(--clay-text)] truncate">
												{cls.courseName}
											</div>
											<div
												className="text-[var(--clay-muted)] truncate"
												style={{ fontSize: "0.75rem" }}
											>
												{cls.courseCompName}
												{cls.classRoom ? ` • ${cls.classRoom}` : ""}
											</div>
										</div>
										<div className="flex flex-col items-end gap-1 shrink-0">
											<span
												className="text-[var(--clay-muted)] font-semibold"
												style={{ fontSize: "0.75rem" }}
											>
												{formatShortTime(cls.start)} -{" "}
												{formatShortTime(cls.end)}
											</span>
											{calendarQuery.isLoading ? (
												<Skeleton style={{ width: "3.5rem", height: "1rem" }} />
											) : status ? (
												<Badge size="sm" variant={badgeVariant(status)}>
													{status}
												</Badge>
											) : (
												<Badge size="sm" variant="adjusted">
													Not marked
												</Badge>
											)}
										</div>
									</div>
								);
							})}
						</div>
					)}
				</div>
			)}
		</Card>
	);
}
