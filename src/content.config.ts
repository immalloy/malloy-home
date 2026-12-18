import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }),
  schema: z
    .object({
      title: z.string().trim().min(1),
      description: z.string().trim().min(1).max(200),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      tags: z.array(z.string().trim().min(1)).default([]),
      cover: z
        .string()
        .trim()
        .startsWith("/")
        .refine((path) => !path.startsWith("//"), "Cover images must use a local public path")
        .optional(),
      coverAlt: z.string().trim().min(1).optional(),
      draft: z.boolean().default(false),
    })
    .superRefine((post, context) => {
      if (post.updatedDate && post.updatedDate < post.pubDate) {
        context.addIssue({
          code: "custom",
          path: ["updatedDate"],
          message: "updatedDate must be on or after pubDate",
        });
      }

      if (post.cover && !post.coverAlt) {
        context.addIssue({
          code: "custom",
          path: ["coverAlt"],
          message: "coverAlt is required when a cover image is provided",
        });
      }

      const seenTags = new Set<string>();
      post.tags.forEach((tag, index) => {
        const normalizedTag = tag.toLocaleLowerCase();
        if (seenTags.has(normalizedTag)) {
          context.addIssue({
            code: "custom",
            path: ["tags", index],
            message: "Tags must be unique, ignoring letter case",
          });
        }
        seenTags.add(normalizedTag);
      });
    }),
});

const localImage = z
  .string()
  .trim()
  .startsWith("/")
  .refine((path) => !path.startsWith("//"), "Images must use a local public path");

const safeExternalUrl = z.string().trim().url().refine((value) => {
  const protocol = new URL(value).protocol;
  return protocol === "https:" || protocol === "http:";
}, "External links must use HTTP or HTTPS");

const imageCredit = z.object({
  name: z.string().trim().min(1),
  url: safeExternalUrl.optional(),
});

const wikiLink = z.string().trim().min(1).refine((href) => {
  if (href.startsWith("/") || href.startsWith("#")) return !href.startsWith("//");
  try {
    return ["http:", "https:"].includes(new URL(href).protocol);
  } catch {
    return false;
  }
}, "Links must be local paths or HTTP(S) URLs");

const galleryImage = z.object({
  image: localImage,
  alt: z.string().trim().min(1),
  caption: z.string().trim().min(1).optional(),
  credit: imageCredit.optional(),
});

const accentColor = z.string().regex(/^#[\da-fA-F]{6}$/, "Accent colors must be six-digit hex colors").optional();
const characterColor = z.object({
  name: z.string().trim().min(1),
  hex: z.string().regex(/^#[\da-fA-F]{6}$/, "Palette colors must be six-digit hex colors"),
});

const characters = defineCollection({
  loader: glob({ base: "./src/content/characters", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    name: z.string().trim().min(1),
    description: z.string().trim().min(1).max(240),
    world: z.string().trim().regex(/^[\da-z]+(?:-[\da-z]+)*$/).optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    accentColor,
    palette: z.array(characterColor).default([]),
    banner: localImage.optional(),
    bannerAlt: z.string().trim().min(1).optional(),
    portrait: localImage.optional(),
    portraitAlt: z.string().trim().min(1).optional(),
    info: z.array(z.object({ label: z.string().trim().min(1), value: z.string().trim().min(1) })).default([]),
    links: z.array(z.object({ label: z.string().trim().min(1), href: wikiLink })).default([]),
    relationships: z.array(z.object({ character: z.string().trim().regex(/^[\da-z]+(?:-[\da-z]+)*$/), label: z.string().trim().min(1) })).default([]),
    gallery: z.array(galleryImage).default([]),
    contentWarnings: z.array(z.string().trim().min(1)).default([]),
    portraitCredit: imageCredit.optional(),
    bannerCredit: imageCredit.optional(),
  }).superRefine((character, context) => {
    if (character.banner && !character.bannerAlt) {
      context.addIssue({ code: "custom", path: ["bannerAlt"], message: "bannerAlt is required when a banner is provided" });
    }
    if (character.portrait && !character.portraitAlt) {
      context.addIssue({ code: "custom", path: ["portraitAlt"], message: "portraitAlt is required when a portrait is provided" });
    }
    const seen = new Set<string>();
    character.relationships.forEach((relationship, index) => {
      if (seen.has(relationship.character)) {
        context.addIssue({ code: "custom", path: ["relationships", index, "character"], message: "A character can only appear once in relationships" });
      }
      seen.add(relationship.character);
    });
  }),
});

const worlds = defineCollection({
  loader: glob({ base: "./src/content/worlds", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    name: z.string().trim().min(1),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, characters, worlds };
