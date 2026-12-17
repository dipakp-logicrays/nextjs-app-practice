"use client";

import { useId, useState, type FormEvent } from "react";
import { Button, Input, Modal } from "@/components/ui";
import { createUserSchema } from "@/lib/validations/user";
import type { UserDto, UserInput } from "@/types/user";

const DIAL_CODES = ["+31", "+1", "+44", "+81", "+91", "+61"] as const;
const SORTED_DIAL_CODES = [...DIAL_CODES].sort((a, b) => b.length - a.length);
const DEFAULT_DIAL_CODE = "+31";

function parsePhoneNumber(phoneNumber: string): {
  dialCode: string;
  localPhone: string;
} {
  const trimmed = phoneNumber.trim();
  if (!trimmed) {
    return { dialCode: DEFAULT_DIAL_CODE, localPhone: "" };
  }

  for (const code of SORTED_DIAL_CODES) {
    if (trimmed === code || trimmed.startsWith(`${code} `)) {
      return {
        dialCode: code,
        localPhone: trimmed.slice(code.length).trimStart(),
      };
    }
  }

  const spacedMatch = /^(\+\d{1,3})\s+(.*)$/.exec(trimmed);
  if (spacedMatch) {
    return { dialCode: spacedMatch[1], localPhone: spacedMatch[2].trimStart() };
  }

  for (const code of SORTED_DIAL_CODES) {
    if (trimmed.startsWith(code)) {
      return {
        dialCode: code,
        localPhone: trimmed.slice(code.length).trimStart(),
      };
    }
  }

  const compactMatch = /^(\+\d{1,3})(.*)$/.exec(trimmed);
  if (compactMatch) {
    return {
      dialCode: compactMatch[1],
      localPhone: compactMatch[2].trimStart(),
    };
  }

  return { dialCode: DEFAULT_DIAL_CODE, localPhone: trimmed };
}

function normalizeDateInput(value: string): string {
  return /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : value;
}

export interface UserFormModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialUser?: UserDto | null;
  isSubmitting?: boolean;
  serverError?: string | null;
  onClose: () => void;
  onSubmit: (values: UserInput) => Promise<void> | void;
}

type FieldErrors = Partial<Record<keyof UserInput, string>>;

interface FormState {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  dialCode: string;
  localPhone: string;
  bankAccountNumber: string;
}

const FIELD_ERROR_MAP: Partial<Record<keyof FormState, keyof UserInput>> = {
  firstName: "firstName",
  lastName: "lastName",
  dateOfBirth: "dateOfBirth",
  email: "email",
  localPhone: "phoneNumber",
  bankAccountNumber: "bankAccountNumber",
};

function buildInitialFormState(
  mode: "create" | "edit",
  initialUser?: UserDto | null,
): FormState {
  if (mode === "edit" && initialUser) {
    const parsedPhone = parsePhoneNumber(initialUser.phoneNumber);
    return {
      firstName: initialUser.firstName,
      lastName: initialUser.lastName,
      dateOfBirth: normalizeDateInput(initialUser.dateOfBirth),
      email: initialUser.email,
      dialCode: parsedPhone.dialCode,
      localPhone: parsedPhone.localPhone,
      bankAccountNumber: initialUser.bankAccountNumber,
    };
  }

  return {
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    email: "",
    dialCode: DEFAULT_DIAL_CODE,
    localPhone: "",
    bankAccountNumber: "",
  };
}

interface UserFormFieldsProps {
  mode: "create" | "edit";
  initialUser?: UserDto | null;
  isSubmitting: boolean;
  serverError?: string | null;
  onClose: () => void;
  onSubmit: (values: UserInput) => Promise<void> | void;
}

