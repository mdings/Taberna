import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

// Resolve the same source aliases as Next, with controllable Contentful responses.
const source = pathToFileURL(`${resolve("src")}/`).href;
const contentful = new URL("lib/contentful.js", source).href;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) specifier = new URL(specifier.slice(2), source).href;
    if (specifier.startsWith("file:") || (specifier.startsWith(".") && context.parentURL?.startsWith(source))) {
      const url = new URL(specifier, context.parentURL);
      if (!url.pathname.endsWith(".js")) url.pathname += ".js";
      return { url: url.href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === contentful) return {
      format: "module", shortCircuit: true,
      source: `export const getHomeContent = (options) => globalThis.markdownContent.home(options);
        export const getDetailContent = (slug, options) => globalThis.markdownContent.detail(slug, options);`,
    };
    if (url.startsWith(source)) return { format: "module", shortCircuit: true, source: readFileSync(new URL(url), "utf8") };
    return nextLoad(url, context);
  },
});

const lib = await import("../src/lib/llms-txt.js");
const text = (value) => ({ nodeType: "text", value, marks: [], data: {} });
const paragraph = (value) => ({ nodeType: "paragraph", content: [text(value)], data: {} });
const document = (...content) => ({ nodeType: "document", content, data: {} });
const entry = (type, fields) => ({ sys: { id: type, contentType: { sys: { id: type } } }, fields });
const pdf = { fields: { file: { contentType: "application/pdf", url: "//assets.ctfassets.net/test/menu.pdf" } } };
const image = { fields: { description: "Team Taberna", file: { contentType: "image/jpeg", url: "//images.ctfassets.net/test/team.jpg" } } };
const home = entry("homepage", { sections: [entry("twoColumnSection", { columns: [
  entry("restaurantMenu", { title: "Menu", sections: [entry("menuSection", { title: "Burgers", items: [
    entry("menuItem", { title: "Frietjes erbij?", price: "4,-", description: "Bij de burger", isNote: true, extras: ["Met saus"] }),
  ] })] }),
  entry("textSection", { title: "Jobs", body: document({ nodeType: "embedded-asset-block", data: { target: image }, content: [] }) }),
  entry("agendaSection", { title: "Agenda", introduction: document(paragraph("Onze evenementen")), events: [entry("agendaEvent", { date: "2000-01-01", title: "Expired" })] }),
] })] });
const detail = entry("detailPage", { title: "Detail", body: document(paragraph("Details")), document: pdf });
const baseUrl = "https://www.tabernaweert.nl";
const markdown = lib.buildHomeMarkdown({ baseUrl, home });
for (const expected of ["Frietjes erbij? — 4,-", "Bij de burger", "Met saus", "![Team Taberna](https://images.ctfassets.net/test/team.jpg)"]) assert.ok(markdown.includes(expected), expected);
assert.ok(!markdown.includes("Expired"));
assert.ok(markdown.includes("## Agenda\n\nOnze evenementen"));
assert.ok(markdown.includes("Er zijn momenteel geen aankomende evenementen gepland."));
assert.ok(lib.buildDetailMarkdown({ baseUrl, entry: detail, home }).includes("[Download het menu als PDF](https://assets.ctfassets.net/test/menu.pdf)"));
const index = lib.buildLlmsTxt({ baseUrl, home, detailPages: [{ path: "/typisch-taberna", entry: detail }] });
assert.ok(index.includes("[Detail (PDF)](https://assets.ctfassets.net/test/menu.pdf)"));
assert.ok(index.includes("Menu, Jobs, Agenda"), "empty agenda remains listed in the public index");
assert.ok(!index.includes("laatst bijgewerkt"));
assert.ok(!/Contentful|cache|60 seconden/i.test(index), "public index must not describe CMS or caching implementation");
assert.equal(lib.richTextToMarkdown(document({ nodeType: "hr", content: [] })), "---");
assert.equal(lib.richTextToMarkdown(document({ nodeType: "unordered-list", content: [
  { nodeType: "list-item", content: [paragraph("Parent"), { nodeType: "ordered-list", content: [{ nodeType: "list-item", content: [paragraph("Child")] }] }] },
] })), "- Parent\n  \n  1. Child");

const handlers = await Promise.all(["index.md", "llms.txt", "detail-markdown"].map(async (name) => (await import(pathToFileURL(resolve(`src/pages/api/${name}.js`)).href)).default));
function response() {
  return { headers: {}, statusCode: 200, setHeader(key, value) { this.headers[key] = value; }, status(code) { this.statusCode = code; return this; }, send(body) { this.body = body; return this; }, end(body) { this.body = body; return this; } };
}
globalThis.markdownContent = {
  home: async (options) => { assert.equal(options.draftMode, false); return home; },
  detail: async (slug, options) => { assert.equal(options.draftMode, false); return detail; },
};
for (const handler of handlers) {
  const res = response();
  await handler({ query: { slug: "typisch-taberna" } }, res);
  assert.equal(res.statusCode, 200);
  assert.ok(res.headers["Cache-Control"].includes("s-maxage=60"));
}
for (const failingSource of ["home", "detail"]) {
  const original = globalThis.markdownContent[failingSource];
  globalThis.markdownContent[failingSource] = async () => { throw new Error("sensitive upstream details"); };
  for (const handler of failingSource === "home" ? handlers : handlers.slice(1)) {
    const res = response();
    await handler({ query: { slug: "typisch-taberna" } }, res);
    assert.equal(res.statusCode, 503);
    assert.equal(res.headers["Cache-Control"], "no-store");
    assert.ok(!res.body.includes("sensitive"));
  }
  globalThis.markdownContent[failingSource] = original;
}
globalThis.markdownContent.detail = async () => null;
const missing = response();
await handlers[2]({ query: { slug: "typisch-taberna" } }, missing);
assert.equal(missing.statusCode, 404);
console.log("Passed Markdown content, nested sections/lists, PDF/image exports, published-only reads, HTTP success, upstream failures and missing-page tests.");
