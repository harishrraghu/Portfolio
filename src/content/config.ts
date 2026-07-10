import { defineCollection, z } from 'astro:content';

const builds = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.date(),
    updated: z.date().optional(),
    status: z.enum(['building', 'completed', 'archived']),
    overview: z.string(),
    problem: z.string(),
    techStack: z.array(z.string()),
    tags: z.array(z.string()).default([]),
    demoUrl: z.string().optional(),
    githubUrl: z.string().optional(),
    timeline: z
      .array(
        z.object({
          date: z.date(),
          label: z.string(),
        })
      )
      .default([]),
    relatedNotes: z.array(z.string()).default([]),
    relatedArchitecture: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const notes = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.date(),
    updated: z.date().optional(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const analyses = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.date(),
    repository: z.string(),
    purpose: z.string(),
    architecture: z.string(),
    folderStructure: z.string(),
    designDecisions: z.array(z.string()).default([]),
    patterns: z.array(z.string()).default([]),
    learned: z.array(z.string()).default([]),
    improve: z.array(z.string()).default([]),
    references: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
    relatedNotes: z.array(z.string()).default([]),
    relatedBuilds: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const architecture = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.date(),
    problem: z.string(),
    tradeoffs: z.array(z.string()).default([]),
    scaling: z.string().optional(),
    failureModes: z.array(z.string()).default([]),
    observations: z.array(z.string()).default([]),
    questions: z.array(z.string()).default([]),
    references: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { builds, notes, analyses, architecture };
