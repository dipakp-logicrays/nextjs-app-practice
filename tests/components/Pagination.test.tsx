import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "@/components/ui/Pagination";

describe("Pagination", () => {
  it("emits page change callback and disables Previous/Next at boundaries in Pagination", () => {
    const onPageChange = vi.fn();

    const { rerender } = render(
      <Pagination currentPage={1} totalPages={5} onPageChange={onPageChange} />,
    );

    const prevButton = screen.getByRole("button", { name: /previous/i });
    const nextButton = screen.getByRole("button", { name: /next/i });

    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    fireEvent.click(nextButton);
    expect(onPageChange).toHaveBeenCalledWith(2);

    // Upper boundary
    rerender(
      <Pagination currentPage={5} totalPages={5} onPageChange={onPageChange} />,
    );
    expect(screen.getByRole("button", { name: /previous/i })).toBeEnabled();
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: "5" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    fireEvent.click(screen.getByRole("button", { name: /previous/i }));
    expect(onPageChange).toHaveBeenCalledWith(4);

    // Single page boundary
    rerender(
      <Pagination currentPage={1} totalPages={1} onPageChange={onPageChange} />,
    );
    expect(screen.getByRole("button", { name: /previous/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();

    // Ellipsis truncation when totalPages > 7
    rerender(
      <Pagination
        currentPage={5}
        totalPages={10}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getAllByText("...")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10" })).toBeInTheDocument();

    // Disabled state prevents clicks
    onPageChange.mockClear();
    rerender(
      <Pagination
        currentPage={2}
        totalPages={5}
        onPageChange={onPageChange}
        disabled
      />,
    );
    expect(screen.getByRole("button", { name: /previous/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: "3" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(onPageChange).not.toHaveBeenCalled();
  });
});
