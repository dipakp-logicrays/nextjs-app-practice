import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils/cn";

describe("cn helper", () => {
  it("merges and deduplicates class names cleanly in cn helper", () => {
    expect(cn("px-2", "py-1", "px-4")).toBe("py-1 px-4");
    expect(cn("text-sm", false && "font-bold", undefined, null, "text-base")).toBe(
      "text-base",
    );
    expect(cn(["flex", "items-center"], { "gap-2": true, hidden: false })).toBe(
      "flex items-center gap-2",
    );
  });
});
