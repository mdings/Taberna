import Link from "next/link";
import { Merriweather, Amatic_SC } from "next/font/google";
import SeoHead from "@/components/seo-head";

const bodyFont = Merriweather({ weight: ["300", "400"], subsets: ["latin"] });
const headingFont = Amatic_SC({ weight: ["400"], subsets: ["latin"] });

export default function Privacy() {
  return (
    <>
      <SeoHead path="/privacy" title="Privacy en cookies | Taberna Weert" description="Informatie over privacy, noodzakelijke cookies en reserveren via GoTable bij Taberna Weert." />
      <main className={`privacy-page ${bodyFont.className}`}>
        <Link href="/">← Terug naar Taberna</Link>
        <h1 className={headingFont.className}>Privacy en cookies</h1>
        <p>Taberna Weert, Beekstraat 60a in Weert, is uw aanspreekpunt voor de verwerking van uw gegevens door het restaurant. Vragen? Mail <a href="mailto:info@tabernaweert.nl">info@tabernaweert.nl</a> of bel <a href="tel:0495586339">0495 586 339</a>.</p>
        <h2>Uw bezoek aan deze website</h2>
        <p>De website gebruikt geen door ons ingebouwde advertentietrackers of bezoekersanalyses. De website wordt gehost bij Vercel. Afbeeldingen en documenten worden onder andere geleverd via Contentful. Bij deze verzoeken ontvangen de dienstverleners technische gegevens, zoals uw IP-adres, om de website en bestanden te kunnen leveren en beveiligen. Dit staat los van toestemming voor trackingcookies.</p>
        <h2>Reserveren via GoTable</h2>
        <p>De knop ‘Reserveren’ opent de website van GoTable in een nieuw tabblad. We laden geen GoTable-scripts of reserveringsformulier op deze website. Pas wanneer u de link volgt, maakt uw browser verbinding met GoTable. U kunt ook telefonisch reserveren.</p>
        <p>GoTable verwerkt onder andere uw naam, e-mailadres, telefoonnummer, IP-adres en de gegevens die u in het formulier invult om uw reservering af te handelen. Taberna ontvangt de reserveringsgegevens om uw bezoek te organiseren. Deel geen gevoelige gegevens die niet nodig zijn voor uw reservering.</p>
        <p>Voor het afhandelen van uw reservering of aanvraag verwerken we de benodigde gegevens om een overeenkomst met u uit te voeren of op uw verzoek voor te bereiden. Voor het veilig aanbieden van de website hebben we een gerechtvaardigd belang bij technisch noodzakelijke verwerking. Eventuele wettelijke bewaarplichten staan daar los van.</p>
        <p>Volgens GoTable gebruikt de reserveringsdienst alleen functionele cookies, geen marketingcookies of Google Analytics. Meer informatie over hun verwerking, bewaartermijnen en dienstverleners vindt u in de <a href="https://gotable.app/privacy" target="_blank" rel="noopener noreferrer">privacyverklaring van GoTable</a>.</p>
        <h2>Welke cookies worden gebruikt?</h2>
        <ul>
          <li><strong>GoTable-sessie — <code>_book_io_session</code>:</strong> ondersteunt de reserveringssessie. De gecontroleerde serverrespons bevat geen vaste vervaldatum; de browser behandelt deze als sessiecookie. Browserinstellingen kunnen invloed hebben op het bewaren hiervan. Deze cookie is afkomstig van GoTable en wordt niet door onze website uitgelezen.</li>
          <li><strong>Contentful-preview — <code>__prerender_bypass</code>:</strong> alleen voor redacteuren die de beveiligde conceptweergave inschakelen, niet voor gewone bezoekers. De cookie is tijdelijk en wordt verwijderd bij het afsluiten van Draft Mode.</li>
        </ul>
        <p>De eerder automatisch geladen, zwevende GoTable-widget is vervangen door een gewone link. Onze website gebruikt daardoor niet langer de widgetcookie die de open- of dichtstand zeven dagen onthield. Eerder opgeslagen cookies kunnen aanwezig blijven tot ze verlopen of u ze verwijdert.</p>
        <p>Voor cookies die strikt noodzakelijk zijn voor een door u gevraagde dienst is geen cookietoestemming nodig. Daarom tonen we geen algemene toestemmingsbanner. U kunt cookies verwijderen of blokkeren via uw browser; het reserveringsformulier werkt dan mogelijk niet volledig.</p>
        <h2>Bewaren en uw rechten</h2>
        <p>We gebruiken uw contact- en reserveringsgegevens voor het afhandelen van uw aanvraag of reservering. We bewaren persoonsgegevens niet langer dan nodig voor dat doel, tenzij een wettelijke bewaarplicht geldt. Neem contact met ons op voor informatie over uw eigen gegevens en de toepasselijke bewaartermijn.</p>
        <p>U kunt ons vragen om inzage, correctie of verwijdering van uw gegevens. Afhankelijk van de verwerking kunt u ook bezwaar maken, beperking of overdracht vragen. We reageren in beginsel binnen één maand. U kunt een klacht indienen bij de <a href="https://www.autoriteitpersoonsgegevens.nl/" target="_blank" rel="noopener noreferrer">Autoriteit Persoonsgegevens</a>.</p>
      </main>
    </>
  );
}
