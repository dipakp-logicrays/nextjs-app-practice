import { z } from "zod";
import { paginationSchema } from "@/lib/validations/pagination";

const emptyToUndefined = (value: unknown): unknown =>
  value === "" || value === null ? undefined : value;

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_REGEX = /^\+?[\d\s().-]+$/;
const BANK_ACCOUNT_REGEX = /^[\d\s-]+$/;

function isValidCalendarDateString(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const probe = new Date(Date.UTC(year, month - 1, day));

  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

function isNotFutureDate(value: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  return value <= today;
}

function hasDigitCountInRange(min: number, max: number) {
  return (value: string): boolean => {
    const digits = value.replace(/\D/g, "").length;
    return digits >= min && digits <= max;
  };
}

/**
 * Zod schema for creating a new user.
 */
export const createUserSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: z.string().trim().min(1, "Last name is required").max(100),
  dateOfBirth: z
    .string()
    .trim()
    .regex(ISO_DATE_REGEX, "Date of birth must be in YYYY-MM-DD format")
    .refine(isValidCalendarDateString, "Date of birth must be a valid calendar date")
    .refine(isNotFutureDate, "Date of birth cannot be in the future"),
  phoneNumber: z
    .string()
    .trim()
    .regex(PHONE_REGEX, "Phone number contains invalid characters")
    .refine(
      hasDigitCountInRange(7, 15),
      "Phone number must contain between 7 and 15 digits"
    ),
  email: z.string().trim().email("Invalid email address").toLowerCase(),
  bankAccountNumber: z
    .string()
    .trim()
    .regex(
      BANK_ACCOUNT_REGEX,
      "Bank account number may only contain digits, spaces, and hyphens"
    )
    .refine(
      hasDigitCountInRange(8, 20),
      "Bank account number must contain between 8 and 20 digits"
    ),
});

/**
 * Zod schema for partially updating an existing user.
 */
export const updateUserSchema = createUserSchema
  .partial()
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    { message: "At least one field must be provided" }
  );

/**
 * Zod schema for querying users with pagination, search, and sorting.
 */
export const userQuerySchema = paginationSchema.extend({
  sortBy: z.preprocess(
    emptyToUndefined,
    z
      .enum(["id", "firstName", "lastName", "dateOfBirth", "email", "createdAt"])
      .default("createdAt")
  ),
  sortOrder: z.preprocess(
    emptyToUndefined,
    z.enum(["asc", "desc"]).default("desc")
  ),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserQueryParams = z.infer<typeof userQuerySchema>;
