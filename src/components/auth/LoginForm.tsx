import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import Cookies from "js-cookie";
import { ArrowLeft, Loader2, Lock, ShieldCheck, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { getServerErrorReason } from "../../api/auth";
import { useAuthToken } from "../../hooks/useAuthToken";
import { useToast } from "../../hooks/useToast";
import { useLoginMutation } from "../../queries/useLoginMutation";
import { useVerifyOtpMutation } from "../../queries/useVerifyOtpMutation";
import {
	COOKIE_EXPIRY,
	PASSWORD_COOKIE_NAME,
	REMEMBER_ME_COOKIE_NAME,
	STUDENT_ID_COOKIE_NAME,
	USERNAME_COOKIE_NAME,
} from "../../types/constants";
import BrandLogo from "../ui/BrandLogo";
import Button from "../ui/Button";
import { GlyphBackground } from "../ui/GlyphBackground";
import OtpInput from "../ui/OtpInput";
import PasswordInput from "../ui/PasswordInput";
import RippleButton from "../ui/RippleButton";
import { CALLOUT_BASE, CALLOUT_VARIANTS } from "./calloutStyles";

const canAutoFocus =
	typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

const credentialsSchema = z.object({
	username: z.string().min(1, "University roll number is required"),
	password: z.string().min(1, "Password is required"),
	rememberMe: z.boolean().optional(),
});
type CredentialsForm = z.infer<typeof credentialsSchema>;

const otpSchema = z.object({
	otp: z.string().length(6, "Enter the 6-digit OTP"),
});
type OtpForm = z.infer<typeof otpSchema>;

const FADE_IN = "animate-[fadeIn_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards]";

const SPLIT_CLASS = `relative grid min-h-dvh bg-[var(--body-bg)] ${FADE_IN} [:root:not([data-theme=dark])_&]:bg-[var(--clay-surface)] lg:grid-cols-2`;

const INTRO_CLASS =
	"relative hidden flex-col justify-start px-12 pt-[1.625rem] pb-12 text-[var(--clay-text)] lg:flex [:root:not([data-theme=dark])_&]:bg-[var(--clay-surface)] [&>:not(canvas)]:pointer-events-none [&>:not(canvas)]:relative [&_canvas]:[-webkit-mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.4)_0,rgba(0,0,0,0.4)_34%,#000_56%,#000_85%,transparent_100%)] [&_canvas]:[mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.4)_0,rgba(0,0,0,0.4)_34%,#000_56%,#000_85%,transparent_100%)]";

const HEADING_CLASS =
	"mt-14 font-[family-name:var(--font-sans)] text-4xl leading-[1.2] font-bold tracking-[0.12em] text-[var(--clay-text)]";

const TAGLINE_CLASS =
	"mt-5 max-w-[30rem] text-2xl leading-[1.35] font-medium text-balance text-[var(--clay-text)]";

const PANEL_CLASS =
	"flex items-center justify-center bg-[var(--clay-surface-alt)] px-6 pt-10 pb-20 lg:rounded-l-[3.5rem] lg:px-12 lg:py-14";

const TITLE_CLASS =
	"font-[family-name:var(--font-sans)] text-[1.875rem] leading-none font-bold tracking-[0.18em] text-[var(--clay-text)]";

const STEP_CLASS =
	"flex animate-[authStep_0.45s_cubic-bezier(0.16,1,0.3,1)_both] flex-col gap-4 motion-reduce:animate-none";

const LABEL_CLASS =
	"mb-0 block font-[family-name:var(--font-sans)] text-[0.8125rem] font-medium text-[var(--clay-muted)]";

const ERROR_TEXT_CLASS = "mt-1 text-xs font-medium text-[var(--clay-danger)]";

const UNDERLINE_BAR_CLASS =
	"relative after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[var(--clay-text)] after:content-[''] after:origin-left after:[transform:scaleX(0)] after:[transition:transform_0.4s_cubic-bezier(0.16,1,0.3,1)] focus-within:after:[transform:scaleX(1)] motion-reduce:after:transition-none";

const USERNAME_ICON_CLASS =
	"pointer-events-none absolute top-1/2 left-0 flex -translate-y-1/2 text-[var(--clay-muted)] transition-colors duration-200 group-focus-within:text-[var(--clay-text)]";

const USERNAME_INPUT_CLASS =
	"block h-11 w-full rounded-none border-0 border-b-2 border-b-[var(--clay-inset-border)] bg-transparent py-0 pr-3.5 pl-7 font-[family-name:var(--font-sans)] text-[0.9375rem] text-[var(--clay-text)] shadow-none outline-none [transition:border-color_0.2s_ease,box-shadow_0.2s_ease] placeholder:text-[var(--clay-muted)] placeholder:opacity-80";

const PASSWORD_FIELD_CLASS = [
	"[&>div]:relative [&>div]:after:pointer-events-none [&>div]:after:absolute [&>div]:after:inset-x-0 [&>div]:after:bottom-0 [&>div]:after:h-0.5 [&>div]:after:bg-[var(--clay-text)] [&>div]:after:content-[''] [&>div]:after:origin-left [&>div]:after:[transform:scaleX(0)] [&>div]:after:[transition:transform_0.4s_cubic-bezier(0.16,1,0.3,1)] [&>div:focus-within]:after:[transform:scaleX(1)] motion-reduce:[&>div]:after:transition-none",
	"[&>div>span:first-child]:left-0 [&>div>span:first-child]:text-[var(--clay-muted)] [&>div>span:first-child]:transition-colors [&>div>span:first-child]:duration-200 [&>div:focus-within>span:first-child]:text-[var(--clay-text)]",
	"[&_input]:h-11 [&_input]:rounded-none [&_input]:border-0 [&_input]:border-b-2 [&_input]:border-b-[var(--clay-inset-border)] [&_input]:bg-transparent [&_input]:py-0 [&_input]:pr-10 [&_input]:pl-7 [&_input]:shadow-none [&_input]:focus:shadow-none",
	"[&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-[3px] [&_button]:focus-visible:outline-[var(--clay-accent)]",
].join(" ");

const OTP_FIELD_CLASS =
	"[&_input]:rounded-xl [&_input]:border-[var(--clay-inset-border)] [&_input]:bg-transparent [&_input]:focus:border-[var(--clay-text)] [&_input]:focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--clay-text)_12%,transparent)]";

const CHECKBOX_CLASS =
	"m-0 size-[1.125rem] flex-none cursor-pointer appearance-none rounded-[0.3125rem] border border-[var(--clay-inset-border)] bg-[var(--clay-surface-alt)] bg-center bg-no-repeat bg-[length:0.75rem] [transition:background-color_0.2s_ease,border-color_0.2s_ease,transform_0.16s_ease-out] hover:border-[var(--clay-muted)] active:[transform:scale(0.9)] checked:border-[var(--clay-ink)] checked:bg-[var(--clay-ink)] checked:bg-[url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2016%2016%27%20fill=%27none%27%20stroke=%27%23fafafa%27%20stroke-width=%272.5%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%3E%3Cpath%20d=%27M3.5%208.5l3%203%206-7%27/%3E%3C/svg%3E)] [:root[data-theme=dark]_&]:checked:bg-[url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2016%2016%27%20fill=%27none%27%20stroke=%27%23111111%27%20stroke-width=%272.5%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%3E%3Cpath%20d=%27M3.5%208.5l3%203%206-7%27/%3E%3C/svg%3E)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--clay-accent)] motion-reduce:transition-none";

const SUBMIT_CLASS =
	"mt-2 flex! h-11! w-full! justify-center! rounded-full! font-semibold! [transition:background-color_0.2s_ease,opacity_0.2s_ease]! focus-visible:outline-2! focus-visible:outline-offset-[3px]! focus-visible:outline-[var(--clay-accent)]! disabled:cursor-progress! disabled:opacity-65!";

const BACK_CLASS =
	"inline-flex cursor-pointer items-center gap-1.5 self-start py-1 text-sm text-[var(--clay-muted)] transition-colors duration-200 hover:text-[var(--clay-text)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--clay-accent)] [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:-translate-x-0.5";

const ERROR_BOX_CLASS =
	"relative animate-[authError_0.32s_cubic-bezier(0.36,0.07,0.19,0.97)_both] rounded-xl! px-4 py-3 text-sm leading-[1.45] motion-reduce:animate-none";

function LoginForm() {
	const savedUsername = Cookies.get(USERNAME_COOKIE_NAME) || "";
	const rememberMeSaved = Cookies.get(REMEMBER_ME_COOKIE_NAME) === "true";
	const savedPassword = rememberMeSaved
		? Cookies.get(PASSWORD_COOKIE_NAME) || ""
		: "";

	const { setToken } = useAuthToken();
	const toast = useToast();

	const [step, setStep] = useState<"credentials" | "otp">("credentials");
	const [transactionId, setTransactionId] = useState<string>("");

	const submittedRef = useRef({
		username: "",
		password: "",
		rememberMe: false,
	});

	const loginMutation = useLoginMutation();
	const otpMutation = useVerifyOtpMutation();

	const credentialsForm = useForm<CredentialsForm>({
		resolver: zodResolver(credentialsSchema),
		defaultValues: {
			username: savedUsername,
			password: savedPassword,
			rememberMe: rememberMeSaved,
		},
	});

	const otpForm = useForm<OtpForm>({
		resolver: zodResolver(otpSchema),
		defaultValues: { otp: "" },
	});

	const { setFocus: focusCredentialsField } = credentialsForm;

	useEffect(() => {
		if (canAutoFocus && step === "credentials" && !savedUsername) {
			focusCredentialsField("username");
		}
	}, [step, savedUsername, focusCredentialsField]);

	function handleAuthError(
		err: unknown,
		form: typeof credentialsForm | typeof otpForm,
		invalidMessage: string,
	) {
		const serverReason = getServerErrorReason(err);
		if (axios.isAxiosError(err) && err.response?.status === 400) {
			form.setError("root", { message: serverReason || invalidMessage });
		} else if (axios.isAxiosError(err) && err.response?.status === 403) {
			form.setError("root", {
				message:
					serverReason ||
					"Access forbidden. Please check your credentials or try again.",
			});
		} else {
			toast.error(
				"The server isn’t responding or your internet connection may be unavailable. Please try again.",
			);
		}
	}

	function completeLogin(
		token: string,
		submitted: { username: string; password: string; rememberMe: boolean },
	) {
		if (savedUsername !== submitted.username) {
			Cookies.remove(STUDENT_ID_COOKIE_NAME);
		}

		setToken(token, COOKIE_EXPIRY);
		Cookies.set(USERNAME_COOKIE_NAME, submitted.username, {
			expires: COOKIE_EXPIRY,
		});
		Cookies.set(REMEMBER_ME_COOKIE_NAME, submitted.rememberMe.toString(), {
			expires: COOKIE_EXPIRY,
		});

		if (submitted.rememberMe) {
			Cookies.set(PASSWORD_COOKIE_NAME, submitted.password, {
				expires: COOKIE_EXPIRY,
			});
		} else {
			Cookies.remove(PASSWORD_COOKIE_NAME);
		}
	}

	const onCredentialsSubmit = credentialsForm.handleSubmit(async (values) => {
		credentialsForm.clearErrors("root");

		try {
			const result = await loginMutation.mutateAsync({
				username: values.username,
				password: values.password,
			});
			const submitted = {
				username: values.username,
				password: values.password,
				rememberMe: values.rememberMe ?? false,
			};
			if (result.kind === "token") {
				completeLogin(result.token, submitted);
				return;
			}
			submittedRef.current = submitted;
			setTransactionId(result.transactionId);
			setStep("otp");
		} catch (err) {
			if (!axios.isAxiosError(err) && err instanceof Error) {
				credentialsForm.setError("root", { message: err.message });
				return;
			}
			handleAuthError(err, credentialsForm, "Invalid Username or Password");
		}
	});

	const onOtpSubmit = otpForm.handleSubmit(async (values) => {
		otpForm.clearErrors("root");

		let token = "";
		try {
			token = await otpMutation.mutateAsync({
				otp: values.otp,
				transactionId,
			});
		} catch (err) {
			if (!axios.isAxiosError(err) && err instanceof Error) {
				otpForm.setError("root", { message: err.message });
				return;
			}
			handleAuthError(err, otpForm, "Invalid or expired OTP");
			return;
		}

		completeLogin(token, submittedRef.current);
	});

	const isLoading =
		step === "credentials" ? loginMutation.isPending : otpMutation.isPending;

	return (
		<div className={SPLIT_CLASS}>
			<GlyphBackground className={INTRO_CLASS} fontSize={10}>
				<BrandLogo />
				<h2 className={HEADING_CLASS}>WELCOME BACK!</h2>
				<p className={TAGLINE_CLASS}>
					Know how many lectures you can skip and how many you must attend.
				</p>
			</GlyphBackground>
			<section className={PANEL_CLASS}>
				<div className="w-full max-w-[26rem]">
					<BrandLogo className="mb-6 lg:hidden" />
					<h1 className={TITLE_CLASS}>
						{step === "credentials" ? "LOGIN" : "VERIFY OTP"}
					</h1>
					<p className="mt-2 mb-6 text-sm text-[var(--clay-muted)]">
						{step === "credentials"
							? "Use your CyberVidya credentials"
							: "Enter the OTP sent to your registered email"}
					</p>
					{step === "credentials" ? (
						<form onSubmit={onCredentialsSubmit} className={STEP_CLASS}>
							<div>
								<label htmlFor="username" className={LABEL_CLASS}>
									University roll number
								</label>
								<div className={`group ${UNDERLINE_BAR_CLASS}`}>
									<span className={USERNAME_ICON_CLASS}>
										<User size={18} />
									</span>
									<input
										id="username"
										type="text"
										placeholder="20240XXXXXXXXXX"
										autoComplete="username"
										className={USERNAME_INPUT_CLASS}
										{...credentialsForm.register("username")}
									/>
								</div>
								{credentialsForm.formState.errors.username && (
									<p className={ERROR_TEXT_CLASS}>
										{credentialsForm.formState.errors.username.message}
									</p>
								)}
							</div>
							<div>
								<label htmlFor="password" className={LABEL_CLASS}>
									Password
								</label>
								<div className={PASSWORD_FIELD_CLASS}>
									<PasswordInput
										icon={<Lock size={18} />}
										autoComplete="current-password"
										{...credentialsForm.register("password")}
									/>
								</div>
								{credentialsForm.formState.errors.password && (
									<p className={ERROR_TEXT_CLASS}>
										{credentialsForm.formState.errors.password.message}
									</p>
								)}
							</div>
							<div className="flex items-center gap-2">
								<input
									id="remember-me"
									type="checkbox"
									className={CHECKBOX_CLASS}
									{...credentialsForm.register("rememberMe")}
								/>
								<label
									htmlFor="remember-me"
									className="cursor-pointer text-sm font-medium text-[var(--clay-text)] select-none"
								>
									Remember me
								</label>
							</div>

							{credentialsForm.formState.errors.root && (
								<AuthErrorBox
									message={credentialsForm.formState.errors.root.message ?? ""}
									variant="warning"
								/>
							)}

							<Button
								type="submit"
								variant="primary"
								className={SUBMIT_CLASS}
								disabled={isLoading}
							>
								Continue
								{isLoading && <Loader2 size={16} className="animate-spin" />}
							</Button>
						</form>
					) : (
						<form onSubmit={onOtpSubmit} className={STEP_CLASS}>
							<div>
								<label htmlFor="otp" className={LABEL_CLASS}>
									One-time password (OTP)
								</label>
								<div className={OTP_FIELD_CLASS}>
									<Controller
										control={otpForm.control}
										name="otp"
										render={({ field }) => (
											<OtpInput
												value={field.value}
												onChange={field.onChange}
												invalid={!!otpForm.formState.errors.otp}
												autoFocus={canAutoFocus}
											/>
										)}
									/>
								</div>
								{otpForm.formState.errors.otp && (
									<p className={ERROR_TEXT_CLASS}>
										{otpForm.formState.errors.otp.message}
									</p>
								)}
							</div>

							{otpForm.formState.errors.root && (
								<AuthErrorBox
									message={otpForm.formState.errors.root.message ?? ""}
									variant="danger"
								/>
							)}

							<Button
								type="submit"
								variant="primary"
								className={SUBMIT_CLASS}
								disabled={isLoading}
							>
								Verify OTP
								{isLoading && <Loader2 size={16} className="animate-spin" />}
							</Button>
							<RippleButton
								type="button"
								onClick={() => {
									setStep("credentials");
									otpForm.clearErrors("root");
								}}
								className={BACK_CLASS}
							>
								<ArrowLeft size={16} />
								Back to login
							</RippleButton>
						</form>
					)}
					<div className="mt-6 text-center text-[0.8125rem] text-[var(--clay-muted)]">
						<p className="mb-0 flex items-center justify-center gap-1.5 text-xs">
							<ShieldCheck size={14} />
							Not affiliated with KIET or CyberVidya
						</p>
					</div>
				</div>
			</section>
		</div>
	);
}

interface AuthErrorBoxProps {
	message: string;
	variant: "warning" | "danger";
}

function AuthErrorBox({ message, variant }: AuthErrorBoxProps) {
	return (
		<div
			role="alert"
			className={`${CALLOUT_BASE} ${CALLOUT_VARIANTS[variant]} ${ERROR_BOX_CLASS}`}
		>
			<p className="mb-0">{message}</p>
		</div>
	);
}

export default LoginForm;
