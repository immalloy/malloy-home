import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";

export default defineConfig({
  integrations: [mdx()],
  site: "https://immalloy.com",
  output: "server",
  adapter: cloudflare({ imageService: "passthrough" }),
  session: false,
});
