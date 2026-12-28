import { createElement } from "react";

// Preserve Contentful's whitespace behavior without its unkeyed <br> nodes.
// A custom renderText takes precedence over preserveWhitespace in the SDK.
export function renderRichTextWhitespace(value) {
  return value.replace(/ {2,}/g, (spaces) => "\u00a0".repeat(spaces.length))
    .split("\n")
    .flatMap((line, index) => index === 0 ? [line] : [createElement("br", { key: `break-${index}` }), line]);
}
