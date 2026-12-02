// Boost-X entry program (Node 22, standard library only).
//
// The entry itself is the four X posts named in POSTS.json at the repository
// root; make.fun reads their reposts, quotes and likes from X directly. This
// program's only job is to hand POSTS.json to the grader: read it from the
// bot directory, confirm it parses as JSON with a "posts" list, and write it
// to the output directory. Nothing written here is scored, but a non-zero
// exit fails the entry, so every failure path is reported and exits 1.
//
// Local run (outside the grader container):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`boost-x entry: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
} catch (err) {
  fail(`POSTS.json unreadable in ${botDir}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw!);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0) {
  fail('POSTS.json must hold a non-empty "posts" list');
}
if (posts.length > 4) {
  fail(`POSTS.json names ${posts.length} posts; the bounty allows at most 4`);
}

// Each address must be an X status URL (x.com or twitter.com, numeric id),
// and no address may repeat: one post of the entrant's per make.fun post.
const statusUrl = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts as unknown[]) {
  if (typeof post !== 'string' || !statusUrl.test(post)) {
    fail(`"${String(post)}" is not an X status address (https://x.com/<handle>/status/<id>)`);
  }
  if (seen.has(post)) {
    fail(`POSTS.json repeats ${post}`);
  }
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), JSON.stringify({ posts }) + '\n', 'utf8');
