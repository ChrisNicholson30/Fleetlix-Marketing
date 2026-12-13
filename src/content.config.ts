import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    topic: z.string().min(1),
    published: z.coerce.date(),
    cover: z.enum(["yard", "driver", "road", "office"]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
