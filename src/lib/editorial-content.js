import { contentfulPdfUrl } from "./contentful-assets";

const text = (value) => ({ nodeType: "text", value, marks: [], data: {} });
const paragraph = (content) => ({ nodeType: "paragraph", data: {}, content });

export function editorialEntryUrl(entry) {
  if (entry?.sys?.contentType?.sys?.id !== "detailPage") return null;
  const slug = entry.fields?.slug;
  return ["munttheater-diner", "typisch-taberna"].includes(slug) ? `/${slug}` : null;
}

export function allowedEditorialLink(uri) {
  if (typeof uri !== "string" || /[\s\\\u0000-\u001f]/.test(uri)) return false;
  if (/^(?:#|\/(?!\/))/.test(uri)) return true;
  try {
    return ["https:", "mailto:", "tel:"].includes(new URL(uri).protocol);
  } catch {
    return false;
  }
}

// Compatibility for published entries until their migrated content is published.
export function editorialContent(fields, kind) {
  if (fields.content !== undefined) return fields.content;
  const content = kind === "agenda"
    ? [...(fields.description?.content ?? [])]
    : fields.description ? [paragraph([text(fields.description)])] : [];
  const slug = fields.detailPage?.fields?.slug;
  const internal = ["munttheater-diner", "typisch-taberna"].includes(slug) ? `/${slug}` : null;
  const url = kind === "agenda" ? fields.bookingUrl : internal;
  const label = kind === "agenda" ? fields.bookingLabel || "Meer informatie" : fields.linkLabel;
  const asset = kind !== "agenda" && !internal && fields.document;
  if (label && (allowedEditorialLink(url) || contentfulPdfUrl(asset))) {
    content.push(paragraph([asset ? {
      nodeType: "asset-hyperlink", data: { target: asset }, content: [text(label)],
    } : {
      nodeType: "hyperlink", data: { uri: url }, content: [text(label)],
    }]));
  }
  return { nodeType: "document", data: {}, content };
}

export function editorialPdfAsset(document) {
  for (const node of document?.content ?? []) {
    if (node.nodeType === "asset-hyperlink" && contentfulPdfUrl(node.data?.target)) return node.data.target;
    const nested = editorialPdfAsset(node);
    if (nested) return nested;
  }
  return null;
}
