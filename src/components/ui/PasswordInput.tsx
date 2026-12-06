import { Eye, EyeOff } from "lucide-react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { forwardRef, useState } from "react";
import { cn } from "../../lib/utils";
import { buttonVariants } from "./Button";
import {
	FORM_CONTROL_CLASS,
	FORM_FIELD_CLASS,
	FORM_FIELD_ICON_CLASS,
} from "./formStyles";
import RippleButton from "./RippleButton";

interface PasswordInputProps
	extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
	icon?: ReactNode;
}

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
	({ id = "password", className, icon, ...rest }, ref) => {
		const [isPasswordVisible, togglePasswordVisibility] =
			useState<boolean>(false);

		return (
			<div className={cn(FORM_FIELD_CLASS, "flex items-center")}>
				{icon && <span className={FORM_FIELD_ICON_CLASS}>{icon}</span>}
				<input
					id={id}
					type={isPasswordVisible ? "text" : "password"}
					ref={ref}
					className={cn(
						FORM_CONTROL_CLASS,
						"pr-11 [.auth-split_&]:pr-10",
						icon && "pl-10 [.auth-split_&]:pl-7",
						className,
					)}
					{...rest}
				/>
				<RippleButton
					type="button"
					onClick={() => togglePasswordVisibility(!isPasswordVisible)}
					className={cn(
						buttonVariants({ variant: "plain" }),
						"absolute end-0 top-1/2 me-4 -translate-y-1/2",
					)}
					aria-label={isPasswordVisible ? "Hide password" : "Show password"}
					aria-pressed={isPasswordVisible}
				>
					{isPasswordVisible ? <Eye size={18} /> : <EyeOff size={18} />}
				</RippleButton>
			</div>
		);
	},
);

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
