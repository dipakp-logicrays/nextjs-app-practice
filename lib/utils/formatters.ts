const FALLBACK_VALUE = "-";

function normalizeInput(value: string | null | undefined): string | null {
  if (value == null) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function formatDateParts(year: number, month: number, day: number): string {
  return `${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}.${year}`;
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

/** Format a valid Date or ISO date string as DD.MM.YYYY, returning "-" if invalid. */
export function formatDateDDMMYYYY(
  input: Date | string | null | undefined,
): string {
  if (input == null) {
    return FALLBACK_VALUE;
  }

  if (typeof input === "string") {
    const trimmed = normalizeInput(input);
    if (!trimmed) {
      return FALLBACK_VALUE;
    }

    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(trimmed);
    if (isoMatch) {
      const year = Number(isoMatch[1]);
      const month = Number(isoMatch[2]);
      const day = Number(isoMatch[3]);
      return isValidCalendarDate(year, month, day)
        ? formatDateParts(year, month, day)
        : FALLBACK_VALUE;
    }
  }

  const parsed = typeof input === "string" ? new Date(input.trim()) : input;
  if (Number.isNaN(parsed.getTime())) {
    return FALLBACK_VALUE;
  }

  return formatDateParts(
    parsed.getFullYear(),
    parsed.getMonth() + 1,
    parsed.getDate(),
  );
}

/** Format a 10-digit bank account number as 1-23-45-67-890. */
export function formatBankAccountNumber(
  value: string | null | undefined,
): string {
  const trimmed = normalizeInput(value);
  if (!trimmed) {
    return FALLBACK_VALUE;
  }

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) {
    return `${digits.slice(0, 1)}-${digits.slice(1, 3)}-${digits.slice(3, 5)}-${digits.slice(5, 7)}-${digits.slice(7, 10)}`;
  }

  return trimmed;
}

/** Format a phone number cleanly, returning "-" on empty or invalid input. */
export function formatPhoneNumber(value: string | null | undefined): string {
  const trimmed = normalizeInput(value);
  if (!trimmed || !/^\+?[\d\s().-]+$/.test(trimmed)) {
    return FALLBACK_VALUE;
  }

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return FALLBACK_VALUE;
  }

  if (digits.length === 10 && !trimmed.startsWith("+")) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  if (digits.length === 11 && digits.startsWith("1")) {
    return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }

  return trimmed.replace(/\s+/g, " ");
}
