// Boost X Daily entry for make.fun (slug: boost-x-daily-20261212-2000).
//
// The entry is a small validator/copier: it reads POSTS.json from
// MAKEFUN_BOT_DIR, checks that the listed X post URLs are well formed,
// and copies the file to MAKEFUN_OUTPUT_DIR so the grader can inspect
// exactly what was submitted. An empty list is valid during prep, before
// the four quote posts have been published.
//
// Run with: node main.ts   (Node 22+ strips the TypeScript types)

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const MAX_POSTS = 4;
const FORBIDDEN_HANDLE = "makefunai";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Accept the two URL shapes X uses for a post:
//   https://x.com/<handle>/status/<id>
//   https://x.com/i/web/status/<id>
// twitter.com is accepted as an alias host. Returns the lowercased
// handle when one is present, or null for the /i/web/ form.
function parsePostUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    fail(`not a valid URL: ${raw}`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    fail(`post URL must use http(s): ${raw}`);
  }
  const host = url.hostname.toLowerCase();
  if (host !== "x.com" && host !== "twitter.com" &&
      host !== "www.x.com" && host !== "www.twitter.com") {
    fail(`post URL host must be x.com or twitter.com: ${raw}`);
  }
  const parts = url.pathname.split("/").filter((p) => p.length > 0);
  // /i/web/status/<id>
  if (parts.length === 4 && parts[0] === "i" && parts[1] === "web" &&
      parts[2] === "status") {
    if (!/^\d+$/.test(parts[3])) {
      fail(`post id must be numeric: ${raw}`);
    }
    return null;
  }
  // /<handle>/status/<id>
  if (parts.length === 3 && parts[1] === "status") {
    if (!/^[A-Za-z0-9_]{1,15}$/.test(parts[0])) {
      fail(`invalid X handle in URL: ${raw}`);
    }
    if (!/^\d+$/.test(parts[2])) {
      fail(`post id must be numeric: ${raw}`);
    }
    return parts[0].toLowerCase();
  }
  fail(`URL is not an X post URL: ${raw}`);
}

function main(): void {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  const inputPath = join(botDir, "POSTS.json");

  let rawText: string;
  try {
    rawText = readFileSync(inputPath, "utf8");
  } catch {
    fail(`cannot read ${inputPath}`);
  }

  let data: unknown;
  try {
    data = JSON.parse(rawText);
  } catch {
    fail(`${inputPath} is not valid JSON`);
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    fail("POSTS.json must be a JSON object");
  }
  const posts = (data as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    fail('POSTS.json must contain a "posts" array');
  }
  if (posts.length > MAX_POSTS) {
    fail(`at most ${MAX_POSTS} posts allowed, got ${posts.length}`);
  }

  // Validate each URL in order; duplicates are checked on the exact
  // string so the same post cannot be submitted twice under two spellings
  // of the same link without being noticed by a human reviewer.
  const seen = new Set<string>();
  for (const entry of posts) {
    if (typeof entry !== "string" || entry.trim().length === 0) {
      fail(
        `each post must be a non-empty URL string, got: ${JSON.stringify(entry)}`,
      );
    }
    if (seen.has(entry)) {
      fail(`duplicate post URL: ${entry}`);
    }
    seen.add(entry);
    const handle = parsePostUrl(entry);
    if (handle === FORBIDDEN_HANDLE) {
      fail(`posts by @${FORBIDDEN_HANDLE} are not allowed: ${entry}`);
    }
  }

  // Copy the input byte-for-byte so the output is fully deterministic:
  // the same POSTS.json always produces an identical output file.
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), rawText);
  console.log(`ok: ${posts.length} post(s) validated and copied`);
}

main();
