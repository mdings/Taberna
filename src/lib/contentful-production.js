// Delivery responses do not need editor metadata. Keep Preview API responses
// untouched: Live Preview relies on the original Contentful entry graph.
export function productionContent(value) {
  if (Array.isArray(value)) return value.map(productionContent);
  if (!value || typeof value !== "object") return value;

  const result = {};
  for (const [key, child] of Object.entries(value)) {
    if (key === "metadata") continue;
    if (key === "sys") {
      result.sys = Object.fromEntries(
        ["id", "type", "linkType", "updatedAt", "contentType"].filter((field) => child[field] !== undefined)
          .map((field) => [field, productionContent(child[field])])
      );
    } else {
      result[key] = productionContent(child);
    }
  }

  // The destination already exists in Homepage.sections. Resolving its whole
  // graph here duplicates menus, photos and editorial content in page props.
  if (value.sys?.contentType?.sys?.id === "navigationItem" && value.fields?.section?.sys?.id) {
    result.fields.section = { sys: { type: "Link", linkType: "Entry", id: value.fields.section.sys.id } };
  }
  return result;
}
