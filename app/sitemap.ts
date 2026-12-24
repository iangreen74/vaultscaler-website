import { MetadataRoute } from "next";
import { execSync } from "node:child_process";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

// Map each route to the source files that, if touched, mean the page changed.
const ROUTE_SOURCES: Record<string, string[]> = {
  "": ["app/page.tsx", "app/layout.tsx", "lib/site.ts"],
  "ai-agent-check": ["app/ai-agent-check/page.tsx", "lib/site.ts"],
  "recovery-test": ["app/recovery-test/page.tsx", "lib/site.ts"],
  "recovery-test/six-green-backups": ["app/recovery-test/six-green-backups/page.tsx", "app/recovery-test/six-green-backups/drill.json"],
  "takes": ["app/takes/page.tsx", "lib/site.ts"],
  "takes/release-notes": ["app/takes/release-notes/page.tsx"],
  "takes/support": ["app/takes/support/page.tsx"],
  "takes/privacy": ["app/takes/privacy/page.tsx"],
  "contact": ["app/contact/page.tsx"],
  "privacy": ["app/privacy/page.tsx"],
};

function lastModifiedFor(files: string[]): string {
  try {
    const dates = files
      .map((file) => {
        try {
          const out = execSync(`git log -1 --format=%cI -- "${file}"`, { encoding: "utf8" }).trim();
          return out || null;
        } catch {
          return null;
        }
      })
      .filter((d): d is string => !!d);
    if (dates.length === 0) return new Date().toISOString();
    return dates.sort().reverse()[0];
  } catch {
    return new Date().toISOString();
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const mainRoutes = ["", "ai-agent-check", "recovery-test", "recovery-test/six-green-backups", "takes", "takes/release-notes", "takes/support", "takes/privacy", "contact", "privacy"];

  const priorityFor = (p: string): number => (p === "" ? 1.0 : p === "ai-agent-check" || p === "recovery-test" ? 0.8 : p === "contact" ? 0.6 : 0.4);

  return mainRoutes.map((p) => ({
    url: p ? `${SITE.url}/${p}/` : `${SITE.url}/`,
    lastModified: lastModifiedFor(ROUTE_SOURCES[p] ?? []),
    changeFrequency: "monthly" as const,
    priority: priorityFor(p),
  }));
}
