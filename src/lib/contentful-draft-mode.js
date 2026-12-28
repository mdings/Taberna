let warnedAboutPreviewToken = false;

// Called only by server-side page loaders. Never enable local previews in builds.
export function contentfulDraftMode(draftMode = false) {
  if (draftMode) return true;
  if (process.env.NODE_ENV !== "development" || process.env.CONTENTFUL_LOCAL_PREVIEW === "false") return false;
  if (process.env.CONTENTFUL_PREVIEW_ACCESS_TOKEN) return true;

  if (!warnedAboutPreviewToken) {
    console.warn("Local Contentful preview needs CONTENTFUL_PREVIEW_ACCESS_TOKEN in .env.local. Showing published content until it is configured. Set CONTENTFUL_LOCAL_PREVIEW=false to disable local preview.");
    warnedAboutPreviewToken = true;
  }
  return false;
}
