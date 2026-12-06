import { useQueryClient } from "@tanstack/react-query";
import { Calendar as CalendarIcon, Search, Utensils, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DateRange } from "react-day-picker";
import { fetchScheduleClasses } from "../../api/schedule";
import { formatShortTime, toLectureDateString } from "../../lib/schedule";
import { attendanceQueryKey } from "../../queries/useAttendanceQuery";
import type { ScheduleEntry, StudentDetails } from "../../types/response";
import Badge from "../ui/Badge";
import Card from "../ui/Card";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import RippleButton from "../ui/RippleButton";
import {
	btnAccent,
	btnOutline,
	btnPlain,
	scrollHint,
	tableScroll,
	toggleBtn,
	toggleIndicator,
	toggleRoot,
} from "./styles";

const lunchCell =
	"rounded-[var(--clay-radius-sm)] bg-[var(--clay-tint)] text-[var(--clay-muted)]";

function chip(missed: boolean, disabled: boolean, row = false) {
	return [
		"flex size-full min-h-14 cursor-pointer border-0 px-2 py-2 text-xs leading-[1.2] font-medium transition-[background-color,color] duration-150",
		row
			? "flex-row items-center justify-start gap-3 rounded-[var(--clay-radius-md)] text-left"
			: "flex-col items-center justify-center rounded-[var(--clay-radius-sm)]",
		missed
			? "bg-[color-mix(in_srgb,var(--clay-danger)_14%,transparent)] text-[var(--clay-danger)] hover:bg-[color-mix(in_srgb,var(--clay-danger)_20%,transparent)]"
			: "bg-[var(--clay-tinted-bg)] text-[var(--clay-tinted-text)] hover:bg-[var(--clay-tinted-bg-hover)]",
		disabled ? "cursor-not-allowed opacity-45" : "",
	].join(" ");
}

type PlannerMode = "weekly" | "datewise";

function parseInputDateString(value: string): Date {
	const [year, month, day] = value.split("-").map(Number);
	return new Date(year, month - 1, day);
}

