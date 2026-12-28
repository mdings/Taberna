import Head from "next/head";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Merriweather, Amatic_SC } from "next/font/google";
import Header from "@/components/header";
import HomepageSections from "@/components/homepage-sections";
import Contact from "@/components/contact";
import SeoHead from "@/components/seo-head";
import Announcement from "@/components/announcement";
import Reservations from "@/components/reservations";
import { getAnnouncement, getHomeContent } from "@/lib/contentful";
import { contentfulDraftMode } from "@/lib/contentful-draft-mode";
import { homepageNavigation, homepageSectionAnchors } from "@/lib/home-sections";
import { agendaDay } from "@/lib/agenda";
import { contentfulImage } from "@/lib/contentful-assets";
import { homepageMetadata, restaurantGraph } from "@/lib/seo";

const ContentfulPreview = dynamic(() => import("@/components/contentful-preview"));

const mw = Merriweather({
  weight: ["300", "400"],
  subsets: ["latin"],
});

const ac = Amatic_SC({
  weight: ["400"],
  subsets: ["latin"],
  preload: false,
});

export async function getStaticProps({ draftMode = false }) {
  draftMode = contentfulDraftMode(draftMode);
  const [home, announcement] = await Promise.all([getHomeContent({ draftMode }), getAnnouncement({ draftMode })]);
  return {
    props: { home, announcement, draftMode, today: agendaDay() },
    ...(!draftMode ? { revalidate: 60 } : {}),
  };
}

function Homepage({ home, announcement, today, draftMode = false, inspect, openEntry }) {
  const { siteDetails } = home.fields;
  const metadata = homepageMetadata(home);
  const headerImage = contentfulImage(siteDetails?.fields?.headerImage);
  const imageOrigin = headerImage && new URL(headerImage.url).origin;
  const sections = homepageSectionAnchors(home);
  const navigation = homepageNavigation(home, sections);

  return (
    <>
      <SeoHead path="/" {...metadata} draftMode={draftMode} schema={draftMode ? undefined : restaurantGraph(home, metadata)} />
      <Head>
        <meta charSet="utf-8" />
        {siteDetails?.fields?.title && <meta name="author" content={siteDetails.fields.title} />}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {imageOrigin && <link rel="preconnect" href={imageOrigin} crossOrigin="anonymous" />}
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link rel="manifest" href="/site.webmanifest"></link>
        {!draftMode && <link rel="describedby" href="/llms.txt" />}
        {!draftMode && <link rel="alternate" type="text/markdown" href="/index.md" />}
      </Head>
      <div className={`${mw.className} homepage`}>
        <Announcement entry={announcement} draftMode={draftMode} inspect={inspect} openEntry={openEntry} />
        <Header site={siteDetails} inspect={inspect} navigation={navigation} home={home} />
        <HomepageSections home={home} sections={sections} font={ac} today={today} draftMode={draftMode} inspect={inspect} />

        <footer>
          <div className="container">
            <Contact site={siteDetails} inspect={inspect} />
            <p className="footer-privacy"><Link href="/privacy">Privacy en cookies</Link></p>
          </div>
        </footer>

        {(!draftMode || process.env.NODE_ENV === "development") && <Reservations />}
      </div>
    </>
  );
}

export default function Home({ home, announcement, draftMode, today }) {
  if (!draftMode) return <Homepage home={home} announcement={announcement} today={today} />;

  return (
    <ContentfulPreview entry={home} relatedEntry={announcement}>
      {(updatedHome, inspect, updatedAnnouncement, openEntry) => <Homepage home={updatedHome} announcement={updatedAnnouncement} today={today} draftMode inspect={inspect} openEntry={openEntry} />}
    </ContentfulPreview>
  );
}
