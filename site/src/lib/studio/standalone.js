import { fontUrl, fontRules, licenses } from "./fonts.js";
import sampleCss from "../../styles/studio-sample.css?raw";

async function asset(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Missing resource " + url);
  return res;
}

async function embed(font) {
  const blob = await (await asset(fontUrl(font))).blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => resolve([font, reader.result]);
    reader.readAsDataURL(blob);
  });
}

// Save a portable article without the controls, scripts, votes, or unused fonts.
export async function standalone(article, settings) {
  const names = new Set(["Rill Optical", settings.titleFamily, settings.bodyFamily, settings.face]);
  names.delete("System mono");
  const urls = new Set([...names].map(name => licenses[name] ?? licenses[Object.keys(licenses)[0]]));
  const fonts = Object.fromEntries(await Promise.all([...names].map(embed)));
  const notices = await Promise.all([...urls].map(async url => (await asset(url)).text()));
  const doc = document.implementation.createHTMLDocument(article.querySelector("h1").textContent);
  doc.documentElement.lang = "en";
  const meta = doc.createElement("meta");
  meta.setAttribute("charset", "utf-8");
  const viewport = doc.createElement("meta");
  viewport.name = "viewport";
  viewport.content = "width=device-width,initial-scale=1";
  doc.head.prepend(meta,viewport);
  const style = doc.createElement("style");
  style.textContent = fontRules(fonts) + sampleCss + `
    *{box-sizing:border-box}
    body{margin:0;background:${getComputedStyle(article).backgroundColor}}
    h1,h2,h3,p,pre,ul{margin:0}
    #story{margin:0 auto;max-width:730px;padding:clamp(16px,3vw,36px)}
    @media(max-width:420px){.sheet pre{white-space:pre-wrap;overflow-wrap:anywhere}}
  `;
  doc.head.append(style);
  const license = doc.createElement("pre");
  license.hidden = true;
  license.textContent = notices.join("\n\n");
  doc.body.append(article.cloneNode(true), license);
  return "<!doctype html>\n" + doc.documentElement.outerHTML;
}
