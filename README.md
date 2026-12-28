# Taberna Weert

Restaurant website built with Next.js and React. Pages live in `src/pages`, shared components in `src/components`, and static assets in `public`.

## Development

Use Node.js 24 LTS (also specified in `.nvmrc`).

```sh
nvm use
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

### Local draft preview

With `CONTENTFUL_PREVIEW_ACCESS_TOKEN` configured in `.env.local`, `npm run dev` automatically shows the latest saved Contentful drafts on the homepage and detail pages, including draft and past Agenda events. Refresh after saving in Contentful; publishing is not required. These pages use the existing Live Preview integration and are marked `noindex, nofollow`. No preview URL or secret is needed for local development.

Set `CONTENTFUL_LOCAL_PREVIEW=false` in `.env.local` to check the published version locally. If the preview token is missing, development falls back to published content and logs a warning. The token must be a **Content Preview API** token, not the Content Delivery API token, and stays server-side.

Automatic draft preview only applies to `npm run dev`. Production builds, `npm start`, and Vercel deployments keep using published content unless authenticated Draft Mode is explicitly enabled. Markdown, sitemap, and PDF endpoints continue to use published content. Keep the development server private, since its pages can contain unpublished content.

## Editing the homepage in Contentful

Open [Homepage – Taberna Weert](https://app.contentful.com/spaces/y7xio8b6lt17/environments/master/entries/6u1fu7pLWquc2VXD201HoQ) and select **Live Preview**. Drag entries in **Secties** to change the homepage order, or add and remove entries from the list. Publish **Homepage** to make the new order public. Open a linked entry in the editor or use Inspector Mode to edit the section's content.

- **Websitegegevens en openingstijden**: edit the logo, cover photo, address, phone number, email, social link, kitchen hours, mobile Menu button label and back-to-top label. Contact details and hours update in both the header and footer.
- **Navigatie** on **Homepage** is the only menu control: add an item with **Label**, **Sectie**, and **Weergave** (Primair by default, Secundair for the outlined style). Drag items to reorder the menu independently of page sections. Remove an item from the list to hide its link without removing the section. An empty list means no menu links. Choose a section already in **Secties**, including an individual column such as Specials or Agenda; missing, unresolved, unsupported or publicly hidden targets are omitted, and duplicate targets appear once. Publish navigation items and then Homepage after deploying the new renderer. Four initial items preserve the existing menu and are saved as drafts. Old navigation labels and the text-section navigation selector are disabled and retained only for rollback; pre-migration published snapshots temporarily use their previous menu. The gallery now uses its own title, not a navigation label.
- **Tekstsecties**: edit section headings, rich text, images, and presentation. Two consecutive sections with **Weergave → kolom** appear side by side on desktop and stack on mobile. The homepage entry also holds its browser title and meta description.

In **Tekst en afbeeldingen**, use **Embed → Asset** to insert an image between paragraphs, including in **Werken bij Taberna**. Images are responsive blocks: text always appears above and below, never beside them. Add descriptive Dutch alt text in the asset description. The jobs image has been moved into its body as an unpublished change. The old optional image field is disabled and retained only for pre-migration compatibility. **Achtergrondafbeelding (alleen introductie)** is exclusively for the decorative introductory section background; the existing Over Taberna background was copied there without changing its body. Deploy image-block support before publishing these entries.
- **Specials**: open the section in **Secties** to edit its heading or reorder its offers. Each offer uses **Omschrijving en links** for text and inline links, like the Meldingsbalk. Select words and choose **Link to entry** to select a **Special – Detailpagina** by name (Munttheater diner or Typisch Taberna)—no URL to remember. Use a normal Link with an HTTPS URL for an external website, or **Link to asset** for a PDF. All links in offers and events open in a new tab. Edit the fixed detail pages as separate entries; their URL choices remain fixed to the two implemented routes. Unresolved or unsupported entry links render as plain text. The Thursday PDF URL redirects to the first published PDF asset linked in that offer’s text; the Typisch Taberna PDF URL still uses the detail page’s download asset.
- **Specials & Agenda**: move the **Twee kolommen** entry in **Secties**, or open **Kolommen in volgorde** to swap the two blocks. The first block appears on the left on desktop and first on mobile. In **Agenda**, link published **Evenement** entries. Upcoming events are sorted by date and optional Dutch local time; an empty agenda is visible in Live Preview but takes no space on the public homepage. Deploy support for the row before publishing the draft Homepage placement.

For **Agenda – Evenement**, write descriptions and reservation links together in **Omschrijving en links**, using the same rich-text link controls. The previous description/URL/link-label fields on events and offers are disabled but retained for rollback and published-entry compatibility. The four offers and two existing events have been migrated as unpublished changes; deploy the new renderer before publishing these changes. No content entries were automatically published.

Internal entry links in both fields are restricted to **Special – Detailpagina**. The Munttheater and Friday offers now use entry references instead of typed relative URLs, saved as unpublished changes. Deploy entry-hyperlink renderer support before publishing these offers. Publish the target detail page before publishing a link to it; local draft preview can also resolve draft targets.

Edit prices on the linked dishes and reorder dishes under **Items in volgorde** on their menu section. Prices are display text, so both `8,-` and `5,- / 7,-` are valid. Publish changed dishes and any sections or menu entries whose links changed. Publish the homepage when its own fields or section order change.

The website reads the Contentful environment's default locale (`nl-NL`) and uses the locale returned by Contentful for Live Preview.

### One-time preview setup

1. Copy `.env.example` to `.env.local`. Create or select an API key in [Contentful → Settings → API keys](https://app.contentful.com/spaces/y7xio8b6lt17/api/keys) with access to `master`. Set `CONTENTFUL_ACCESS_TOKEN` to its Content Delivery API token and `CONTENTFUL_PREVIEW_ACCESS_TOKEN` to its Content Preview API token.
2. Generate a separate URL-safe `CONTENTFUL_PREVIEW_SECRET` with `openssl rand -hex 32`. Keep the tokens and secret server-side. The delivery token is required for the build; add the same settings to your deployment before building. The homepage and detail pages revalidate published content on traffic after a 60-second interval.
3. After deploying over HTTPS, open **Settings → Preview** in Contentful. Edit the existing **Taberna Live Preview** platform (or create it if absent). Enable only **Homepage** and set its preview URL to:

   ```text
   https://<your-preview-host>/api/contentful/preview?secret=<CONTENTFUL_PREVIEW_SECRET>&entry={entry.sys.id}
   ```

   Replace the host and secret, leaving `{entry.sys.id}` as written. Use the separate preview secret here, never either API token. The preview host must allow framing by `https://app.contentful.com` (already configured in Next.js; avoid adding a conflicting header at the hosting layer).
