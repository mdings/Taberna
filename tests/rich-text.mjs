import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";

// Import the standalone source as ESM without changing the Next config's CJS mode.
const source = readFileSync(new URL("../src/lib/rich-text-whitespace.js", import.meta.url), "utf8")
  .replace('from "react"', `from ${JSON.stringify(import.meta.resolve("react"))}`);
const { renderRichTextWhitespace } = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
const warnings = [];
const original = console.error;
console.error = (...args) => warnings.push(args.join(" "));
try {
  const document = { nodeType: "document", data: {}, content: [{
    nodeType: "paragraph", data: {}, content: [
      { nodeType: "text", data: {}, value: "First  line\nSecond\n", marks: [{ type: "bold" }] },
      { nodeType: "text", data: {}, value: "\nLast", marks: [] },
    ],
  }] };
  const html = renderToStaticMarkup(createElement("div", null, documentToReactComponents(document, { renderText: renderRichTextWhitespace })));
  assert.ok(html.includes("First  line<br/>Second<br/>"), html);
  assert.ok(html.includes("<br/>Last"), html);
  const breaks = renderRichTextWhitespace("a\nb\nc").filter(isValidElement);
  assert.equal(new Set(breaks.map((node) => node.key)).size, 2);
  assert.ok(breaks.every((node) => node.key !== null));
  assert.deepEqual(warnings, []);
} finally {
  console.error = original;
}
console.log("Passed Rich Text whitespace, marked/multiline text and React key-warning regression tests.");
