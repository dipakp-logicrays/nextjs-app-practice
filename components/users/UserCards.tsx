"use client";

import type { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  formatBankAccountNumber,
  formatDateDDMMYYYY,
  formatPhoneNumber,
} from "@/lib/utils/formatters";
import type { SortOrder, UserDto, UserSortField } from "@/types/user";

export interface UserCardsProps {
  users: UserDto[];
  isLoading?: boolean;
  startIndex?: number;
  sortBy?: UserSortField;
  sortOrder?: SortOrder;
  onSort?: (field: UserSortField) => void;
  onEdit: (user: UserDto) => void;
  onDelete: (user: UserDto) => void;
}

const SKELETON_CARD_COUNT = 3;

function UserCardsSkeleton() {
  return (
    <div
      className="flex flex-col gap-3 md:hidden"
      aria-busy="true"
      aria-label="Loading users"
    >
      <span className="sr-only" role="status">
        Loading users...
      </span>
      {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
        <div
          key={index}
          data-testid="user-card-skeleton"
          className="border-border bg-surface animate-pulse rounded-xl border p-4 shadow-xs"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="h-3 w-8 rounded bg-neutral-200" />
              <div className="h-5 w-36 rounded bg-neutral-200" />
            </div>
            <div className="flex gap-2">
              <div className="h-8 w-8 rounded-lg bg-neutral-200" />
              <div className="h-8 w-8 rounded-lg bg-neutral-200" />
            </div>
          </div>
          <div className="mt-3 space-y-2 border-t border-neutral-100 pt-3">
            <div className="h-4 w-full rounded bg-neutral-200" />
            <div className="h-4 w-5/6 rounded bg-neutral-200" />
            <div className="h-4 w-2/3 rounded bg-neutral-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface UserCardProps {
  user: UserDto;
  rowNumber: number;
  onEdit: (user: UserDto) => void;
  onDelete: (user: UserDto) => void;
}

interface CardField {
  label: string;
  value: ReactNode;
  valueClassName?: string;
}

function UserCard({ user, rowNumber, onEdit, onDelete }: UserCardProps) {
  const fullName = `${user.firstName} ${user.lastName}`.trim();
  const fields: readonly CardField[] = [
    { label: "Date of Birth", value: formatDateDDMMYYYY(user.dateOfBirth) },
    { label: "Phone Number", value: formatPhoneNumber(user.phoneNumber) },
    {
      label: "Email",
      valueClassName: "truncate",
      value: (
        <a
          href={`mailto:${user.email}`}
          className="text-primary-600 hover:underline"
        >
          {user.email}
        </a>
      ),
    },
    {
      label: "B A N",
      valueClassName: "font-mono text-neutral-700",
      value: formatBankAccountNumber(user.bankAccountNumber),
    },
  ];

  return (
    <article className="border-border bg-surface rounded-xl border p-4 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-caption font-medium text-neutral-400">
            #{rowNumber}
          </span>
          <h2 className="text-subtitle-1 font-semibold text-neutral-900">
            {fullName}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="warning"
            size="sm"
            aria-label={`Edit ${fullName}`}
            onClick={() => onEdit(user)}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="danger"
            size="sm"
            aria-label={`Delete ${fullName}`}
            onClick={() => onDelete(user)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-1 gap-2 border-t border-neutral-100 pt-3">
        {fields.map(({ label, value, valueClassName }) => (
          <div key={label} className="flex items-center justify-between gap-2">
            <dt className="text-caption text-neutral-500">{label}</dt>
            <dd
              className={
                valueClassName
                  ? `text-body-2 ${valueClassName}`
                  : "text-body-2 text-neutral-700"
              }
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

/** Mobile card list displaying user records with mailto links and row actions. */
export function UserCards({
  users,
  isLoading = false,
  startIndex = 0,
  onEdit,
  onDelete,
}: UserCardsProps) {
  if (isLoading) {
    return <UserCardsSkeleton />;
  }

  if (users.length === 0) {
    return (
      <div className="border-border bg-surface rounded-xl border p-6 text-center shadow-xs md:hidden">
        <p className="text-body-2 text-neutral-500">No users found.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 md:hidden">
      {users.map((user, index) => (
        <UserCard
          key={user.id}
          user={user}
          rowNumber={startIndex + index + 1}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
