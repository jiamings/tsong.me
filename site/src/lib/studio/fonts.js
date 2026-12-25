import fonts from "./fonts.json" with {type:"json"};

const root = "/assets/fonts/type-study/";
export const licenses = {
  "Rill Optical, Arc, Display, Rill 02 and drawing proofs": root + "rill/OFL.txt",
  "Inter": root + "inter.txt",
  "Spectral (blog demo)": root + "spectral.txt",
  "Source Sans 3": root + "source-sans-3.txt",
  "Source Serif 4": root + "source-serif-4.txt",
  "Literata": root + "literata.txt",
  "JetBrains Mono": root + "jetbrains-mono.txt",
  "Source Code Pro": root + "source-code-pro.txt",
};

export function fontUrl(family) {
  return root + fonts[family][0];
}

// The browser requests only the faces in use. Offline previews pass data URLs.
export function fontRules(sources = null) {
  const names = Object.keys(sources ?? fonts);
  return names.map(name => {
    const src = sources ? sources[name] : fontUrl(name);
    return `@font-face{font-family:"${name}";font-weight:${fonts[name][1]};font-style:normal;font-display:swap;src:url("${src}") format("woff2")}`;
  }).join("\n");
}
