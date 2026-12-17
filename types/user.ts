/** Serialized user record returned by API and UI layers (excludes sensitive credentials). */
export interface UserDto {
  id: number | string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phoneNumber: string;
  email: string;
  bankAccountNumber: string;
  createdAt: string;
  updatedAt: string;
}

/** Input payload for creating or updating a user. */
export type UserInput = Omit<UserDto, "id" | "createdAt" | "updatedAt">;
