import { buildHomeMarkdown, getPublishedHome, getSiteBaseUrl, setLlmsHeaders, sendLlmsUnavailable } from "@/lib/llms-txt";

export default async function handler(req, res) {
  try {
    const home = await getPublishedHome();
    const markdown = buildHomeMarkdown({ baseUrl: getSiteBaseUrl(), home });
    setLlmsHeaders(res, "text/markdown");
    res.status(200).send(markdown);
  } catch {
    sendLlmsUnavailable(res);
  }
}
