interface GuestbookEntry {
  id: number;
  name: string;
  website: string | null;
  message: string;
  created_at: string;
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
  run(): Promise<{ meta?: { last_row_id?: number } }>;
}

interface D1Database {
  prepare(query: string): D1Statement;
}

interface Env {
  GUESTBOOK_DB: D1Database;
  TURNSTILE_SECRET_KEY: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  },
});

const isString = (value: unknown): value is string => typeof value === "string";

export async function onRequestGet({ env }: PagesContext): Promise<Response> {
  if (!env.GUESTBOOK_DB) return response({ error: "Guestbook storage is not configured." }, 503);

  try {
    const { results } = await env.GUESTBOOK_DB
      .prepare("SELECT id, name, website, message, created_at FROM guestbook_entries ORDER BY created_at DESC, id DESC LIMIT 50")
      .all<GuestbookEntry>();
    return response({ entries: results });
  } catch {
    return response({ error: "Guestbook entries are temporarily unavailable." }, 503);
  }
}

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return response({ error: "This request could not be accepted." }, 403);
  }

  const contentLength = Number(request.headers.get("Content-Length") ?? 0);
  if (contentLength > 12_000) return response({ error: "That entry is too large." }, 413);
  if (!request.headers.get("Content-Type")?.includes("application/json")) {
    return response({ error: "Send the entry as JSON." }, 415);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return response({ error: "The entry could not be read." }, 400);
  }

  // Quietly discard automated form fills caught by the hidden honeypot.
  if (isString(body.company) && body.company.trim()) return response({ success: true });

  const name = isString(body.name) ? body.name.trim() : "";
  const message = isString(body.message) ? body.message.trim() : "";
  const websiteInput = isString(body.website) ? body.website.trim() : "";
  const turnstileToken = isString(body.turnstileToken) ? body.turnstileToken : "";

  if (name.length < 1 || name.length > 40) return response({ error: "Use a name between 1 and 40 characters." }, 400);
  if (message.length < 1 || message.length > 1000) return response({ error: "Use a message between 1 and 1,000 characters." }, 400);

  let website: string | null = null;
  if (websiteInput) {
    try {
      const parsed = new URL(websiteInput);
      if (parsed.protocol !== "https:" || parsed.username || parsed.password || websiteInput.length > 200) throw new Error();
      website = parsed.toString();
    } catch {
      return response({ error: "Enter a valid HTTPS website, or leave that field blank." }, 400);
    }
  }

  if (!turnstileToken || !env.TURNSTILE_SECRET_KEY) {
    return response({ error: "The spam check is not available yet. Please try again later." }, 503);
  }
  if (!env.GUESTBOOK_DB) return response({ error: "Guestbook storage is not configured yet." }, 503);

  try {
    const verification = new FormData();
    verification.set("secret", env.TURNSTILE_SECRET_KEY);
    verification.set("response", turnstileToken);
    const turnstileResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: verification,
    });
    if (!turnstileResponse.ok) return response({ error: "The spam check could not be verified." }, 502);
    const result = await turnstileResponse.json() as { success?: boolean };
    if (!result.success) return response({ error: "Please complete the spam check and try again." }, 400);

    const insertResult = await env.GUESTBOOK_DB
      .prepare("INSERT INTO guestbook_entries (name, website, message) VALUES (?, ?, ?)")
      .bind(name, website, message)
      .run();
    const id = insertResult.meta?.last_row_id;
    if (typeof id !== "number") throw new Error("The guestbook entry was not saved.");

    const entry = await env.GUESTBOOK_DB
      .prepare("SELECT id, name, website, message, created_at FROM guestbook_entries WHERE id = ?")
      .bind(id)
      .first<GuestbookEntry>();
    if (!entry) throw new Error("The guestbook entry could not be loaded.");
    return response({ entry }, 201);
  } catch {
    return response({ error: "Your entry could not be saved. Please try again." }, 503);
  }
}
