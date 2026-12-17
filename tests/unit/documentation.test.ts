import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = process.cwd();

function extractCoreDirectoryRows(markdown: string): string[] {
  const sectionMatch = markdown.match(
    /## Core Directories[\s\S]*?(?=\n## |\n---|$)/
  );
  if (!sectionMatch) {
    return [];
  }

  const dirs: string[] = [];
  for (const line of sectionMatch[0].split("\n")) {
    const rowMatch = line.match(/^\|\s*`([^`]+\/)`\s*\|/);
    if (rowMatch) {
      dirs.push(rowMatch[1]);
    }
  }
  return dirs;
}

describe("Project documentation", () => {
  it("verifies every documented core directory exists in the repository", () => {
    const docPath = path.join(projectRoot, "docs", "directory-structure.md");
    expect(existsSync(docPath)).toBe(true);

    const content = readFileSync(docPath, "utf8");
    const documentedDirs = extractCoreDirectoryRows(content);

    expect(documentedDirs.length).toBeGreaterThanOrEqual(10);

    for (const dir of documentedDirs) {
      const fullPath = path.join(projectRoot, dir);
      expect(existsSync(fullPath), `Missing documented directory: ${dir}`).toBe(
        true
      );
      expect(
        statSync(fullPath).isDirectory(),
        `Expected ${dir} to be a directory`
      ).toBe(true);
    }
  });

  it("verifies README.md links cleanly to all guides in docs/", () => {
    const readmePath = path.join(projectRoot, "README.md");
    const docsDir = path.join(projectRoot, "docs");

    const readme = readFileSync(readmePath, "utf8");
    const guideFiles = readdirSync(docsDir)
      .filter((entry) => entry.endsWith(".md"))
      .sort();

    expect(guideFiles.length).toBeGreaterThan(0);

    const linkRegex = /\[[^\]]+\]\((?:\.\/)?(docs\/[^)#\s]+)\)/g;
    const linkedTargets = new Set<string>();

    for (const match of readme.matchAll(linkRegex)) {
      const target = match[1];
      linkedTargets.add(target);
      expect(
        existsSync(path.join(projectRoot, target)),
        `Broken docs link in README.md: ${target}`
      ).toBe(true);
    }

    for (const guide of guideFiles) {
      expect(
        linkedTargets.has(`docs/${guide}`),
        `README.md is missing link to docs/${guide}`
      ).toBe(true);
    }
  });
});
