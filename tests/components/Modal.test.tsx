import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Modal } from "@/components/ui/Modal";

describe("Modal", () => {
  it("closes Modal when clicking close button, backdrop, or pressing Escape", () => {
    const onClose = vi.fn();

    const { rerender } = render(
      <Modal
        isOpen={false}
        onClose={onClose}
        title="Delete Customer"
        footer={<button type="button">Confirm</button>}
      >
        <p>Are you sure you want to delete this customer?</p>
      </Modal>,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <Modal
        isOpen={true}
        onClose={onClose}
        title="Delete Customer"
        footer={<button type="button">Confirm</button>}
      >
        <p>Are you sure you want to delete this customer?</p>
      </Modal>,
    );

    const dialog = screen.getByRole("dialog", { name: "Delete Customer" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(
      screen.getByText("Are you sure you want to delete this customer?"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeInTheDocument();

    // Clicking inside dialog content should not close the modal
    fireEvent.click(
      screen.getByText("Are you sure you want to delete this customer?"),
    );
    expect(onClose).not.toHaveBeenCalled();

    // Clicking close button closes modal
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);

    // Clicking backdrop closes modal
    fireEvent.click(screen.getByTestId("modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(2);

    // Pressing Escape closes modal
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(3);

    // Listener is cleaned up when closed
    rerender(
      <Modal isOpen={false} onClose={onClose} title="Delete Customer">
        <p>Are you sure you want to delete this customer?</p>
      </Modal>,
    );
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