function UserFormFields({
  mode,
  initialUser,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}: UserFormFieldsProps) {
  const phoneInputId = useId();
  const [formState, setFormState] = useState<FormState>(() =>
    buildInitialFormState(mode, initialUser),
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  const dialCodeOptions = DIAL_CODES.includes(
    formState.dialCode as (typeof DIAL_CODES)[number],
  )
    ? DIAL_CODES
    : [...DIAL_CODES, formState.dialCode];

  const updateField = <K extends keyof FormState>(
    field: K,
    value: FormState[K],
  ) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    const errorKey = FIELD_ERROR_MAP[field];
    if (errorKey && errors[errorKey]) {
      setErrors((prev) => ({ ...prev, [errorKey]: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedLocal = formState.localPhone.trim();
    const phoneNumber = trimmedLocal
      ? trimmedLocal.startsWith("+")
        ? trimmedLocal
        : `${formState.dialCode} ${trimmedLocal}`
      : "";

    const candidate: UserInput = {
      firstName: formState.firstName,
      lastName: formState.lastName,
      dateOfBirth: formState.dateOfBirth,
      email: formState.email,
      phoneNumber,
      bankAccountNumber: formState.bankAccountNumber,
    };

    const parsed = createUserSchema.safeParse(candidate);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof UserInput | undefined;
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    void onSubmit(parsed.data);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError ? (
        <div
          role="alert"
          className="border-danger-200 bg-danger-50 text-body-2 text-danger-700 rounded-lg border px-3 py-2"
        >
          {serverError}
        </div>
      ) : null}

      <Input
        label="First Name"
        value={formState.firstName}
        onChange={(e) => updateField("firstName", e.target.value)}
        error={errors.firstName}
        disabled={isSubmitting}
      />

      <Input
        label="Last Name"
        value={formState.lastName}
        onChange={(e) => updateField("lastName", e.target.value)}
        error={errors.lastName}
        disabled={isSubmitting}
      />

      <Input
        label="Date of Birth"
        type="date"
        value={formState.dateOfBirth}
        onChange={(e) => updateField("dateOfBirth", e.target.value)}
        error={errors.dateOfBirth}
        disabled={isSubmitting}
      />

      <Input
        label="E-mail"
        type="email"
        value={formState.email}
        onChange={(e) => updateField("email", e.target.value)}
        error={errors.email}
        disabled={isSubmitting}
      />

      <div>
        <label
          htmlFor={phoneInputId}
          className="text-subtitle-2 mb-1.5 block text-neutral-700"
        >
          Phone Number
        </label>
        <div className="flex items-start gap-2">
          <select
            aria-label="Country code"
            value={formState.dialCode}
            onChange={(e) => updateField("dialCode", e.target.value)}
            disabled={isSubmitting}
            className="text-body-2 border-neutral-300 bg-surface focus:border-primary-500 focus:ring-primary-500/20 rounded-lg border px-2.5 py-2 text-neutral-900 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500"
          >
            {dialCodeOptions.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <Input
            id={phoneInputId}
            type="tel"
            value={formState.localPhone}
            onChange={(e) => updateField("localPhone", e.target.value)}
            error={errors.phoneNumber}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <Input
        label="Bank Account Number"
        value={formState.bankAccountNumber}
        onChange={(e) => updateField("bankAccountNumber", e.target.value)}
        error={errors.bankAccountNumber}
        disabled={isSubmitting}
      />

      <div className="border-border -mx-6 -mb-4 flex items-center justify-end gap-3 border-t px-6 py-4">
        <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
          Discard
        </Button>
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {mode === "create" ? "Create" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

/** Modal dialog for creating or editing a user with Zod field validation. */
export function UserFormModal({
  isOpen,
  mode,
  initialUser,
  isSubmitting = false,
  serverError = null,
  onClose,
  onSubmit,
}: UserFormModalProps) {
  const formKey = `${mode}-${
    initialUser
      ? `${initialUser.id}-${initialUser.firstName}-${initialUser.lastName}-${initialUser.dateOfBirth}-${initialUser.email}-${initialUser.phoneNumber}-${initialUser.bankAccountNumber}`
      : "empty"
  }`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "create" ? "Create User" : "Edit User"}
    >
      <UserFormFields
        key={formKey}
        mode={mode}
        initialUser={initialUser}
        isSubmitting={isSubmitting}
        serverError={serverError}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </Modal>
  );
}
