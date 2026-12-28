import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const source = pathToFileURL(`${resolve("src")}/`).href;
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
    if (url.startsWith(source)) return { format: "module", shortCircuit: true, source: readFileSync(new URL(url), "utf8") };
    return nextLoad(url, context);
  },
});
const { productionContent } = await import("../src/lib/contentful-production.js");
const { homepageMetadata, restaurantGraph } = await import("../src/lib/seo.js");
const { homepageNavigation, homepageSectionAnchors } = await import("../src/lib/home-sections.js");
const entry = (id, type, fields) => ({ sys: { id, type: "Entry", updatedAt: "2026-12-29T00:00:00Z", contentType: { sys: { id: type } }, space: { sys: { id: "space" } } }, metadata: { tags: [] }, fields });
const section = entry("menu-id", "restaurantMenu", { title: "Menu", sections: [] });
const agenda = entry("agenda-id", "agendaSection", { title: "Agenda" });
const home = entry("home", "homepage", {
  siteDetails: entry("site", "siteDetails", { title: "Taberna" }),
  sections: [section, agenda],
  navigation: [
    entry("nav", "navigationItem", { label: "Menu", section, appearance: "Secundair" }),
    entry("agenda-nav", "navigationItem", { label: "Agenda", section: agenda }),
  ],
});
const original = structuredClone(home);
const projected = productionContent(home);
assert.deepEqual(home, original, "projection must not mutate preview data");
assert.equal(projected.metadata, undefined);
assert.equal(projected.sys.space, undefined);
assert.equal(projected.sys.updatedAt, home.sys.updatedAt);
assert.equal(projected.fields.navigation[0].fields.section.fields, undefined);
assert.deepEqual(projected.fields.sections[0].fields, section.fields);
assert.deepEqual(homepageNavigation(projected, homepageSectionAnchors(projected)), [
  { entry: projected.fields.navigation[0], id: "menu", label: "Menu", secondary: true },
  { entry: projected.fields.navigation[1], id: "agenda", label: "Agenda", secondary: false },
]);
const restaurant = restaurantGraph(projected, homepageMetadata(projected))["@graph"].find((node) => node["@type"] === "Restaurant");
assert.equal(restaurant.menu, restaurant.hasMenu);
assert.ok(restaurant.menu.endsWith("/#menu"));
assert.equal(restaurant.openingHoursSpecification, undefined, "never invent business hours");
console.log("Passed production projection, preview immutability, navigation and restaurant-schema tests.");

// Optional integration checks against a running local production server.
if (process.argv[2]) {
  const root = new URL(process.argv[2]);
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(root.hostname), "local checks only");
  const canonical = process.env.NEXT_PUBLIC_CANONICAL_SITE_URL || "https://www.tabernaweert.nl";
  for (const path of ["/", "/typisch-taberna", "/munttheater-diner", "/privacy"]) {
    const response = await fetch(new URL(path, root));
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`rel="canonical" href="${canonical}${path === "/" ? "/" : path}"`), path);
    assert.ok(/<meta name="description" content="[^"]+"/.test(html), path);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, path);
    assert.ok(!html.includes('content="noindex, nofollow"'), path);
    for (const match of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/gs)) JSON.parse(match[1]);
    if (path === "/") {
      const data = html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)[1];
      assert.ok(Buffer.byteLength(data) < 128 * 1024, "homepage data budget exceeded");
      assert.ok(html.includes('rel="describedby"'));
      console.log(`Homepage page data: ${Buffer.byteLength(data)} bytes`);
    }
    if (path === "/munttheater-diner") {
      assert.ok(/<img\b(?=[^>]*\bloading="eager")(?=[^>]*\bfetchpriority="high")[^>]*>/i.test(html));
    }
  }
  for (const [path, type] of [["/robots.txt", "text/plain"], ["/sitemap.xml", "application/xml"], ["/llms.txt", "text/plain"], ["/index.md", "text/markdown"], ["/typisch-taberna.md", "text/markdown"], ["/munttheater-diner.md", "text/markdown"]]) {
    const response = await fetch(new URL(path, root));
    assert.equal(response.status, 200, path);
    assert.ok(response.headers.get("content-type").startsWith(type), path);
    if (path.endsWith(".md") || path === "/llms.txt") assert.equal(response.headers.get("x-robots-tag"), "noindex");
  }
  assert.equal((await fetch(new URL("/nonexistent-seo-check", root))).status, 404);
  console.log("Passed local production metadata, headings, JSON-LD, image priority, payload budget, robots/sitemap, Markdown and 404 checks.");
}
