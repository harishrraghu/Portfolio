import { getCollection, type CollectionEntry } from 'astro:content';
import { readingTime } from './readingTime';

export function byDateDesc<T extends { data: { date: Date } }>(a: T, b: T): number {
  return b.data.date.valueOf() - a.data.date.valueOf();
}

export function publishedOnly<C extends CollectionEntry<'builds' | 'notes' | 'analyses' | 'architecture'>>(
  entries: C[]
): C[] {
  return entries.filter((e) => !e.data.draft);
}

export interface Post {
  title: string;
  date: Date;
  href: string;
  kind: 'note' | 'analysis' | 'architecture' | 'build';
  summary: string;
  tags: string[];
  readingTime: string;
}

// One flat, date-sorted stream across every collection — the site reads as
// a single blog, not four sections.
export async function allPosts(): Promise<Post[]> {
  const [builds, notes, analyses, architecture] = await Promise.all([
    getCollection('builds'),
    getCollection('notes'),
    getCollection('analyses'),
    getCollection('architecture'),
  ]);

  return [
    ...publishedOnly(notes).map((e): Post => ({
      title: e.data.title, date: e.data.date, href: `/notes/${e.slug}`, kind: 'note', summary: e.data.summary, tags: e.data.tags, readingTime: readingTime(e.body),
    })),
    ...publishedOnly(analyses).map((e): Post => ({
      title: e.data.title, date: e.data.date, href: `/analyses/${e.slug}`, kind: 'analysis', summary: e.data.purpose, tags: e.data.tags, readingTime: readingTime(e.body),
    })),
    ...publishedOnly(architecture).map((e): Post => ({
      title: e.data.title, date: e.data.date, href: `/architecture/${e.slug}`, kind: 'architecture', summary: e.data.problem, tags: e.data.tags, readingTime: readingTime(e.body),
    })),
    ...publishedOnly(builds).map((e): Post => ({
      title: e.data.title, date: e.data.date, href: `/builds/${e.slug}`, kind: 'build', summary: e.data.overview, tags: e.data.tags, readingTime: readingTime(e.body),
    })),
  ].sort((a, b) => b.date.valueOf() - a.date.valueOf());
}

// Tag chips everywhere (search modal, tag cloud) derive counts from this — one source of truth.
export async function tagCounts(): Promise<{ tag: string; count: number }[]> {
  const posts = await allPosts();
  const counts = new Map<string, number>();
  for (const p of posts) {
    for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts.entries()].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count);
}
