import { getCollection, type CollectionEntry } from "astro:content";

export type BlogPost = CollectionEntry<"blog">;

export async function getBlogPosts(options: { includeDrafts?: boolean } = {}): Promise<BlogPost[]> {
  const includeDrafts = options.includeDrafts ?? import.meta.env.DEV;
  const posts = await getCollection("blog", ({ data }) => includeDrafts || !data.draft);

  return posts.sort(
    (first, second) =>
      second.data.pubDate.getTime() - first.data.pubDate.getTime() || first.id.localeCompare(second.id),
  );
}

export function formatBlogDate(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

