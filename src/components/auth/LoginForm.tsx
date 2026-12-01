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
	getApiMode,
	PASSWORD_COOKIE_NAME,
	REMEMBER_ME_COOKIE_NAME,
	STUDENT_ID_COOKIE_NAME,
	USERNAME_COOKIE_NAME,
} from "../../types/constants";
import InstallExtensionPage from "../docs/InstallExtensionPage";
import BrandLogo from "../ui/BrandLogo";
import Button from "../ui/Button";
import { GlyphBackground } from "../ui/GlyphBackground";
import OtpInput from "../ui/OtpInput";
import PasswordInput from "../ui/PasswordInput";
import RippleButton from "../ui/RippleButton";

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
	const apiMode = getApiMode();
	const [isExtensionError, setIsExtensionError] = useState<boolean>(false);
	const [showInstallPage, setShowInstallPage] = useState<boolean>(false);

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
			if (apiMode === "live") {
				form.setError("root", {
					message: "Please Update the Extension to the latest version 3.6!",
				});
				setIsExtensionError(true);
			} else {
				form.setError("root", {
					message:
						serverReason ||
						"Access forbidden. Please check your credentials or try again.",
				});
				setIsExtensionError(false);
			}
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
		setIsExtensionError(false);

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
		setIsExtensionError(false);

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

	if (showInstallPage) {
		return <InstallExtensionPage onBack={() => setShowInstallPage(false)} />;
	}

	const isLoading =
		step === "credentials" ? loginMutation.isPending : otpMutation.isPending;

	return (
		<div className="auth-split fade-in">
			<GlyphBackground className="auth-split__intro" fontSize={10}>
				<BrandLogo />
				<h2 className="auth-split__heading">WELCOME BACK!</h2>
				<p className="auth-split__tagline">
					Know how many lectures you can skip and how many you must attend.
				</p>
			</GlyphBackground>
			<section className="auth-split__panel">
				<div className="auth-split__form">
					<BrandLogo className="auth-split__mobile-logo" />
					<h1 className="auth-split__title">
						{step === "credentials" ? "LOGIN" : "VERIFY OTP"}
					</h1>
					<p className="auth-split__sub">
						{step === "credentials"
							? "Use your CyberVidya credentials"
							: "Enter the OTP sent to your registered email"}
					</p>
					{step === "credentials" ? (
						<form
							onSubmit={onCredentialsSubmit}
							className="auth-step flex flex-col gap-5"
						>
							<div>
								<label htmlFor="username" className="form-label-brutal">
									University roll number
								</label>
								<div className="form-field">
									<span className="form-field__icon">
										<User size={18} />
									</span>
									<input
										id="username"
										type="text"
										placeholder="20240XXXXXXXXXX"
										autoComplete="username"
										className="form-control-brutal form-control-brutal--with-icon-start"
										{...credentialsForm.register("username")}
									/>
								</div>
								{credentialsForm.formState.errors.username && (
									<p className="form-error">
										{credentialsForm.formState.errors.username.message}
									</p>
								)}
							</div>
							<div>
								<label htmlFor="password" className="form-label-brutal">
									Password
								</label>
								<PasswordInput
									icon={<Lock size={18} />}
									autoComplete="current-password"
									{...credentialsForm.register("password")}
								/>
								{credentialsForm.formState.errors.password && (
									<p className="form-error">
										{credentialsForm.formState.errors.password.message}
									</p>
								)}
							</div>
							<div className="flex items-center gap-2">
								<input
									id="remember-me"
									type="checkbox"
									className="auth-checkbox"
									{...credentialsForm.register("rememberMe")}
								/>
								<label htmlFor="remember-me" className="auth-check-label">
									Remember me
								</label>
							</div>

							{credentialsForm.formState.errors.root && (
								<AuthErrorBox
									message={credentialsForm.formState.errors.root.message ?? ""}
									isExtensionError={isExtensionError}
									onViewGuide={() => setShowInstallPage(true)}
									variant="warning"
								/>
							)}

							<Button type="submit" variant="primary" disabled={isLoading}>
								Continue
								{isLoading && <Loader2 size={16} className="animate-spin" />}
							</Button>
						</form>
					) : (
						<form
							onSubmit={onOtpSubmit}
							className="auth-step flex flex-col gap-5"
						>
							<div>
								<label htmlFor="otp" className="form-label-brutal">
									One-time password (OTP)
								</label>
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
								{otpForm.formState.errors.otp && (
									<p className="form-error">
										{otpForm.formState.errors.otp.message}
									</p>
								)}
							</div>

							{otpForm.formState.errors.root && (
								<AuthErrorBox
									message={otpForm.formState.errors.root.message ?? ""}
									isExtensionError={isExtensionError}
									onViewGuide={() => setShowInstallPage(true)}
									variant="danger"
								/>
							)}

							<Button type="submit" variant="primary" disabled={isLoading}>
								Verify OTP
								{isLoading && <Loader2 size={16} className="animate-spin" />}
							</Button>
							<RippleButton
								type="button"
								onClick={() => {
									setStep("credentials");
									otpForm.clearErrors("root");
									setIsExtensionError(false);
								}}
								className="auth-back"
							>
								<ArrowLeft size={16} />
								Back to login
							</RippleButton>
						</form>
					)}
					<div className="auth-split__footer">
						<p className="auth-card__notice mb-0">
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
	isExtensionError: boolean;
	onViewGuide: () => void;
	variant: "warning" | "danger";
}

function AuthErrorBox({
	message,
	isExtensionError,
	onViewGuide,
	variant,
}: AuthErrorBoxProps) {
	return (
		<div
			role="alert"
			className={`auth-error relative alert-callout alert-callout--${variant}`}
		>
			{isExtensionError && (
				<span
					className="badge-attendance badge-attendance--absent badge-attendance--sm absolute rounded-full"
					style={{ top: "-0.75rem", right: "-0.75rem" }}
				>
					New
				</span>
			)}
			<p className="mb-0">{message}</p>
			{isExtensionError && (
				<RippleButton
					type="button"
					onClick={onViewGuide}
					className="auth-back mt-2"
				>
					View extension installation guide →
				</RippleButton>
			)}
		</div>
	);
}

export default LoginForm;
