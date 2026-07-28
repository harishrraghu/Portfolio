// Nightly scaffold-only ingestion from tdd.cat. Never publishes: every draft
// is written with status: queue and must be hand-edited + flipped to
// published via the Keystatic editor before it renders anywhere.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PAPERS_DIR = path.join(REPO_ROOT, 'src/content/papers');
const LEDGER_PATH = path.join(__dirname, '.tdd-ledger.json');
const FEED_URL = 'https://tdd.cat/json';
const MAX_DRAFTS_PER_RUN = 8;

const KEYWORDS = [
  'rag', 'retrieval', 'embedding', 'chunk', 'rerank', 'vector', 'llm', 'agent',
  'context', 'inference', 'prompt', 'mcp', 'attention', 'transformer',
  'fine-tun', 'quantiz', 'kv cache',
];

function matchesKeywords(story) {
  const haystack = `${story.title ?? ''} ${story.why_read ?? ''} ${story.content ?? ''}`.toLowerCase();
  return KEYWORDS.some((k) => haystack.includes(k));
}

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

// YAML-safe scalar: wrap in double quotes, escape backslashes/quotes, strip newlines.
function yamlString(value) {
  const flat = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  return `"${flat.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function yamlList(values) {
  if (!values || values.length === 0) return '[]';
  return `[${values.map(yamlString).join(', ')}]`;
}

async function loadLedger() {
  try {
    const raw = await readFile(LEDGER_PATH, 'utf8');
    return new Set(JSON.parse(raw));
  } catch {
    return new Set();
  }
}

async function saveLedger(ledger) {
  await writeFile(LEDGER_PATH, JSON.stringify([...ledger].sort(), null, 2) + '\n', 'utf8');
}

function draftMarkdown(story, date) {
  const frontmatter = [
    '---',
    `title: ${yamlString(story.title)}`,
    'status: "queue"',
    `date: ${date}`,
    `sourceUrl: ${yamlString(story.url)}`,
    story.comments ? `discussUrl: ${yamlString(story.comments)}` : null,
    'via: "https://tdd.cat/"',
    `description: ${yamlString(story.why_read ?? '')}`,
    `tags: ${yamlList(story.tags ?? [])}`,
    '---',
  ].filter(Boolean).join('\n');

  const authors = (story.authors ?? []).join(', ') || 'unknown';
  const summary = (story.why_read ?? '').replace(/\r?\n/g, ' ').trim();
  const content = (story.content ?? '').replace(/\r?\n/g, ' ').trim();

  const body = `
<!--
PRIVATE REFERENCE (delete before publishing)
Authors: ${authors}
tdd.cat summary: ${summary}
tdd.cat content: ${content}
-->

## What it is

## My take

## Worth your time if

*Found via [The Daily Diff](https://tdd.cat/).*
`;

  return `${frontmatter}\n${body}`;
}

async function main() {
  const res = await fetch(FEED_URL, {
    headers: { 'User-Agent': 'harish-portfolio-ingest/1.0 (+https://harish.qzz.io)' },
  });
  if (!res.ok) throw new Error(`tdd.cat fetch failed: ${res.status}`);
  const feed = await res.json();
  const stories = feed.stories ?? [];

  const ledger = await loadLedger();
  const candidates = stories.filter((s) => s.url && !ledger.has(s.url) && matchesKeywords(s));

  await mkdir(PAPERS_DIR, { recursive: true });

  let written = 0;
  for (const story of candidates) {
    if (written >= MAX_DRAFTS_PER_RUN) break;
    const date = story.date ?? new Date().toISOString().slice(0, 10);
    const slug = slugify(story.title);
    const filePath = path.join(PAPERS_DIR, `${date}-${slug}.md`);

    await writeFile(filePath, draftMarkdown(story, date), 'utf8');
    ledger.add(story.url);
    written += 1;
  }

  await saveLedger(ledger);
  console.log(`Ingest complete: ${written} draft(s) written, ${candidates.length - written} skipped (cap reached).`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
