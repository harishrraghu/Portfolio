import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE } from '../lib/site';

// Single combined feed across all four collections (builds, notes,
// analyses, architecture) rather than per-section feeds — this is a
// one-person notebook site, readers want "everything new," not four feeds
// to manage.
export async function GET(context) {
  const [builds, notes, analyses, architecture] = await Promise.all([
    getCollection('builds'),
    getCollection('notes'),
    getCollection('analyses'),
    getCollection('architecture'),
  ]);

  const items = [
    ...builds.filter((e) => !e.data.draft).map((e) => ({
      title: e.data.title,
      pubDate: e.data.date,
      description: e.data.overview,
      link: `/builds/${e.slug}/`,
    })),
    ...notes.filter((e) => !e.data.draft).map((e) => ({
      title: e.data.title,
      pubDate: e.data.date,
      description: e.data.summary,
      link: `/notes/${e.slug}/`,
    })),
    ...analyses.filter((e) => !e.data.draft).map((e) => ({
      title: e.data.title,
      pubDate: e.data.date,
      description: e.data.purpose,
      link: `/analyses/${e.slug}/`,
    })),
    ...architecture.filter((e) => !e.data.draft).map((e) => ({
      title: e.data.title,
      pubDate: e.data.date,
      description: e.data.problem,
      link: `/architecture/${e.slug}/`,
    })),
  ].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site,
    items,
  });
}
