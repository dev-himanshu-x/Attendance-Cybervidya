import { useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import Cookies from "js-cookie";
import { useCallback, useEffect, useRef, useState } from "react";
import Attendance from "./components/attendance/Attendance";
import LoginForm from "./components/auth/LoginForm";
import TnC from "./components/auth/TnC";
import Footer from "./components/layout/Footer";
import Loader from "./components/layout/Loader";
import ThemeToggle from "./components/layout/ThemeToggle";
import { useAuthToken } from "./hooks/useAuthToken";
import { useToast } from "./hooks/useToast";
import {
	attendanceQueryKey,
	clearAttendanceCache,
	useAttendanceQuery,
} from "./queries/useAttendanceQuery";
import { STUDENT_ID_COOKIE_NAME } from "./types/constants";

const APP_SHELL_CLASS =
	"flex min-h-screen flex-col bg-[image:var(--clay-page-gradient)]";

const LOGIN_SHELL_CLASS = [
	"relative min-h-dvh overflow-hidden",
	"[&>footer]:absolute [&>footer]:inset-x-0 [&>footer]:bottom-0 [&>footer]:z-[2] [&>footer]:w-auto [&>footer]:pt-0 [&>footer]:pb-6",
	"[&>footer_.border-t]:flex-wrap [&>footer_.border-t]:justify-between [&>footer_.border-t]:gap-x-8 [&>footer_.border-t]:gap-y-2 [&>footer_.border-t]:border-t-transparent",
	"lg:[&>button.fixed]:top-[1.875rem] lg:[&>button.fixed]:right-12",
].join(" ");

function App() {
	const { token, setToken, clearToken } = useAuthToken();
	const queryClient = useQueryClient();
	const toast = useToast();

	const [isTnCVisible, setIsTnCVisible] = useState<boolean>(false);
	const [searchQuery, setSearchQuery] = useState("");
	const hasHandledUrlTokenRef = useRef<boolean>(false);

	const attendanceQuery = useAttendanceQuery(token);

	useEffect(() => {
		// Target percentage is no longer persisted; drop any leftover cookie.
		Cookies.remove("target_percentage");
	}, []);

	useEffect(() => {
		if (hasHandledUrlTokenRef.current) return;
		const searchParams = new URLSearchParams(window.location.search);
		const urlToken = searchParams.get("token");

		if (urlToken) {
			hasHandledUrlTokenRef.current = true;
			window.history.replaceState({}, document.title, window.location.pathname);
			setToken(urlToken, 7);
		}
	}, [setToken]);

	useEffect(() => {
		if (attendanceQuery.isError) {
			const message =
				attendanceQuery.error instanceof Error
					? attendanceQuery.error.message
					: "Failed to load attendance data.";
			toast.error(message);
			if (message === "Session expired. Please login again.") {
				clearAttendanceCache();
				clearToken();
			}
		}
	}, [attendanceQuery.isError, attendanceQuery.error, toast, clearToken]);

	const handleLogout = useCallback(() => {
		queryClient.removeQueries({ queryKey: attendanceQueryKey(token) });
		clearAttendanceCache();
		clearToken();
		Cookies.remove(STUDENT_ID_COOKIE_NAME);
	}, [queryClient, token, clearToken]);

	const isAuthenticated = !!attendanceQuery.data;
	const isRestoringSession = !!token && attendanceQuery.isPending;
	const [loaderOpen, setLoaderOpen] = useState(isRestoringSession);

	useEffect(() => {
		if (isRestoringSession) setLoaderOpen(true);
	}, [isRestoringSession]);
	// The dashboard carries its own inline theme toggle in its top bar;
	// everywhere else (login, terms) gets the floating one.
	const showFloatingToggle =
		isTnCVisible || (!isAuthenticated && !isRestoringSession);

	const isLoginVisible =
		!isTnCVisible && !isAuthenticated && !isRestoringSession;

	return (
		<div className={clsx(APP_SHELL_CLASS, isLoginVisible && LOGIN_SHELL_CLASS)}>
			{showFloatingToggle && <ThemeToggle floating />}
			<div className="flex flex-grow flex-col justify-center">
				{isTnCVisible ? (
					<TnC setIsTnCVisible={setIsTnCVisible} />
				) : isAuthenticated ? (
					<Attendance
						searchQuery={searchQuery}
						onSearchChange={setSearchQuery}
						onLogout={handleLogout}
					/>
				) : isRestoringSession ? null : (
					<LoginForm />
				)}
			</div>
			<Footer onShowTerms={() => setIsTnCVisible(true)} />
			{loaderOpen && (
				<Loader
					done={!isRestoringSession}
					onFinished={() => setLoaderOpen(false)}
				/>
			)}
		</div>
	);
}

export default App;
