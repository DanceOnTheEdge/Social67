# 0003 · Search basics (Slice S1.2)

**Status:** proposed in the S1.2 PR; approved when the owner merges it.

## Decisions

- **Tab icons.** `favicon.ico`, `icon.png` and `apple-icon.png` are resized copies of
  `~/Documents/Social67/Logo/Social67.svg`. That file is already a square tile with its own
  background, so it is used as it is; decision 0002's "on black" isn't needed. The logo files
  are unchanged.
- **Share picture.** The same frame of our own Social 67 video as before, now stored in the
  site (`src/app/opengraph-image.jpg`) instead of fetched from Cloudinary, with a description
  for screen readers (`opengraph-image.alt.txt`).
- **Structured data.** A schema.org `DanceEvent` with the weekly schedule (Wednesdays, 7:30 to
  11:30 PM, Pacific time), The Press Club's address, $12 with the lesson, and our contact
  email and social links. No dates: Google lists only dated events, and dated nights come
  from the monthly calendar (S2), so no date is ever guessed.
- **robots.txt and sitemap.** Until `NEXT_PUBLIC_SITE_INDEXABLE=true` (set at S1.3), robots.txt
  lets crawlers in to read the noindex header and the sitemap is empty. After it, the sitemap
  lists the home page and robots.txt points to it.