function formatInputDateString(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

// The schedule API formats dates with toISOString(), which shifts a local
// midnight back a day in timezones ahead of UTC (e.g. India) — noon stays on the same date.
function atNoon(date: Date): Date {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
}

function formatPickerDate(value: string): string {
	if (!value) return "…";
	return parseInputDateString(value).toLocaleDateString("en-US", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
}

// When the ERP has no direct schedule for a date range (e.g. a future
// holiday), project the student's regular weekly timetable onto each date
// in the range instead, so the planner still has something to show.
function projectTemplateOntoRange(
	weeklyTemplate: ScheduleEntry[],
	start: Date,
	end: Date,
): ClassEntry[] {
	const byDayOfWeek = new Map<number, ScheduleEntry[]>();
	for (const entry of weeklyTemplate) {
		if (entry.type !== "CLASS" || !entry.lectureDate) continue;
		const [day, month, year] = entry.lectureDate.split("/").map(Number);
		const dow = new Date(year, month - 1, day).getDay();
		const list = byDayOfWeek.get(dow) ?? [];
		list.push(entry);
		byDayOfWeek.set(dow, list);
	}

	const projected: ClassEntry[] = [];
	const cursor = new Date(start);
	while (cursor <= end) {
		const templateClasses = byDayOfWeek.get(cursor.getDay()) ?? [];
		const lectureDate = toLectureDateString(cursor);

		for (const entry of templateClasses) {
			const startTime = entry.start.split(" ")[1] ?? entry.start;
			const endTime = entry.end.split(" ")[1] ?? entry.end;
			const classStart = `${lectureDate} ${startTime}`;
			const classEnd = `${lectureDate} ${endTime}`;
			projected.push({
				...entry,
				lectureDate,
				start: classStart,
				end: classEnd,
				formattedStart: formatShortTime(classStart),
				formattedEnd: formatShortTime(classEnd),
			});
		}

		cursor.setDate(cursor.getDate() + 1);
	}

	return projected;
}

type ClassEntry = ScheduleEntry & {
	formattedStart: string;
	formattedEnd: string;
};

interface ProjectionsProps {
	token: string | null;
	schedule: ScheduleEntry[];
	onClose: () => void;
}

export default function Projections({
	token,
	schedule,
	onClose,
}: ProjectionsProps) {
	const queryClient = useQueryClient();
	const [missedClasses, setMissedClasses] = useState<Set<string>>(new Set());
	const [mode, setMode] = useState<PlannerMode>("weekly");
	// Toggling a class as "missed" below writes straight into the shared
	// attendance cache (so the ring, course cards etc. all reflect the
	// what-if live) — snapshotted here on open and restored on close/unmount,
	// so leaving the planner never leaves simulated numbers behind.
	const pristineDataRef = useRef<StudentDetails | undefined>(undefined);

	useEffect(() => {
		pristineDataRef.current = queryClient.getQueryData<StudentDetails>(
			attendanceQueryKey(token),
		);
		return () => {
			if (pristineDataRef.current !== undefined) {
				queryClient.setQueryData(
					attendanceQueryKey(token),
					pristineDataRef.current,
				);
			}
		};
		// `queryClient` is a stable singleton and `token` doesn't change while
		// this page is mounted, so this still only captures once and restores
		// once per visit to the planner.
	}, [queryClient, token]);
	const [rangeStart, setRangeStart] = useState("");
	const [rangeEnd, setRangeEnd] = useState("");
	const [isFetchingRange, setIsFetchingRange] = useState(false);
	const [rangeError, setRangeError] = useState("");
	const [rangeClasses, setRangeClasses] = useState<ClassEntry[] | null>(null);
	const [rangeFromTemplate, setRangeFromTemplate] = useState(false);

	const updateProjectedAttendance = useCallback(
		(courseCode: string, action: "add" | "subtract") => {
			const adjustment = action === "add" ? 1 : -1;

			queryClient.setQueryData<StudentDetails>(
				attendanceQueryKey(token),
				(prevData) => {
					if (!prevData) return prevData;

					const courseList = prevData.attendanceCourseComponentInfoList;
					if (!courseList) return prevData;

					const newCourseList = courseList.map((course) => {
						if (course.courseCode === courseCode) {
							const updatedNameInfoList = [
								...course.attendanceCourseComponentNameInfoList,
							];

							updatedNameInfoList[0] = {
								...updatedNameInfoList[0],
								numberOfPeriods:
									updatedNameInfoList[0].numberOfPeriods + adjustment,
								isProjected: action === "add",
							};

							return {
								...course,
								attendanceCourseComponentNameInfoList: updatedNameInfoList,
							};
						}
						return course;
					});

					return {
						...prevData,
						attendanceCourseComponentInfoList: newCourseList,
					};
				},
			);
		},
		[queryClient, token],
	);

	const timeSlots = useMemo(() => {
		const slotsMap = new Map<
			string,
			{
				label: string;
				formattedStart: string;
				formattedEnd: string;
				timeVal: number;
			}
		>();

		schedule.forEach((item) => {
			if (item.type !== "CLASS") return;
			const startTimeStr = item.start.split(" ")[1] || "";
			const key = `${startTimeStr}-${item.end.split(" ")[1] || ""}`;

			if (!slotsMap.has(key)) {
				const [h, m] = startTimeStr.split(":").map(Number);
				const formattedStart = formatShortTime(item.start);
				const formattedEnd = formatShortTime(item.end);
				slotsMap.set(key, {
					label: `${formattedStart} - ${formattedEnd}`,
					formattedStart,
					formattedEnd,
					timeVal: (h || 0) * 60 + (m || 0),
				});
			}
		});

		const sorted = Array.from(slotsMap.values()).sort(
			(a, b) => a.timeVal - b.timeVal,
		);
		return {
			morning: sorted.filter((s) => s.timeVal < 13 * 60),
			afternoon: sorted.filter((s) => s.timeVal >= 13 * 60),
		};
	}, [schedule]);

	const { morning: morningSlots, afternoon: afternoonSlots } = timeSlots;
	const hasLunchBreak = morningSlots.length > 0 && afternoonSlots.length > 0;

	const today = useMemo(() => {
		const d = new Date();
		d.setHours(0, 0, 0, 0);
		return d;
	}, []);

	const groupedSchedule = useMemo(() => {
		const grouped = new Map<string, { date: Date; classes: ClassEntry[] }>();

		const parseDate = (lectureDate: string, startTime: string): Date => {
			const [day, month, year] = lectureDate.split("/").map(Number);
			const [hours, minutes, seconds] = startTime.split(":");
			return new Date(
				year,
				month - 1,
				day,
				Number(hours),
				Number(minutes),
				Number(seconds),
			);
		};

		schedule
			.filter((c) => c.type === "CLASS" && !!c.lectureDate)
			.map((c) => ({
				...c,
				timestamp: parseDate(
					c.lectureDate as string,
					c.start.split(" ")[1],
				).getTime(),
			}))
			.sort((a, b) => a.timestamp - b.timestamp)
			.forEach((c) => {
				const [day, month, year] = (c.lectureDate as string)
					.split("/")
					.map(Number);
				const classDate = new Date(year, month - 1, day);

				const dayKey = classDate.toLocaleDateString("en-US", {
					weekday: "short",
					month: "short",
					day: "numeric",
				});

				if (!grouped.has(dayKey)) {
					grouped.set(dayKey, { date: classDate, classes: [] });
				}
				grouped.get(dayKey)?.classes.push({
					...c,
					formattedStart: formatShortTime(c.start),
					formattedEnd: formatShortTime(c.end),
				});
			});

		return grouped;
	}, [schedule]);

	const handleClassToggle = useCallback(
		(classStart: string, courseCode: string) => {
			const nextSet = new Set(missedClasses);
			if (nextSet.has(classStart)) {
				nextSet.delete(classStart);
				updateProjectedAttendance(courseCode, "subtract");
			} else {
				nextSet.add(classStart);
				updateProjectedAttendance(courseCode, "add");
			}
			setMissedClasses(nextSet);
		},
		[missedClasses, updateProjectedAttendance],
	);

	const setClassesMissed = useCallback(
		(classes: ClassEntry[], missed: boolean) => {
			const nextSet = new Set(missedClasses);
			for (const cls of classes) {
				if (missed === nextSet.has(cls.start)) continue;
				if (missed) nextSet.add(cls.start);
				else nextSet.delete(cls.start);
				updateProjectedAttendance(cls.courseCode, missed ? "add" : "subtract");
			}
			setMissedClasses(nextSet);
		},
		[missedClasses, updateProjectedAttendance],
	);

	const fetchClassesForRange = useCallback(
		async (start: Date, end: Date) => {
			if (token) {
				try {
					const entries = await fetchScheduleClasses(
						token,
						atNoon(start),
						atNoon(end),
					);
					const directClasses = entries.filter((c) => c.type === "CLASS");
					if (directClasses.length > 0) {
						return {
							classes: directClasses.map((c) => ({
								...c,
								formattedStart: formatShortTime(c.start),
								formattedEnd: formatShortTime(c.end),
							})),
							fromTemplate: false,
						};
					}
				} catch {
					// Fall through to the weekly-template projection below.
				}
			}
			return {
				classes: projectTemplateOntoRange(schedule, start, end),
				fromTemplate: true,
			};
		},
		[token, schedule],
	);

	const handleLoadRange = useCallback(async () => {
		if (!rangeStart || !rangeEnd) {
			setRangeError("Please select both start and end dates.");
			return;
		}
		if (rangeStart > rangeEnd) {
			setRangeError("End date cannot be earlier than start date.");
			return;
		}
		setRangeError("");
		setIsFetchingRange(true);
		const { classes, fromTemplate } = await fetchClassesForRange(
			parseInputDateString(rangeStart),
			parseInputDateString(rangeEnd),
		);
		setRangeClasses(classes);
		setRangeFromTemplate(fromTemplate);
		setIsFetchingRange(false);
	}, [rangeStart, rangeEnd, fetchClassesForRange]);

	const selectedRange = useMemo<DateRange>(
		() => ({
			from: rangeStart ? parseInputDateString(rangeStart) : undefined,
			to: rangeEnd ? parseInputDateString(rangeEnd) : undefined,
		}),
		[rangeStart, rangeEnd],
	);

	const handleRangeSelect = useCallback((range: DateRange | undefined) => {
		setRangeStart(range?.from ? formatInputDateString(range.from) : "");
		setRangeEnd(range?.to ? formatInputDateString(range.to) : "");
		setRangeClasses(null);
		setRangeError("");
	}, []);

	const groupedRangeClasses = useMemo(() => {
		if (!rangeClasses) return [];
		const map = new Map<
			string,
			{ label: string; date: Date; classes: ClassEntry[] }
		>();

		for (const cls of rangeClasses) {
			if (!cls.lectureDate) continue;
			const [day, month, year] = cls.lectureDate.split("/").map(Number);
			const date = new Date(year, month - 1, day);
			if (!map.has(cls.lectureDate)) {
				map.set(cls.lectureDate, {
					label: date.toLocaleDateString("en-US", {
						weekday: "short",
						month: "short",
						day: "numeric",
					}),
					date,
					classes: [],
				});
			}
			map.get(cls.lectureDate)?.classes.push(cls);
		}

		return Array.from(map.values()).sort(
			(a, b) => a.date.getTime() - b.date.getTime(),
		);
	}, [rangeClasses]);

	const selectableRangeClasses = useMemo(
		() =>
			groupedRangeClasses
				.filter((group) => group.date >= today)
				.flatMap((group) => group.classes),
		[groupedRangeClasses, today],
	);
	const selectedRangeCount = selectableRangeClasses.filter((cls) =>
		missedClasses.has(cls.start),
	).length;
	const areAllRangeClassesSelected =
		selectableRangeClasses.length > 0 &&
		selectedRangeCount === selectableRangeClasses.length;

	const renderSlotCells = useCallback(
		(classes: ClassEntry[], slots: typeof morningSlots, isPastDay: boolean) => {
			return slots.map((slot) => {
				const classItem = classes.find(
					(c) =>
						c.formattedStart === slot.formattedStart &&
						c.formattedEnd === slot.formattedEnd,
				);

				if (!classItem) {
					return (
						<td
							key={slot.label}
							className="rounded-[var(--clay-radius-sm)] bg-[var(--clay-surface-alt)] text-center align-middle text-sm text-[var(--clay-muted)] opacity-40"
						>
							-
						</td>
					);
				}

				const isMissed = missedClasses.has(classItem.start);

				return (
					<td key={classItem.start} className="p-0 align-middle">
						<RippleButton
							type="button"
							disabled={isPastDay}
							onClick={() =>
								handleClassToggle(classItem.start, classItem.courseCode)
							}
							className={chip(isMissed, isPastDay)}
						>
							{classItem.courseName}
						</RippleButton>
					</td>
				);
			});
		},
		[handleClassToggle, missedClasses],
	);

	const dayEntries = Array.from(groupedSchedule.entries());

	return (
		<Card className="mb-6">
			<div className="flex items-center justify-between gap-2 mb-4">
				<div className={toggleRoot}>
					<RippleButton
						type="button"
						className={toggleBtn(mode === "weekly")}
						onClick={() => setMode("weekly")}
					>
						Weekly
					</RippleButton>
					<RippleButton
						type="button"
						className={toggleBtn(mode === "datewise")}
						onClick={() => setMode("datewise")}
					>
						Date wise
					</RippleButton>
					<div className={toggleIndicator(mode === "datewise")} />
				</div>
				<div className="flex items-center gap-2">
					<RippleButton
						type="button"
						className={btnPlain}
						onClick={onClose}
						aria-label="Close bunk planner"
					>
						<X size={18} />
					</RippleButton>
				</div>
			</div>

			{mode === "weekly" ? (
				dayEntries.length === 0 ? (
					<p className="text-[var(--clay-text)]">
						No classes found for this week.
					</p>
				) : (
					<>
						<div className="flex justify-end mb-2">
							<span className={`${scrollHint} shrink-0 whitespace-nowrap`}>
								Scroll →
							</span>
						</div>
						<div
							className={`rounded-[var(--clay-radius-md)] border border-[var(--clay-raised-border)] bg-[var(--clay-surface)] p-2 ${tableScroll}`}
						>
							<table
								className="mb-0 w-full table-fixed border-separate border-spacing-1.5 text-sm [&_thead_th]:rounded-[var(--clay-radius-sm)] [&_thead_th]:bg-[var(--clay-surface-alt)] [&_thead_th]:px-2 [&_thead_th]:py-2.5 [&_thead_th]:text-xs [&_thead_th]:font-medium [&_thead_th]:text-[var(--clay-muted)]"
								style={{ minWidth: "960px" }}
							>
								<thead>
									<tr>
										<th className="text-center" style={{ width: "5.5rem" }}>
											Day / Date
										</th>
										{morningSlots.map((slot) => (
											<th key={slot.label} className="text-center font-medium">
												{slot.label}
											</th>
										))}

										{hasLunchBreak && <th className="text-center">LUNCH</th>}

										{afternoonSlots.map((slot) => (
											<th key={slot.label} className="text-center font-medium">
												{slot.label}
											</th>
										))}
									</tr>
								</thead>
								<tbody>
									{dayEntries.map(([dayKey, { date, classes }]) => {
										const [weekday, ...restDate] = dayKey.split(", ");
										const dateStr = restDate.join(", ");
										const isPastDay = date < today;
										const isToday = date.getTime() === today.getTime();

										return (
											<tr
												key={dayKey}
												className={
													isPastDay ? "opacity-50 saturate-[0.6]" : undefined
												}
											>
												<td
													className={`rounded-[var(--clay-radius-sm)] px-2 py-3 text-center align-middle font-medium transition-[background-color,box-shadow] duration-200 ${
														isToday && !isPastDay
															? "bg-[var(--clay-tinted-bg)] text-[var(--clay-tinted-text)]"
															: "bg-[var(--clay-surface-alt)] text-[var(--clay-text)]"
													}`}
												>
													<div className="text-sm">{weekday}</div>
													<div className="text-sm font-normal">{dateStr}</div>
												</td>

												{renderSlotCells(classes, morningSlots, isPastDay)}

												{hasLunchBreak && (
													<td className={lunchCell}>
														<div className="flex h-full items-center justify-center text-[var(--clay-muted)]">
															<Utensils size={20} />
														</div>
													</td>
												)}

												{renderSlotCells(classes, afternoonSlots, isPastDay)}
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
					</>
				)
			) : (
				<>
					<div className="flex items-center gap-3 flex-wrap mb-4">
						<Popover>
							<PopoverTrigger asChild>
								<button
									type="button"
									className="flex w-auto min-w-56 max-w-full flex-auto items-center gap-2 rounded-[var(--clay-radius-md)] border border-[var(--clay-inset-border)] bg-[var(--clay-surface-alt)] px-2.5 py-2 text-left font-[family-name:var(--font-sans)] text-[0.9375rem] text-[var(--clay-text)] transition-[border-color,box-shadow] duration-200 focus:border-[var(--clay-text)] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--clay-text)_10%,transparent)] focus:outline-none"
								>
									<CalendarIcon
										size={16}
										className="text-[var(--clay-muted)] shrink-0"
									/>
									{rangeStart || rangeEnd ? (
										<span>
											{formatPickerDate(rangeStart)} –{" "}
											{formatPickerDate(rangeEnd)}
										</span>
									) : (
										<span className="text-[var(--clay-muted)]">
											Select date range
										</span>
									)}
								</button>
							</PopoverTrigger>
							<PopoverContent className="w-auto p-0" align="start">
								<Calendar
									mode="range"
									numberOfMonths={2}
									selected={selectedRange}
									onSelect={handleRangeSelect}
									defaultMonth={selectedRange.from}
								/>
							</PopoverContent>
						</Popover>
						<RippleButton
							type="button"
							onClick={handleLoadRange}
							disabled={isFetchingRange || !rangeStart || !rangeEnd}
							className={btnAccent}
						>
							<Search size={14} />
							{isFetchingRange ? "Loading…" : "Show classes"}
						</RippleButton>
					</div>

					{rangeError && (
						<p className="text-xs font-semibold text-[var(--clay-danger)] mb-4">
							{rangeError}
						</p>
					)}

					{rangeClasses &&
						(groupedRangeClasses.length === 0 ? (
							<p className="text-[var(--clay-text)]">
								No classes found for this range.
							</p>
						) : (
							<>
								{rangeFromTemplate && (
									<Badge size="sm" variant="tinted" className="mb-3">
										Projected from your regular weekly timetable
									</Badge>
								)}
								{selectableRangeClasses.length > 0 && (
									<div className="flex items-center justify-between gap-2 mb-4">
										<span className="text-xs text-[var(--clay-muted)]">
											{selectedRangeCount} of {selectableRangeClasses.length}{" "}
											selected
										</span>
										<RippleButton
											type="button"
											className={btnOutline}
											onClick={() =>
												setClassesMissed(
													selectableRangeClasses,
													!areAllRangeClassesSelected,
												)
											}
										>
											{areAllRangeClassesSelected ? "Clear all" : "Select all"}
										</RippleButton>
									</div>
								)}
								<div className="flex flex-col gap-4">
									{groupedRangeClasses.map((group) => {
										const isPastDay = group.date < today;
										const isDayFullySelected = group.classes.every((cls) =>
											missedClasses.has(cls.start),
										);
										return (
											<div key={group.label + group.date.toISOString()}>
												<div className="flex items-center justify-between gap-2 mb-2">
													<p
														className={`text-[var(--clay-text)] text-sm font-bold mb-0 ${
															isPastDay ? "opacity-50" : ""
														}`}
													>
														{group.label}
													</p>
													{!isPastDay && (
														<RippleButton
															type="button"
															className={btnPlain}
															onClick={() =>
																setClassesMissed(
																	group.classes,
																	!isDayFullySelected,
																)
															}
														>
															{isDayFullySelected ? "Clear day" : "Select day"}
														</RippleButton>
													)}
												</div>
												<div className="flex flex-col gap-2">
													{group.classes.map((cls) => {
														const isMissed = missedClasses.has(cls.start);
														return (
															<RippleButton
																key={cls.start}
																type="button"
																disabled={isPastDay}
																onClick={() =>
																	handleClassToggle(cls.start, cls.courseCode)
																}
																className={chip(isMissed, isPastDay, true)}
															>
																<span className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-[var(--clay-text)]">
																	{cls.courseName}
																</span>
																<span className="text-xs font-semibold opacity-80 shrink-0">
																	{cls.formattedStart} - {cls.formattedEnd}
																</span>
															</RippleButton>
														);
													})}
												</div>
											</div>
										);
									})}
								</div>
							</>
						))}
				</>
			)}
		</Card>
	);
}
