import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { UserFormModal } from "@/components/users/UserFormModal";

describe("UserFormModal", () => {
  it("validates required fields and shows field errors on invalid submit in UserFormModal", () => {
    const onSubmit = vi.fn();
    const onClose = vi.fn();

    render(
      <UserFormModal
        isOpen={true}
        mode="create"
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByLabelText("First Name")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Last Name")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Date of Birth")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("E-mail")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Phone Number")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Bank Account Number")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByText("First name is required")).toBeInTheDocument();
    expect(screen.getByText("Last name is required")).toBeInTheDocument();
    expect(
      screen.getByText("Date of birth must be in YYYY-MM-DD format"),
    ).toBeInTheDocument();
    expect(screen.getByText("Invalid email address")).toBeInTheDocument();
  });

  it("submits combined country code and user form fields in create mode", () => {
    const onSubmit = vi.fn();
    const onClose = vi.fn();

    render(
      <UserFormModal
        isOpen={true}
        mode="create"
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Ada" },
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Lovelace" },
    });
    fireEvent.change(screen.getByLabelText("Date of Birth"), {
      target: { value: "1992-12-10" },
    });
    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "Ada@Example.com" },
    });
    fireEvent.change(screen.getByLabelText("Country code"), {
      target: { value: "+44" },
    });
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "7700900123" },
    });
    fireEvent.change(screen.getByLabelText("Bank Account Number"), {
      target: { value: "1234567890" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1992-12-10",
      email: "ada@example.com",
      phoneNumber: "+44 7700900123",
      bankAccountNumber: "1234567890",
    });

    // Avoid prepending dial code if local phone already starts with '+'
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "+33 612345678" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(onSubmit).toHaveBeenLastCalledWith({
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1992-12-10",
      email: "ada@example.com",
      phoneNumber: "+33 612345678",
      bankAccountNumber: "1234567890",
    });

    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("pre-populates existing user values and submits updates in edit mode", () => {
    const onSubmit = vi.fn();
    const onClose = vi.fn();

    const existingUser = {
      id: 42,
      firstName: "Grace",
      lastName: "Hopper",
      dateOfBirth: "1985-12-09",
      email: "grace@example.com",
      phoneNumber: "+49 1512345678",
      bankAccountNumber: "9988776655",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };

    const { rerender } = render(
      <UserFormModal
        isOpen={true}
        mode="edit"
        initialUser={existingUser}
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    );

    expect(
      screen.getByRole("dialog", { name: "Edit User" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("First Name")).toHaveValue("Grace");
    expect(screen.getByLabelText("Last Name")).toHaveValue("Hopper");
    expect(screen.getByLabelText("Date of Birth")).toHaveValue("1985-12-09");
    expect(screen.getByLabelText("E-mail")).toHaveValue("grace@example.com");
    expect(screen.getByLabelText("Country code")).toHaveValue("+49");
    expect(screen.getByLabelText("Phone Number")).toHaveValue("1512345678");
    expect(screen.getByLabelText("Bank Account Number")).toHaveValue(
      "9988776655",
    );

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Grace Murray" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      firstName: "Grace Murray",
      lastName: "Hopper",
      dateOfBirth: "1985-12-09",
      email: "grace@example.com",
      phoneNumber: "+49 1512345678",
      bankAccountNumber: "9988776655",
    });

    // Switching to create mode resets form inputs and clears stale state
    rerender(
      <UserFormModal
        isOpen={true}
        mode="create"
        initialUser={null}
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.getByLabelText("First Name")).toHaveValue("");
    expect(screen.getByLabelText("Country code")).toHaveValue("+31");
    expect(screen.getByLabelText("Phone Number")).toHaveValue("");
  });

  it("displays server error message when UserFormModal submission fails", () => {
    const onSubmit = vi.fn();
    const onClose = vi.fn();

    const { rerender } = render(
      <UserFormModal
        isOpen={true}
        mode="create"
        serverError="A user with this email already exists"
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("A user with this email already exists");

    rerender(
      <UserFormModal
        isOpen={true}
        mode="create"
        isSubmitting={true}
        serverError={null}
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByRole("button", { name: "Create" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Discard" })).toBeDisabled();
  });
});
