"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  formatBankAccountNumber,
  formatDateDDMMYYYY,
  formatPhoneNumber,
} from "@/lib/utils/formatters";
import type { SortOrder, UserDto, UserSortField } from "@/types/user";

export interface UserTableProps {
  users: UserDto[];
  isLoading?: boolean;
  startIndex?: number;
  sortBy?: UserSortField;
  sortOrder?: SortOrder;
  onSort?: (field: UserSortField) => void;
  onEdit: (user: UserDto) => void;
  onDelete: (user: UserDto) => void;
}

interface TableColumn {
  label: string;
  sortField?: UserSortField;
}

const COLUMNS: readonly TableColumn[] = [
  { label: "#" },
  { label: "First Name", sortField: "firstName" },
  { label: "Last Name", sortField: "lastName" },
  { label: "Date of Birth", sortField: "dateOfBirth" },
  { label: "Phone Number" },
  { label: "Email" },
  { label: "B A N" },
  { label: "Actions" },
];

function getAriaSort(
  sortField: UserSortField,
  sortBy?: UserSortField,
  sortOrder?: SortOrder,
): "ascending" | "descending" | "none" {
  if (sortBy !== sortField) {
    return "none";
  }

  return sortOrder === "desc" ? "descending" : "ascending";
}

function renderSortIcon(
  sortField: UserSortField,
  sortBy?: UserSortField,
  sortOrder?: SortOrder,
) {
  if (sortBy !== sortField) {
    return <ArrowUpDown className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />;
  }

  return sortOrder === "desc" ? (
    <ArrowDown className="text-primary-600 h-3.5 w-3.5" aria-hidden="true" />
  ) : (
    <ArrowUp className="text-primary-600 h-3.5 w-3.5" aria-hidden="true" />
  );
}

const SKELETON_ROW_COUNT = 5;

function UserTableSkeletonRows() {
  return (
    <>
      {Array.from({ length: SKELETON_ROW_COUNT }, (_, rowIndex) => (
        <tr
          key={rowIndex}
          data-testid="user-table-skeleton-row"
          className="animate-pulse"
        >
          {COLUMNS.map((column, colIndex) => (
            <td key={column.label} className="px-6 py-4">
              {rowIndex === 0 && colIndex === 0 ? (
                <span className="sr-only" role="status">
                  Loading users...
                </span>
              ) : null}
              <div className="h-4 w-full max-w-28 rounded bg-neutral-200" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function UserTableHeader({
  sortBy,
  sortOrder,
  onSort,
}: Pick<UserTableProps, "sortBy" | "sortOrder" | "onSort">) {
  return (
    <thead className="border-border bg-neutral-50 border-b">
      <tr>
        {COLUMNS.map(({ label, sortField }) => {
          if (!sortField) {
            return (
              <th
                key={label}
                scope="col"
                className="text-overline px-6 py-3.5 text-neutral-500"
              >
                {label}
              </th>
            );
          }

          return (
            <th
              key={label}
              scope="col"
              aria-sort={getAriaSort(sortField, sortBy, sortOrder)}
              className="text-overline px-6 py-3.5 text-neutral-500"
            >
              <button
                type="button"
                onClick={() => onSort?.(sortField)}
                className="inline-flex items-center gap-1.5 rounded-sm uppercase tracking-wider transition-colors hover:text-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                <span>{label}</span>
                {renderSortIcon(sortField, sortBy, sortOrder)}
              </button>
            </th>
          );
        })}
      </tr>
    </thead>
  );
}

interface UserTableRowProps {
  user: UserDto;
  rowNumber: number;
  onEdit: (user: UserDto) => void;
  onDelete: (user: UserDto) => void;
}

function UserTableRow({
  user,
  rowNumber,
  onEdit,
  onDelete,
}: UserTableRowProps) {
  const fullName = `${user.firstName} ${user.lastName}`.trim();

  return (
    <tr className="hover:bg-neutral-50/75">
      <td className="text-body-2 px-6 py-4 text-neutral-500">{rowNumber}</td>
      <td className="text-body-2 px-6 py-4 font-medium text-neutral-900">
        {user.firstName}
      </td>
      <td className="text-body-2 px-6 py-4 font-medium text-neutral-900">
        {user.lastName}
      </td>
      <td className="text-body-2 px-6 py-4 text-neutral-600">
        {formatDateDDMMYYYY(user.dateOfBirth)}
      </td>
      <td className="text-body-2 px-6 py-4 text-neutral-600">
        {formatPhoneNumber(user.phoneNumber)}
      </td>
      <td className="text-body-2 px-6 py-4 text-neutral-600">{user.email}</td>
      <td className="text-body-2 px-6 py-4 font-mono text-neutral-700">
        {formatBankAccountNumber(user.bankAccountNumber)}
      </td>
      <td className="px-6 py-4">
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
      </td>
    </tr>
  );
}

/** Desktop data table displaying paginated users with formatted fields and row actions. */
export function UserTable({
  users,
  isLoading = false,
  startIndex = 0,
  sortBy,
  sortOrder,
  onSort,
  onEdit,
  onDelete,
}: UserTableProps) {
  return (
    <div className="border-border bg-surface hidden overflow-hidden rounded-xl border shadow-xs md:block">
      <div className="overflow-x-auto">
        <table
          aria-busy={isLoading || undefined}
          className="w-full border-collapse text-left"
        >
          <UserTableHeader
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={onSort}
          />
          <tbody className="divide-border divide-y">
            {isLoading ? (
              <UserTableSkeletonRows />
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan={COLUMNS.length}
                  className="text-body-2 px-6 py-12 text-center text-neutral-500"
                >
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user, index) => (
                <UserTableRow
                  key={user.id}
                  user={user}
                  rowNumber={startIndex + index + 1}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
