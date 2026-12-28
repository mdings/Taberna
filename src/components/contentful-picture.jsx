import { avifSrcSet, contentfulImage, imageSrcSet, imageUrl } from "@/lib/contentful-assets";

export default function ContentfulPicture({ asset, alt, sizes = "100vw", className, priority = false, eager = false, quality, avif = false, ...attributes }) {
  const image = contentfulImage(asset);
  if (!image) return null;
  image.quality = quality;
  const avifSources = avif && avifSrcSet(image);

  return (
    <picture className={className}>
      {avifSources && <source type="image/avif" srcSet={avifSources} sizes={sizes} />}
      {image.resizable && <source type="image/webp" srcSet={imageSrcSet(image, "webp")} sizes={sizes} />}
      <img
        {...attributes}
        crossOrigin="anonymous"
        src={imageUrl(image, 640)}
        srcSet={imageSrcSet(image)}
        sizes={image.resizable ? sizes : undefined}
        width={image.width}
        height={image.height}
        alt={alt ?? asset.fields.description ?? ""}
        loading={priority || eager ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}
