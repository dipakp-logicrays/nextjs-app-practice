"use client";

import { Button, Modal } from "@/components/ui";
import type { UserDto } from "@/types/user";

export interface DeleteUserModalProps {
  isOpen: boolean;
  user: UserDto | null;
  isDeleting?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: (user: UserDto) => Promise<void> | void;
}

/** Confirmation modal dialog for deleting an existing user. */
export function DeleteUserModal({
  isOpen,
  user,
  isDeleting = false,
  error = null,
  onClose,
  onConfirm,
}: DeleteUserModalProps) {
  if (!isOpen || !user) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete User"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isDeleting}>
            No
          </Button>
          <Button
            variant="warning"
            isLoading={isDeleting}
            onClick={() => void onConfirm(user)}
          >
            Yes
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-body-2 text-neutral-700">
          Do you want to delete {user.firstName} {user.lastName}&apos;s
          information?
        </p>

        {error ? (
          <div
            role="alert"
            className="border-danger-200 bg-danger-50 text-body-2 text-danger-700 rounded-lg border px-3 py-2"
          >
            {error}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
