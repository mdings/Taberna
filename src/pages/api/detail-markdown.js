import { buildDetailMarkdown, getPublishedDetailPage, getPublishedHome, getSiteBaseUrl, setLlmsHeaders, sendLlmsUnavailable } from "@/lib/llms-txt";
import { detailRoutes } from "@/lib/site-urls";

const slugs = new Set(detailRoutes);

export default async function handler(req, res) {
  const slug = req.query.slug;
  if (!slugs.has(slug)) {
    res.status(404).end("Not found");
    return;
  }

  try {
    const [entry, home] = await Promise.all([
      getPublishedDetailPage(slug),
      getPublishedHome(),
    ]);

    if (!entry) {
      res.status(404).end("Not found");
      return;
    }

    const markdown = buildDetailMarkdown({ baseUrl: getSiteBaseUrl(), entry, home });
    setLlmsHeaders(res, "text/markdown");
    res.status(200).send(markdown);
  } catch {
    sendLlmsUnavailable(res);
  }
}
