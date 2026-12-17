import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeleteUserModal } from "@/components/users/DeleteUserModal";
import type { UserDto } from "@/types/user";

const SAMPLE_USER: UserDto = {
  id: 7,
  firstName: "Ada",
  lastName: "Lovelace",
  dateOfBirth: "1992-12-10",
  phoneNumber: "+44 7700900123",
  email: "ada@example.com",
  bankAccountNumber: "1234567890",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("DeleteUserModal", () => {
  it("renders DeleteUserModal confirmation text and triggers onConfirm or onClose", () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();

    const { rerender } = render(
      <DeleteUserModal
        isOpen={false}
        user={SAMPLE_USER}
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <DeleteUserModal
        isOpen={true}
        user={SAMPLE_USER}
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    );

    expect(
      screen.getByRole("dialog", { name: "Delete User" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Do you want to delete Ada Lovelace's information?"),
    ).toBeInTheDocument();

    const yesButton = screen.getByRole("button", { name: "Yes" });
    const noButton = screen.getByRole("button", { name: "No" });

    expect(yesButton).toHaveClass("bg-warning-500");
    expect(noButton).toHaveClass("bg-transparent");

    fireEvent.click(yesButton);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledWith(SAMPLE_USER);

    fireEvent.click(noButton);
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <DeleteUserModal
        isOpen={true}
        user={SAMPLE_USER}
        isDeleting={true}
        error="Failed to delete user"
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Failed to delete user");
    expect(screen.getByRole("button", { name: "Yes" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Yes" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByRole("button", { name: "No" })).toBeDisabled();
  });
});
