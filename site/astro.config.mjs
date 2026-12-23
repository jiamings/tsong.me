// @ts-check
import { defineConfig } from "astro/config";

import remarkMath from "remark-math";
import rehypeRaw from "rehype-raw";
import renderMath from "./src/lib/rehype-math.mjs";

export default defineConfig({
  site: "https://tsong.me",
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeRaw, renderMath],
  },
});
