import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = process.cwd();

const EXPECTED_VERCEL_SCRIPTS = [
  "vercel-deploy",
  "vercel-env-pull",
  "vercel-link",
  "vercel-login",
  "vercel-logs",
  "vercel-status",
] as const;

describe("Vercel configuration and CLI scripts", () => {
  it("defines valid Next.js configuration in vercel.json", () => {
    const configPath = path.join(projectRoot, "vercel.json");
    expect(existsSync(configPath)).toBe(true);

    const parsed = JSON.parse(readFileSync(configPath, "utf8")) as {
      framework?: string;
      installCommand?: string;
      buildCommand?: string;
    };

    expect(parsed.framework).toBe("nextjs");
    expect(parsed.installCommand).toBe("npm ci");
    expect(parsed.buildCommand).toBe("npm run build");
  });

  it("documents required non-secret environment variables in .env.example", () => {
    const envExamplePath = path.join(projectRoot, ".env.example");
    expect(existsSync(envExamplePath)).toBe(true);

    const content = readFileSync(envExamplePath, "utf8");
    for (const key of [
      "DATABASE_URL=",
      "DATABASE_URL_UNPOOLED=",
      "NEON_AUTH_BASE_URL=",
      "NEON_AUTH_JWKS_URL=",
      "NEON_AUTH_COOKIE_SECRET=",
    ]) {
      expect(content).toContain(key);
    }
    expect(content).not.toMatch(/ep-rough-bread|soft-brook/);
  });

  it("ships executable bin/vercel-* scripts with DESC headers and --help support", () => {
    const binDir = path.join(projectRoot, "bin");
    const files = readdirSync(binDir);

    for (const scriptName of EXPECTED_VERCEL_SCRIPTS) {
      expect(files).toContain(scriptName);
      const scriptPath = path.join(binDir, scriptName);
      const stats = statSync(scriptPath);
      expect(Boolean(stats.mode & 0o111)).toBe(true);

      const source = readFileSync(scriptPath, "utf8");
      expect(source).toMatch(/^# DESC:\s+.+/m);

      const helpOutput = execFileSync(scriptPath, ["--help"], {
        encoding: "utf8",
      });
      expect(helpOutput).toContain(`Usage: bin/${scriptName}`);
    }
  });
});
