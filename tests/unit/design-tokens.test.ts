import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PALETTES = [
  "primary",
  "success",
  "info",
  "warning",
  "danger",
  "neutral",
] as const;

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

const TYPOGRAPHY_TOKENS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "subtitle-1",
  "subtitle-2",
  "body-1",
  "body-2",
  "button",
  "caption",
  "overline",
] as const;

describe("Design system tokens", () => {
  it("exposes semantic color and typography custom properties in app/globals.css", () => {
    const cssPath = path.join(process.cwd(), "app", "globals.css");
    const css = readFileSync(cssPath, "utf8");

    expect(css).toContain(":root");
    expect(css).toContain("@theme inline");
    expect(css).not.toContain("prefers-color-scheme: dark");

    for (const semantic of ["background", "foreground", "surface", "border"]) {
      expect(css).toContain(`--${semantic}:`);
      expect(css).toContain(`--color-${semantic}: var(--${semantic})`);
    }

    for (const palette of PALETTES) {
      for (const shade of SHADES) {
        expect(css).toContain(`--${palette}-${shade}:`);
        expect(css).toContain(
          `--color-${palette}-${shade}: var(--${palette}-${shade})`,
        );
      }
    }

    for (const token of TYPOGRAPHY_TOKENS) {
      expect(css).toContain(`--font-size-${token}:`);
      expect(css).toContain(`--line-height-${token}:`);
      expect(css).toContain(`--font-weight-${token}:`);
      expect(css).toContain(`.text-${token}`);
    }
  });
});
