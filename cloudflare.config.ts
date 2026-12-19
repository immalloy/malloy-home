import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "malloy-home",
    compatibilityDate: "2026-12-19",
    workersDev: false,
    previewUrls: false,
    env: {
      GUESTBOOK_DB: bindings.d1({ name: "malloy-home-guestbook" }),
      TURNSTILE_SECRET_KEY: bindings.secret(),
    },
  },
});
