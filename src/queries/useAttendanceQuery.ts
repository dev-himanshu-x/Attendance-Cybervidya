import { useQuery } from "@tanstack/react-query";
import { fetchAttendanceData } from "../api/attendance";
import { getApiMode } from "../api/client";
import type { StudentDetails } from "../types/response";

function withoutProjections(data: StudentDetails): StudentDetails {
	return {
		...data,
		attendanceCourseComponentInfoList:
			data.attendanceCourseComponentInfoList.map((course) => ({
				...course,
				attendanceCourseComponentNameInfoList:
					course.attendanceCourseComponentNameInfoList.map((component) => ({
						...component,
						isProjected: false,
					})),
			})),
	};
}

// Kept in sessionStorage (gone when the tab closes) so a refresh can paint
// instantly while fresh data loads in the background. It holds the student's
// attendance, so it is cleared on logout and never reused for another login.
const CACHE_KEY = "attendanceCache:v1";

interface AttendanceCache {
	fingerprint: string;
	mode: string;
	savedAt: number;
	data: StudentDetails;
}

function tokenFingerprint(token: string) {
	return token.slice(-8);
}

function readCache(token: string | null): AttendanceCache | null {
	if (!token) return null;
	try {
		const raw = sessionStorage.getItem(CACHE_KEY);
		if (!raw) return null;
		const cache = JSON.parse(raw) as AttendanceCache;
		if (
			cache.fingerprint !== tokenFingerprint(token) ||
			cache.mode !== getApiMode() ||
			!cache.data?.attendanceCourseComponentInfoList
		) {
			return null;
		}
		return cache;
	} catch {
		return null;
	}
}

function writeCache(token: string, data: StudentDetails) {
	try {
		const cache: AttendanceCache = {
			fingerprint: tokenFingerprint(token),
			mode: getApiMode(),
			savedAt: Date.now(),
			data,
		};
		sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache));
	} catch {
		// Storage full or unavailable: caching is best-effort.
	}
}

export function clearAttendanceCache() {
	try {
		sessionStorage.removeItem(CACHE_KEY);
	} catch {
		// Ignore storage errors.
	}
}

export function attendanceQueryKey(token: string | null) {
	return ["attendance", token, getApiMode()] as const;
}

export function useAttendanceQuery(token: string | null) {
	return useQuery({
		queryKey: attendanceQueryKey(token),
		queryFn: async () => {
			const data = withoutProjections(
				await fetchAttendanceData(token as string),
			);
			writeCache(token as string, data);
			return data;
		},
		initialData: () => readCache(token)?.data,
		initialDataUpdatedAt: () => readCache(token)?.savedAt,
		enabled: !!token,
	});
}
