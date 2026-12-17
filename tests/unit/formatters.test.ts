import { describe, expect, it } from "vitest";
import {
  formatBankAccountNumber,
  formatDateDDMMYYYY,
  formatPhoneNumber,
} from "@/lib/utils/formatters";

describe("formatters", () => {
  it("formats valid Date and ISO date strings as DD.MM.YYYY", () => {
    expect(formatDateDDMMYYYY(new Date(1964, 6, 17))).toBe("17.07.1964");
    expect(formatDateDDMMYYYY("1964-07-17")).toBe("17.07.1964");
    expect(formatDateDDMMYYYY("2001-01-05T12:30:00.000Z")).toBe("05.01.2001");
  });

  it("returns fallback string when date input is invalid", () => {
    expect(formatDateDDMMYYYY("")).toBe("-");
    expect(formatDateDDMMYYYY("not-a-date")).toBe("-");
    expect(formatDateDDMMYYYY("2024-02-31")).toBe("-");
    expect(formatDateDDMMYYYY("2024-13-01")).toBe("-");
    expect(formatDateDDMMYYYY(new Date("invalid"))).toBe("-");
    expect(formatDateDDMMYYYY(null)).toBe("-");
    expect(formatDateDDMMYYYY(undefined)).toBe("-");
  });

  it("formats 10-digit bank account numbers into hyphenated display groups", () => {
    expect(formatBankAccountNumber("1234567890")).toBe("1-23-45-67-890");
    expect(formatBankAccountNumber("1-23-45-67-890")).toBe("1-23-45-67-890");
    expect(formatBankAccountNumber(" 123 456 7890 ")).toBe("1-23-45-67-890");
    expect(formatBankAccountNumber("")).toBe("-");
    expect(formatBankAccountNumber(null)).toBe("-");
  });

  it("formats phone numbers cleanly and returns fallback on empty or invalid input", () => {
    expect(formatPhoneNumber("5551234567")).toBe("(555) 123-4567");
    expect(formatPhoneNumber("555-123-4567")).toBe("(555) 123-4567");
    expect(formatPhoneNumber("+1 555 123 4567")).toBe("+1 (555) 123-4567");
    expect(formatPhoneNumber("+44  7911   123456")).toBe("+44 7911 123456");
    expect(formatPhoneNumber("")).toBe("-");
    expect(formatPhoneNumber("   ")).toBe("-");
    expect(formatPhoneNumber("abc")).toBe("-");
    expect(formatPhoneNumber("123")).toBe("-");
    expect(formatPhoneNumber(null)).toBe("-");
    expect(formatPhoneNumber(undefined)).toBe("-");
  });
});
