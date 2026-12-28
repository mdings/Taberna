import ContentfulPicture from "./contentful-picture";
import EditorialText from "./editorial-text";

export default function TextSection({ entry, font, inspect, id, className, containerClass, heading: Heading = "h2", background = false }) {
  if (!entry?.fields) return null;
  const { title, body, image } = entry.fields;
  const backgroundImage = entry.fields.backgroundImage ?? image;
  const hasEmbeddedImage = body?.content?.some((node) => node.nodeType === "embedded-asset-block");

  return (
    <section id={id} className={className}>
      {background && (
        <ContentfulPicture asset={backgroundImage} alt="" className="section-background" {...inspect?.(entry, entry.fields.backgroundImage ? "backgroundImage" : "image")} />
      )}
      <div className={containerClass}>
        <Heading className={font.className} {...inspect?.(entry, "title")}>{title}</Heading>
        <EditorialText document={body} {...inspect?.(entry, "body")} />
        {/* Compatibility only for snapshots predating the inline-image migration. */}
        {!background && !hasEmbeddedImage && entry.sys.updatedAt < "2026-12-28T11:17:15.775Z" && (
          <ContentfulPicture
            asset={image}
            className="section-image"
            sizes="(max-width: 800px) 100vw, 800px"
            {...inspect?.(entry, "image")}
          />
        )}
      </div>
    </section>
  );
}
