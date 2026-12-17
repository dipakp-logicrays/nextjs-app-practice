/** Customer record returned by API and UI layers. */
export interface Customer {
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

/** Input payload for creating or updating a customer. */
export type CustomerInput = Omit<Customer, "id" | "createdAt" | "updatedAt">;
