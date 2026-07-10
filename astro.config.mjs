import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { SITE } from './src/lib/site';

// Deliberately static output: no SSR/edge functionality is used anywhere on
// this site, so no Vercel adapter is needed (adapters exist for SSR/edge,
// not plain static hosting). Deploy the `dist/` output to Vercel as-is.
export default defineConfig({
  site: SITE.url,
  output: 'static',
  integrations: [tailwind({ applyBaseStyles: false }), mdx(), sitemap()],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
});
