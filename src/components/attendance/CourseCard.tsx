import { AlertTriangle, ArrowRight, CheckCircle } from "lucide-react";
import { memo } from "react";
import { useTargetPercentage } from "../../hooks/useTargetPercentage";
import { calculateAttendanceProjection } from "../../lib/attendanceProjection";
import type { CourseAttendanceInfo } from "../../types/response";
import Badge from "../ui/Badge";
import Card from "../ui/Card";
import RippleButton from "../ui/RippleButton";
import type { SelectedComponentType } from "./Attendance";
import { btnAccent, btnAccentDanger, meter, meterValue } from "./styles";

const dangerCard =
	"bg-[color-mix(in_srgb,var(--status-critical)_15%,var(--clay-surface-alt))]! border-[color-mix(in_srgb,var(--status-critical)_60%,var(--clay-raised-border))]!";

const tileBase =
	"flex min-w-0 flex-row flex-wrap items-center justify-center gap-x-1.5 gap-y-1 rounded-[var(--clay-radius-md)] px-1.5 py-3 text-center";
const tileLabel =
	"text-[0.8125rem] font-normal leading-none whitespace-nowrap text-[var(--clay-muted)]";
const tileValue = "text-sm font-semibold leading-none whitespace-nowrap";

interface CourseCardProps {
	onViewDaywiseAttendance: (
		course: SelectedComponentType["course"],
		component: SelectedComponentType["component"],
	) => void;
	course: CourseAttendanceInfo;
}

function CourseCard({ onViewDaywiseAttendance, course }: CourseCardProps) {
	const { targetPercentage } = useTargetPercentage();

	const componentStats = course.attendanceCourseComponentNameInfoList.map(
		(component) => {
			const present =
				component.numberOfPresent + component.numberOfExtraAttendance;
			const total = component.numberOfPeriods;
			const percent = total > 0 ? (present / total) * 100 : 0;
			return { component, present, total, percent };
		},
	);

	const totalPresent = componentStats.reduce((sum, c) => sum + c.present, 0);
	const totalClasses = componentStats.reduce((sum, c) => sum + c.total, 0);
	const totalAbsent = Math.max(0, totalClasses - totalPresent);
	const overallPercent =
		totalClasses > 0 ? (totalPresent / totalClasses) * 100 : 0;
	const totalPhysical = componentStats.reduce(
		(sum, c) => sum + c.component.numberOfPresent,
		0,
	);
	const physicalPercent =
		totalClasses > 0 ? (totalPhysical / totalClasses) * 100 : 0;
	const absentPercent =
		totalClasses > 0 ? (totalAbsent / totalClasses) * 100 : 0;
	const overallProjection = calculateAttendanceProjection(
		totalPresent,
		totalClasses,
		targetPercentage,
	);
	const isOnTarget = overallProjection.status === "safe";
	const hasProjectedComponent = componentStats.some(
		({ component }) => component.isProjected,
	);
	const primaryComponent = componentStats[0]?.component;

	return (
		<Card className={isOnTarget ? undefined : dangerCard}>
			<div className="flex justify-between items-start gap-2 mb-4">
				<h3 className="font-bold mb-0 text-[var(--clay-text)]">
					{course.courseName}
				</h3>
				<Badge
					size="sm"
					variant="highlight"
					className={`shrink-0 ${isOnTarget ? "" : "border-[color-mix(in_srgb,var(--status-critical)_35%,var(--clay-raised-border))]!"}`}
				>
					{course.courseCode}
				</Badge>
			</div>

			<div className="flex items-center gap-4 mb-4">
				<div
					className={meter(true)}
					style={
						{
							"--ring-value": overallPercent,
							"--ring-color": "var(--status-good)",
							"--ring-track-color": "var(--status-critical)",
						} as React.CSSProperties
					}
				>
					<span className={meterValue(true)}>{overallPercent.toFixed(0)}%</span>
				</div>

				<div className="flex-1 min-w-0 flex flex-col gap-2">
					{componentStats.map(({ component, present, total, percent }) => (
						<div key={component.componentName} className="flex flex-col gap-1">
							<div className="flex items-baseline justify-between gap-2">
								<span className="text-xs font-semibold text-[var(--clay-text)] truncate">
									{component.componentName}
								</span>
								<span
									className={`text-xs font-bold shrink-0 ${
										percent >= targetPercentage
											? "text-[var(--status-good)]"
											: "text-[var(--status-critical)]"
									}`}
								>
									{present}/{total}
								</span>
							</div>
							<div className="flex h-2 w-full overflow-hidden rounded-[var(--clay-radius-pill)] bg-[var(--clay-surface)]">
								<div
									className="bg-[var(--status-good)]"
									style={{ flex: `${present} 0 0` }}
								/>
								<div
									className="bg-[var(--status-critical)]"
									style={{ flex: `${Math.max(0, total - present)} 0 0` }}
								/>
							</div>
						</div>
					))}
				</div>
			</div>

			<div
				className={`flex items-center gap-2 text-sm mb-3 ${
					isOnTarget ? "text-[var(--status-good)]" : "text-[var(--clay-danger)]"
				}`}
			>
				{isOnTarget ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
				{overallProjection.message}
				{hasProjectedComponent && (
					<span className="text-[var(--clay-muted)] font-normal">
						(includes a projected class)
					</span>
				)}
			</div>

			<div className="grid grid-cols-3 gap-2 mb-4">
				<div
					className={`${tileBase} bg-[color-mix(in_srgb,var(--status-good)_14%,var(--clay-surface-alt))]`}
				>
					<span className={tileLabel}>Physical</span>
					<span className={`${tileValue} text-[var(--status-good)]`}>
						{physicalPercent.toFixed(1)}%
					</span>
				</div>
				<div
					className={`${tileBase} bg-[color-mix(in_srgb,var(--status-warning)_14%,var(--clay-surface-alt))]`}
				>
					<span className={tileLabel}>Adjusted</span>
					<span className={`${tileValue} text-[var(--status-warning)]`}>
						{(overallPercent - physicalPercent).toFixed(1)}%
					</span>
				</div>
				<div
					className={`${tileBase} ${
						isOnTarget
							? "bg-[color-mix(in_srgb,var(--status-critical)_14%,var(--clay-surface-alt))]"
							: "bg-[color-mix(in_srgb,var(--status-critical)_28%,var(--clay-surface-alt))]"
					}`}
				>
					<span className={tileLabel}>Absent</span>
					<span className={`${tileValue} text-[var(--status-critical)]`}>
						{absentPercent.toFixed(1)}%
					</span>
				</div>
			</div>

			{primaryComponent && (
				<RippleButton
					type="button"
					onClick={() => onViewDaywiseAttendance(course, primaryComponent)}
					className={`${isOnTarget ? btnAccent : btnAccentDanger} w-full`}
				>
					View Daywise Attendance
					<ArrowRight size={16} />
				</RippleButton>
			)}
		</Card>
	);
}

export default memo(CourseCard);
