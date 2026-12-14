# 0006 · Privacy Policy and measurement (Slice S3)

**Status:** the plan below was approved by the owner on December 12, 2026. The Privacy Policy
v1 wording is approved when the owner merges the S3.1 PR.

## Decisions

- **Three steps.** S3.1 publishes Privacy Policy v1, describing the site as it is today (no
  analytics, no trackers). S3.2 adds Google Analytics and the Meta Pixel **together with**
  Privacy Policy v2, which describes them, so the published policy is accurate at every
  moment. S3.3 checks Google Ad Grants' rules for social67.com and a paid ($12) event.
- **Policies are versioned.** Each version lives in `src/content/policies/privacy.ts`, is
  listed in `src/content/policies/index.ts`, and stays online at `/privacy/<version>`;
  `/privacy` shows the newest. A published version is never edited (a unit test checks its
  fingerprint): a change is a new version with a new date.
- **Same privacy model as Paso Unido (for S3.2).** No cookie banner. Measurement is on by
  default, with a "Your privacy choices" opt-out page linked in the footer, and it is always
  off when the browser sends Global Privacy Control. Previews never measure.
- **Own accounts (for S3.2).** A new Google Analytics property "Social 67" and a new Meta
  Pixel, under the same owners as Paso Unido's, so the two sites' numbers stay separate. The
  owner creates them and sends the two IDs; they go in Vercel for Production only.
