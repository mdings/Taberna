import { agendaEvents } from "./agenda";

export function sectionType(entry) {
  return entry?.sys?.contentType?.sys?.id;
}

export function homepageSections(home) {
  return (home?.fields?.sections ?? []).filter((entry) => entry?.fields);
}

export function sectionColumns(entry) {
  return (entry.fields.columns ?? []).filter((column) => column?.fields);
}

export function homepageLeafSections(home) {
  return homepageSections(home).flatMap((entry) => sectionType(entry) === "twoColumnSection" ? sectionColumns(entry) : [entry]);
}

export function homepageSectionAnchors(home) {
  const used = new Set();
  function describe(entry, parentId) {
    const type = sectionType(entry);
    // Preserve existing bookmarked URLs without keeping editor-facing selectors.
    const textAnchor = { "1ut1qknaz212P1nmE22jHx": "about", "346jcNRbSMcCYQHgnuFUZv": "jobs" }[entry.sys.id];
    const requested = type === "photoGallery" ? "pictures"
      : type === "restaurantMenu" ? "menu"
        : type === "agendaSection" ? "agenda"
        : type === "textSection" && ["about", "jobs"].includes(textAnchor) ? textAnchor : null;
    const anchor = requested && !used.has(requested) ? requested : null;
    if (anchor) used.add(anchor);
    const id = anchor ?? `${parentId || "section"}-${entry.sys.id}`;
    const columns = type === "twoColumnSection" ? sectionColumns(entry).map((column) => describe(column, id)) : undefined;
    return { entry, type, anchor, id, columns };
  }
  return homepageSections(home).map((entry) => describe(entry));
}

export function homepageNavigation(home, sections, today, draftMode = false) {
  const targets = new Map();
  const supported = new Set(["textSection", "specialsSection", "photoGallery", "restaurantMenu", "agendaSection"]);
  function collect(section) {
    if (section.columns) {
      const visible = section.columns.map(collect).some(Boolean);
      if (visible) targets.set(section.entry.sys.id, section);
      return visible;
    }
    if (!supported.has(section.type) || (section.type === "agendaSection" && !draftMode && !agendaEvents(section.entry, today).length)) return false;
    targets.set(section.entry.sys.id, section);
    return true;
  }
  sections.forEach(collect);

  // Temporary compatibility for the published homepage until migration is published.
  const legacyLabels = { about: "aboutLabel", pictures: "galleryLabel", menu: "menuLabel", jobs: "jobsLabel" };
  // Contentful removes an optional array when its final link is deleted. Only
  // pre-migration snapshots may fall back; an absent list on newer entries is empty.
  const legacySnapshot = home.sys.updatedAt < "2026-12-28T11:07:47.275Z";
  const entries = home.fields.navigation === undefined && legacySnapshot
    ? [...targets.values()].filter(({ anchor }) => legacyLabels[anchor]).map(({ entry, anchor }) => ({
      sys: { id: `legacy-${entry.sys.id}` },
      fields: { label: home.fields.siteDetails?.fields?.[legacyLabels[anchor]], section: entry, appearance: anchor === "jobs" ? "Secundair" : "Primair" },
    }))
    : home.fields.navigation;
  const seen = new Set();
  return (entries ?? []).flatMap((entry) => {
    const targetId = entry?.fields?.section?.sys?.id;
    const target = targets.get(targetId);
    const label = entry?.fields?.label?.trim();
    if (!target || !label || seen.has(targetId)) return [];
    seen.add(targetId);
    return [{ entry, id: target.id, label, secondary: entry.fields.appearance === "Secundair" }];
  });
}
