import DetailPage from "@/components/detail-page";
import { getDetailContent } from "@/lib/contentful";
import { contentfulDraftMode } from "@/lib/contentful-draft-mode";

export async function getStaticProps({ draftMode = false }) {
  draftMode = contentfulDraftMode(draftMode);
  const entry = await getDetailContent("munttheater-diner", { draftMode });
  if (!entry) return { notFound: true, revalidate: 60 };
  return { props: { entry, draftMode }, ...(!draftMode ? { revalidate: 60 } : {}) };
}

export default DetailPage;
