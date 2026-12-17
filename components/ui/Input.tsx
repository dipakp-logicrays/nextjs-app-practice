"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  leadingIcon?: ReactNode;
  helperText?: string;
  error?: string;
}

/** Accessible text input primitive with optional label, leading icon, helper text, and error state. */
export function Input({
  id,
  label,
  leadingIcon,
  helperText,
  error,
  className,
  "aria-describedby": ariaDescribedBy,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const descriptionIds = [
    ariaDescribedBy,
    error ? errorId : helperText ? helperId : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="w-full">
      {label ? (
        <label
          htmlFor={inputId}
          className="text-subtitle-2 mb-1.5 block text-neutral-700"
        >
          {label}
        </label>
      ) : null}

      <div className="relative">
        {leadingIcon ? (
          <span
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-400"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        ) : null}

        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={descriptionIds || undefined}
          className={cn(
            "text-body-2 w-full rounded-lg border bg-surface px-3 py-2 text-neutral-900 placeholder:text-neutral-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500",
            leadingIcon ? "pl-10" : undefined,
            error
              ? "border-danger-500 focus:border-danger-500 focus:ring-danger-500/20"
              : "border-neutral-300 focus:border-primary-500 focus:ring-primary-500/20",
            className,
          )}
          {...props}
        />
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-caption text-danger-600 mt-1.5">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-caption text-neutral-500 mt-1.5">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
