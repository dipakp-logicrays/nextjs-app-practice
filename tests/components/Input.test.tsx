import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "@/components/ui/Input";

describe("Input", () => {
  it("renders Input with label, leading icon, and accessible error message", () => {
    const { rerender } = render(
      <Input
        label="Email Address"
        leadingIcon={<svg data-testid="search-icon" />}
        helperText="We will never share your email."
        placeholder="name@example.com"
      />,
    );

    const input = screen.getByLabelText("Email Address");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("placeholder", "name@example.com");
    expect(input).not.toHaveAttribute("aria-invalid", "true");
    expect(screen.getByTestId("search-icon")).toBeInTheDocument();
    expect(input).toHaveAccessibleDescription(
      "We will never share your email.",
    );

    rerender(
      <Input
        label="Email Address"
        leadingIcon={<svg data-testid="search-icon" />}
        error="Email is required"
      />,
    );

    const erroredInput = screen.getByLabelText("Email Address");
    expect(erroredInput).toHaveAttribute("aria-invalid", "true");
    expect(erroredInput).toHaveAccessibleDescription("Email is required");
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(
      screen.queryByText("We will never share your email."),
    ).not.toBeInTheDocument();
  });
});
