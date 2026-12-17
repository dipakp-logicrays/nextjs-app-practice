import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";

describe("Button", () => {
  it("renders Button with primary and warning variants and handles click events", () => {
    const handleClick = vi.fn();

    const { rerender } = render(
      <Button variant="primary" className="custom-btn" onClick={handleClick}>
        Create Customer
      </Button>,
    );

    const primaryButton = screen.getByRole("button", {
      name: "Create Customer",
    });
    expect(primaryButton).toBeInTheDocument();
    expect(primaryButton).toHaveClass("bg-primary-600", "custom-btn");

    fireEvent.click(primaryButton);
    expect(handleClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="warning" size="sm" onClick={handleClick}>
        Edit
      </Button>,
    );

    const warningButton = screen.getByRole("button", { name: "Edit" });
    expect(warningButton).toHaveClass("bg-warning-500");
    expect(warningButton).not.toHaveClass("bg-primary-600");

    fireEvent.click(warningButton);
    expect(handleClick).toHaveBeenCalledTimes(2);
  });

  it("disables Button clicks when disabled or isLoading is true", () => {
    const handleClick = vi.fn();

    const { rerender } = render(
      <Button disabled onClick={handleClick}>
        Save
      </Button>,
    );

    const disabledButton = screen.getByRole("button", { name: "Save" });
    expect(disabledButton).toBeDisabled();
    fireEvent.click(disabledButton);
    expect(handleClick).not.toHaveBeenCalled();

    rerender(
      <Button isLoading onClick={handleClick}>
        Saving
      </Button>,
    );

    const loadingButton = screen.getByRole("button", { name: "Saving" });
    expect(loadingButton).toBeDisabled();
    expect(loadingButton).toHaveAttribute("aria-busy", "true");
    fireEvent.click(loadingButton);
    expect(handleClick).not.toHaveBeenCalled();
  });
});
