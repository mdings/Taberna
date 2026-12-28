import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import { contentfulPdfUrl } from "@/lib/contentful-assets";
import { allowedEditorialLink, editorialEntryUrl } from "@/lib/editorial-content";
import ContentfulPicture from "./contentful-picture";
import { renderRichTextWhitespace } from "@/lib/rich-text-whitespace";

function isPdfLink(uri) {
  return /\.pdf(?:$|[?#])/i.test(uri);
}

const options = {
  renderText: renderRichTextWhitespace,
  renderMark: {
    bold: (text) => <strong>{text}</strong>,
    italic: (text) => <em>{text}</em>,
    underline: (text) => <u>{text}</u>,
  },
  renderNode: {
    "embedded-asset-block": ({ data }) => (
      <ContentfulPicture asset={data.target} className="editorial-image" sizes="(max-width: 800px) 100vw, 800px" />
    ),
    hyperlink: ({ data }, children) => {
      if (!allowedEditorialLink(data.uri)) return children;
      const externalPdf = isPdfLink(data.uri);
      return <a href={data.uri} target={externalPdf ? "_blank" : undefined} rel={externalPdf ? "noopener" : undefined}>{children}</a>;
    },
    "asset-hyperlink": ({ data }, children) => {
      const url = contentfulPdfUrl(data.target);
      return url ? <a href={url} target="_blank" rel="noopener noreferrer">{children}<span className="visually-hidden"> (opent in een nieuw tabblad)</span></a> : children;
    },
    "entry-hyperlink": ({ data }, children) => {
      const url = editorialEntryUrl(data.target);
      return url ? <a href={url}>{children}</a> : children;
    },
  },
};

export default function EditorialText({ document, linksInNewTab = false, ...attributes }) {
  if (!document) return null;
  const renderOptions = linksInNewTab ? {
    ...options,
    renderNode: {
      ...options.renderNode,
      hyperlink: ({ data }, children) => allowedEditorialLink(data.uri)
        ? <a href={data.uri} target="_blank" rel="noopener noreferrer">{children}<span className="visually-hidden"> (opent in een nieuw tabblad)</span></a>
        : children,
      "entry-hyperlink": ({ data }, children) => {
        const url = editorialEntryUrl(data.target);
        return url ? <a href={url} target="_blank" rel="noopener noreferrer">{children}<span className="visually-hidden"> (opent in een nieuw tabblad)</span></a> : children;
      },
    },
  } : options;
  return <div className="editorial-text" {...attributes}>{documentToReactComponents(document, renderOptions)}</div>;
}
