import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

interface GuestbookEntry {
  id: number;
  name: string;
  website: string | null;
  message: string;
  created_at: string;
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  },
});

const isString = (value: unknown): value is string => typeof value === "string";

export const prerender = false;

export const GET: APIRoute = async () => {
  try {
    const { results } = await env.GUESTBOOK_DB
      .prepare("SELECT id, name, website, message, created_at FROM guestbook_entries ORDER BY created_at DESC, id DESC LIMIT 50")
      .all<GuestbookEntry>();
    return json({ entries: results });
  } catch {
    return json({ error: "Guestbook entries are temporarily unavailable." }, 503);
  }
};

export const POST: APIRoute = async ({ request }) => {
  const origin = request.headers.get("Origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return json({ error: "This request could not be accepted." }, 403);
  }

  const contentLength = Number(request.headers.get("Content-Length") ?? 0);
  if (contentLength > 12_000) return json({ error: "That entry is too large." }, 413);
  if (!request.headers.get("Content-Type")?.includes("application/json")) {
    return json({ error: "Send the entry as JSON." }, 415);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return json({ error: "The entry could not be read." }, 400);
  }

  // Quietly discard automated form fills caught by the hidden honeypot.
  if (isString(body.company) && body.company.trim()) return json({ success: true });

  const name = isString(body.name) ? body.name.trim() : "";
  const message = isString(body.message) ? body.message.trim() : "";
  const websiteInput = isString(body.website) ? body.website.trim() : "";
  const turnstileToken = isString(body.turnstileToken) ? body.turnstileToken : "";

  if (name.length < 1 || name.length > 40) return json({ error: "Use a name between 1 and 40 characters." }, 400);
  if (message.length < 1 || message.length > 1000) return json({ error: "Use a message between 1 and 1,000 characters." }, 400);

  let website: string | null = null;
  if (websiteInput) {
    try {
      const parsed = new URL(websiteInput);
      if (parsed.protocol !== "https:" || parsed.username || parsed.password || websiteInput.length > 200) throw new Error();
      website = parsed.toString();
    } catch {
      return json({ error: "Enter a valid HTTPS website, or leave that field blank." }, 400);
    }
  }

  if (!turnstileToken || !env.TURNSTILE_SECRET_KEY) {
    return json({ error: "The spam check is not available yet. Please try again later." }, 503);
  }

  try {
    const verification = new FormData();
    verification.set("secret", env.TURNSTILE_SECRET_KEY);
    verification.set("response", turnstileToken);
    const turnstileResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: verification,
    });
    if (!turnstileResponse.ok) return json({ error: "The spam check could not be verified." }, 502);
    const result = await turnstileResponse.json() as { success?: boolean };
    if (!result.success) return json({ error: "Please complete the spam check and try again." }, 400);

    const inserted = await env.GUESTBOOK_DB
      .prepare("INSERT INTO guestbook_entries (name, website, message) VALUES (?, ?, ?)")
      .bind(name, website, message)
      .run();
    const id = inserted.meta.last_row_id;
    const entry = await env.GUESTBOOK_DB
      .prepare("SELECT id, name, website, message, created_at FROM guestbook_entries WHERE id = ?")
      .bind(id)
      .first<GuestbookEntry>();
    if (!entry) throw new Error("The guestbook entry could not be loaded.");
    return json({ entry }, 201);
  } catch {
    return json({ error: "Your entry could not be saved. Please try again." }, 503);
  }
};
