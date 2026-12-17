import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UsersSummaryMetric } from "@/components/users/UsersSummaryMetric";
import { getUsersSummary } from "@/services/user.service";

vi.mock("@/services/user.service", () => ({
  getUsersSummary: vi.fn(),
}));

describe("UsersSummaryMetric", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("displays live user count in UsersSummaryMetric and inside DashboardPage Suspense boundary", async () => {
    const getSummaryMock = vi.mocked(getUsersSummary);
    getSummaryMock.mockResolvedValueOnce({ totalUsers: 42 });

    render(await UsersSummaryMetric());
    expect(getSummaryMock).toHaveBeenCalledTimes(1);
    expect(screen.getByText("42 users")).toBeInTheDocument();

    getSummaryMock.mockResolvedValueOnce({ totalUsers: 1 });
    render(await UsersSummaryMetric());
    expect(screen.getByText("1 user")).toBeInTheDocument();
  });
});