4. Open **Homepage – Taberna Weert** and select **Live Preview**. Edit the linked content to see updates. Refresh the preview if a newly linked entry isn't loaded yet. Close the preview pane in Contentful when you're done.

For a local Draft Mode check, open `http://localhost:3000/api/contentful/preview?secret=<CONTENTFUL_PREVIEW_SECRET>` directly in your browser. Use the deployed HTTPS URL for side-by-side preview in Contentful.

## Contentful gallery

Open [Sfeerimpressie – Homepage](https://app.contentful.com/spaces/y7xio8b6lt17/environments/master/entries/7Ki9Lcqcz94oUPdJS0gxKS) to reorder, add, or remove photos. Upload one high-quality source per **Fotogalerij – Foto** entry. Leave **Beeldverhouding op desktop** blank to keep its natural proportions, or choose a portrait ratio for the desktop masonry. Add Dutch alt text when the image conveys information. Publish the media asset and photo entry before publishing changes to the gallery's list.

The Contentful Images API generates responsive widths, WebP files, and any desktop crop from the same source. Mobile uses the uncropped image in the swipeable carousel. The browser selects a size appropriate for its viewport and display density.

## Homepage announcement

Edit [Meldingsbalk – Homepage](https://app.contentful.com/spaces/y7xio8b6lt17/environments/master/entries/7zGMRS6rgFiWhM3KBO3oIN) to show the red banner above the homepage header. In **Melding**, select the words you want to link, choose **Link to asset**, and select a published PDF from Media. Inline PDF links open in a new tab. Turn **Tonen bovenaan de homepage** on and publish this entry. To remove the banner, turn it off and publish again. The homepage itself does not need to be republished. In Homepage Live Preview, the banner or its disabled-state indicator appears above the header.

## LLM-friendly pages

`/llms.txt` is an [llms.txt](https://llmstxt.org/) index of the site, served as plain text. It lists the pages, their markdown versions and the published PDF menus. The markdown versions live at `/index.md`, `/typisch-taberna.md` and `/munttheater-diner.md`.

All four files are generated at request time from the **published** Contentful entries: website details and opening hours, editorial sections, specials, the menu with its prices and descriptions (including standalone remarks), gallery alt text, and both detail pages with their PDF downloads. Navigation does not control exported content: the homepage section order does. The CDN cache becomes stale after 60 seconds and refreshes on a subsequent request; an older response may be served during revalidation for up to an hour. This is not a guaranteed 60-second publication deadline. Contentful failures return an uncached 503 instead of an incomplete successful export.

Index and page links use `NEXT_PUBLIC_CANONICAL_SITE_URL` (see `.env.example`), defaulting to `https://www.tabernaweert.nl`, never the request host. Editorial links may remain root-relative. None of these endpoints uses Draft Mode, so unpublished edits never leak into them. Draft pages remain `noindex, nofollow` and omit the HTML discovery links. Run `npm run test:markdown` for export and failure-handling regression tests. After deployment, check all four public URLs for HTTP 200 and the appropriate plain-text/Markdown content type; local success does not verify the production domain configuration.

## Production

### Reservations and privacy

The homepage uses a compact **Reserveren** link that opens GoTable in a new tab. There is no GoTable script, embedded form, dialog, or consent-preference storage on Taberna. `/privacy` is linked from the footer. Development always shows the reservation link, including with local draft preview enabled. Production Draft Mode hides it.

GoTable handles reservations and its cookies on its own website after the visitor follows the link. No cookie banner is added solely for this outbound link. This is not a legal compliance certification. Before launch, confirm Taberna's actual processing purposes, legal bases, retention periods, provider arrangements and contact details; have the notice reviewed and complete a clean-browser cookie/storage/network audit of the deployed site. No reservation should be submitted for testing without authorization. Re-audit if integrations change; any future consent-required tracking must be blocked until genuine consent is given.

See the [SEO review and launch checks](docs/seo-review.md) before switching the custom domain or submitting the sitemap.

Configure the deployment to use Node.js 24, then run:

```sh
npm run lint
npm run build
npm start
```
