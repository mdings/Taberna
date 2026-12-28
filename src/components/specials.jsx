import EditorialText from "./editorial-text";
import { editorialContent } from "@/lib/editorial-content";

export default function Specials({ section, id, font, inspect }) {
  const { title, offers } = section.fields;

  return (
    <section className="section__specials" id={id}>
      <div className="container">
        <h2 className={font.className} {...inspect?.(section, "title")}>{title}</h2>
        <ul className="specials__offers" {...inspect?.(section, "offers")}>
          {offers?.filter((offer) => offer?.fields).map((offer) => (
            <li className="specials__offer" key={offer.sys.id}>
              <h3 {...inspect?.(offer, "title")}>{offer.fields.title}</h3>
              <EditorialText document={editorialContent(offer.fields, "special")} linksInNewTab {...inspect?.(offer, "content")} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
