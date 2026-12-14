# Setting up Google Analytics and the Meta Pixel (Slice S3.2)

Decision 0007. Do these once; then the IDs go in Vercel (Production only).

## Google Analytics 4

1. analytics.google.com → Admin → **Create → Property**, in the same account as Paso Unido.
   Name **Social 67**, time zone **United States – Los Angeles**, currency **USD**.
2. **Data streams → Web**: URL `https://social67.com`, name **social67.com**. Turn **off**
   "Enhanced measurement" outbound clicks and form interactions (the site reports its own
   clicks). Copy the **Measurement ID** (starts with `G-`).
3. Admin → **Data collection and modification → Data retention**: event data **14 months**.
4. Admin → **Data collection**: leave **Google signals off**.
5. After the first visits arrive (up to a day): Admin → **Events**, mark `rsvp_click`,
   `directions_click` and `paso_unido_click` as **key events**.

## Meta Pixel

1. business.facebook.com → **Events Manager → Connect data sources → Web**, in the same
   business as Paso Unido. Name **Social 67**, website `https://social67.com`.
2. Choose **Meta Pixel only** (set up manually; the site already has the code). Copy the
   **Pixel ID** (a long number).
3. In the Pixel's **Settings**: turn **off** "Automatic advanced matching" and "Track events
   automatically without code".

## Vercel

Project `social67` → Settings → Environment Variables, **Production only**:

- `NEXT_PUBLIC_GA_MEASUREMENT_ID` = the `G-` ID
- `NEXT_PUBLIC_META_PIXEL_ID` = the Pixel ID

They take effect on the next production deployment (merging the PR does that).
