import { AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { memo } from "react";
import { useTargetPercentage } from "../../hooks/useTargetPercentage";
import {
	MAX_TARGET_PERCENTAGE,
	MIN_TARGET_PERCENTAGE,
} from "../../types/constants";
import type { StudentDetails } from "../../types/response";
import Slider from "../ui/Slider";
import { meter, meterLabel, meterValue, sectionTitle } from "./styles";

interface OverallAttProps {
	attendanceData: StudentDetails | null;
}

const STATUS_STEPS_BELOW_TARGET = 10;

const OverallAtt = memo(function OverallAtt({
	attendanceData,
}: OverallAttProps) {
	const { targetPercentage, setTargetPercentage } = useTargetPercentage();

	if (!attendanceData) return null;

	let totalClasses = 0;
	let presentClasses = 0;

	attendanceData.attendanceCourseComponentInfoList.forEach((course) => {
		const courseData = course.attendanceCourseComponentNameInfoList[0];
		totalClasses += courseData.numberOfPeriods;
		presentClasses +=
			courseData.numberOfExtraAttendance + courseData.numberOfPresent;
	});

	const percentage =
		totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;

	const status =
		percentage >= targetPercentage
			? "good"
			: percentage >= targetPercentage - STATUS_STEPS_BELOW_TARGET
				? "warning"
				: "critical";

	const statusMeta = {
		good: {
			color: "var(--status-good)",
			label: "On track",
			Icon: CheckCircle,
		},
		warning: {
			color: "var(--status-warning)",
			label: "At risk",
			Icon: AlertTriangle,
		},
		critical: {
			color: "var(--status-critical)",
			label: "Below target",
			Icon: XCircle,
		},
	}[status];

	return (
		<div>
			<div className="flex flex-col sm:flex-row items-center gap-6">
				<div
					className={meter(false)}
					style={
						{
							"--ring-value": percentage,
							"--ring-color": statusMeta.color,
						} as React.CSSProperties
					}
				>
					<div className="flex flex-col items-center">
						<span className={meterValue(false)}>{percentage.toFixed(1)}%</span>
						<span className={meterLabel}>Overall</span>
					</div>
				</div>

				<div className="grow w-full">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h2 className={sectionTitle}>Overall attendance</h2>
						<span
							className="inline-flex w-fit items-center gap-1.5 rounded-[var(--clay-radius-sm)] bg-[color-mix(in_srgb,var(--pill-color)_14%,var(--clay-surface-alt))] px-2.5 py-1 text-xs font-medium text-[var(--pill-color)]"
							style={
								{ "--pill-color": statusMeta.color } as React.CSSProperties
							}
						>
							<statusMeta.Icon size={14} />
							{statusMeta.label}
						</span>
					</div>

					<div className="mt-2 w-full">
						<div className="flex justify-between items-center mb-1">
							<span className="text-sm text-[var(--clay-muted)] mb-0">
								Target attendance
							</span>
							<span className="text-sm font-medium text-[var(--clay-text)]">
								{targetPercentage}%
							</span>
						</div>
						<Slider
							label="Target attendance"
							min={MIN_TARGET_PERCENTAGE}
							max={MAX_TARGET_PERCENTAGE}
							step={1}
							value={[targetPercentage]}
							onValueChange={([next]) => setTargetPercentage(next)}
						/>
						<div className="mt-1 flex justify-between text-[0.7rem] text-[var(--clay-muted)]">
							<span>{MIN_TARGET_PERCENTAGE}%</span>
							<span>{MAX_TARGET_PERCENTAGE}%</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
});

export default OverallAtt;
