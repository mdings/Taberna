import { buildLlmsTxt, getPublishedDetailPages, getPublishedHome, getSiteBaseUrl, setLlmsHeaders, sendLlmsUnavailable } from "@/lib/llms-txt";

export default async function handler(req, res) {
  try {
    const [home, detailPages] = await Promise.all([
      getPublishedHome(),
      getPublishedDetailPages(),
    ]);

    const text = buildLlmsTxt({ baseUrl: getSiteBaseUrl(), home, detailPages });
    setLlmsHeaders(res);
    res.status(200).send(text);
  } catch {
    sendLlmsUnavailable(res);
  }
}
