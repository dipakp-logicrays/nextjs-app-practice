import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

function SampleBadge({ label }: { label: string }) {
  return <span data-testid="sample-badge">{label}</span>;
}

describe("React component testing environment", () => {
  it("runs unit and React component tests with testing-library matchers enabled", () => {
    expect(typeof window).toBe("object");
    expect(typeof document).toBe("object");

    render(<SampleBadge label="Vitest Ready" />);

    const badge = screen.getByTestId("sample-badge");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent("Vitest Ready");
  });
});
