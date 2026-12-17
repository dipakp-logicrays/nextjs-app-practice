import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardShell } from "@/components/layout/DashboardShell";

const mockUsePathname = vi.fn<() => string>();

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("@/lib/auth/client", () => ({
  authClient: {
    useSession: () => ({
      data: {
        user: {
          id: "user-1",
          name: "Alice Johnson",
          email: "alice@example.com",
        },
        session: { id: "sess-1" },
      },
      isPending: false,
    }),
    signOut: vi.fn().mockResolvedValue({ data: { success: true }, error: null }),
  },
}));

describe("DashboardShell", () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue("/");
  });

  it("keeps responsive shell children rendered inside main landmark", () => {
    render(
      <DashboardShell>
        <section>
          <h1>Workspace Content</h1>
          <p>Inside shell main area</p>
        </section>
      </DashboardShell>,
    );

    const mains = screen.getAllByRole("main");
    expect(mains).toHaveLength(1);

    const mainLandmark = mains[0];
    expect(
      within(mainLandmark).getByRole("heading", { name: "Workspace Content" }),
    ).toBeInTheDocument();
    expect(
      within(mainLandmark).getByText("Inside shell main area"),
    ).toBeInTheDocument();

    // Desktop sidebar renders single set of nav links while mobile drawer is closed
    expect(screen.getAllByRole("link", { name: /dashboard/i })).toHaveLength(1);
    expect(screen.getAllByRole("link", { name: /users/i })).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: /navigation menu/i }),
    ).toHaveAttribute("aria-expanded", "false");
  });
});
