import katex from "katex";
import { visit } from "unist-util-visit";

// remark-math emits code elements. A raw HTML figure can mark its own
// inline notation with <span class="math-inline">…</span> instead.
export default function renderMath() {
  return (tree) => {
    visit(tree, "element", (node, index, parent) => {
      const classes = node.properties.className ?? [];
      const displayMode = classes.includes("math-display");
      if (!displayMode && !classes.includes("math-inline")) return;

      const tex = node.children[0].value;
      const value = katex.renderToString(tex, {
        displayMode, output: "htmlAndMathml", strict: "error", throwOnError: true, trust: false,
      });
      // Astro parses raw HTML after the configured rehype plugins run.
      if (displayMode && parent.tagName === "pre") parent.tagName = "div";
      parent.children[index] = { type: "raw", value };
    });
  };
}
