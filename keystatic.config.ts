import { config, fields, collection } from '@keystatic/core';

export default config({
  storage: {
    kind: 'github',
    repo: 'harishrraghu/Portfolio',
  },
  collections: {
    papers: collection({
      label: 'Papers',
      slugField: 'title',
      path: 'src/content/papers/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        status: fields.select({
          label: 'Status',
          options: [
            { label: 'Queue', value: 'queue' },
            { label: 'Published', value: 'published' },
          ],
          defaultValue: 'queue',
        }),
        date: fields.date({ label: 'Date' }),
        sourceUrl: fields.url({ label: 'Source URL', validation: { isRequired: true } }),
        discussUrl: fields.url({ label: 'Discussion URL', validation: { isRequired: false } }),
        via: fields.url({ label: 'Via', defaultValue: 'https://tdd.cat/' }),
        description: fields.text({ label: 'Description', multiline: true }),
        tags: fields.array(fields.text({ label: 'Tag' }), {
          label: 'Tags',
          itemLabel: (props) => props.value,
        }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
  },
});
