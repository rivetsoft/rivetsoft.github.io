import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";

import { blogCategoryIds } from "./data/blog";

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  blog: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
    // What a post needs is in the README (Writing a blog post); test/blog-posts.test.ts checks it too.
    schema: ({ image }) =>
      z.object({
        title: z.string(),
        shortTitle: z.string().max(40).optional(),
        description: z.string().min(50),
        date: z.coerce.date(),
        updated: z.coerce.date().optional(),
        author: z.string(),
        category: z.enum(blogCategoryIds),
        keywords: z.array(z.string()).min(1),
        cover: image(),
        coverAlt: z.string().min(1),
        shareCover: z.boolean().default(true),
      }),
  }),
};
