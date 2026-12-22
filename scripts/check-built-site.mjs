// Checks the built site in dist/. Run after `pnpm build`:
//
//   node scripts/check-built-site.mjs
//
// 1. Every inline script on every page is allowed by the CSP in public/_headers,
//    and the CSP allows no script that is no longer there. A drifted hash blocks
//    the script on the live site while the build stays green.
// 2. The plan cards promise unlimited portal users where the app does: from
//    Workshop up, never on Operator, which has no customer portal.

import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const problems = [];
const pages = readdirSync("dist", { recursive: true })
  .map(String)
  .filter((f) => f.endsWith(".html"));
if (pages.length === 0) problems.push("dist/ has no pages: run pnpm build first.");

const policy = readFileSync("public/_headers", "utf8")
  .split("\n")
  .filter((l) => l.trim().startsWith("Content-Security-Policy:"))
  .join("\n");
const allowed = new Set([...policy.matchAll(/'(sha256-[^']+)'/g)].map((m) => m[1]));
const used = new Map();
for (const page of pages) {
  const html = readFileSync(join("dist", page), "utf8");
  for (const [, body] of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    used.set("sha256-" + createHash("sha256").update(body).digest("base64"), page);
  }
}
if (used.size === 0) problems.push("No inline scripts found: the check itself is broken.");
for (const [hash, page] of used) if (!allowed.has(hash)) problems.push(`${page}: inline script ${hash} is not in the CSP.`);
for (const hash of allowed) if (!used.has(hash)) problems.push(`The CSP allows ${hash}, which no page uses.`);

const { TIERS } = await import("../src/config/pricing.ts");
const claims = TIERS.filter((t) => t.features.includes("Unlimited customer portal users")).map((t) => t.slug);
if (claims.join() !== "workshop") {
  problems.push(`"Unlimited customer portal users" belongs on Workshop, which later plans inherit. Found on: ${claims.join() || "none"}.`);
}
for (let i = 1; i < TIERS.length; i++) {
  if (TIERS[i].inherits !== TIERS[i - 1].name) problems.push(`${TIERS[i].name} should inherit ${TIERS[i - 1].name}.`);
}

if (problems.length > 0) {
  console.error(problems.map((p) => `✗ ${p}`).join("\n"));
  process.exit(1);
}
console.log(`✓ ${pages.length} pages, ${used.size} inline scripts, all allowed. Portal wording is on the right plans.`);
