import type { APIRoute } from "astro";
import { sections } from "../data/site";
import { getBlogPosts } from "../utils/blog";

export const prerender = true;

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error("Set the site URL in astro.config.mjs to generate absolute RSS links.");

  const siteUrl = site.toString().replace(/\/$/, "");
  const posts = await getBlogPosts({ includeDrafts: false });
  const items = posts.map((post) => {
    const url = new URL(`/blog/${post.id}/`, site).toString();
    const categories = post.data.tags
      .map((tag) => `<category>${escapeXml(tag)}</category>`)
      .join("");

    return `<item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${post.data.pubDate.toUTCString()}</pubDate>
      <description>${escapeXml(post.data.description)}</description>
      ${categories}
    </item>`;
  }).join("\n");
  const feedUrl = new URL("/rss.xml", site).toString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`ImMalloy — ${sections.blog.title}`)}</title>
    <link>${escapeXml(`${siteUrl}/blog/`)}</link>
    <description>${escapeXml(sections.blog.description)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
