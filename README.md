# SignBridge

An educational English-to-ASL phrase finder for noncommercial use. [Open SignBridge](https://thealanlu.github.io/signbridge/). The source is on `main` and the production export is on `gh-pages`. You can generate a standalone HTML edition for offline use. On phones, serve the export over HTTPS. Files apps and chat attachment previews may disable JavaScript.

## Try it

- Type **Hello, how are you?** and press Enter. The gloss follows three separate dictionary recordings. Select a sign to play from that point. Open Sign breakdown to read cues and follow the direct source links. Full phrase lesson opens the instructor’s video at the relevant chapter where available.
- Compare **I need water** and **Do you want water?**. Try **Where is the restroom?** or **No thanks**. Try **My name is Anna** for a name introduction or **Spell Seattle** for individual letters.
- Type **I do not need water**. This unsupported sentence must return no match. Search the library for a shorter example.
- Play, pause, scrub, replay, loop, change speed or mirror the image. Step one nominal video frame with the step buttons or left/right arrows when a player button has focus. Seek precision depends on the decoder. The original video is never modified.
- Open Learn to explore A–Z, daily practice, flashcards, recognition questions and a local mirrored camera. Camera feedback measures brightness only. The site does not record, upload, recognize or evaluate a learner’s signs.
- Saved phrases, reviewed vocabulary and appearance preferences persist locally when browser storage is available. Private browsing and file URLs may limit persistence. Voice input uses browser speech recognition where supported and may transmit audio to the browser vendor. Use keyboard dictation elsewhere.

## Coverage and integrity

The catalog has 132 entries in 12 topics, including 94 one-sign entries and 38 multi-sign sequences. There are 126 distinct MP4s including A–Z and variant forms. Fifteen entries link to complete instructor examples. The player uses lightly normalized English phrase matching, explicit paraphrases, and a bounded name pattern. It does not translate arbitrary sentences or synthesize new signs. It never silently drops an unknown word from a sentence. See `app/catalog.ts` for exact coverage. Fingerspelling handles A–Z, up to 24 letters in a single word. A repeated letter plays twice as a teaching aid.

A sequence of dictionary clips is a study aid. It cannot show transitions between signs, continuous facial grammar, spatial references or conversational pacing. Signbank entries are source-checked. The English mappings, gloss choices, written cues, and multi-sign sequences have not received independent Deaf signer and ASL linguist review. No entry is represented as professionally verified. Have both reviewers sign off on each meaning, pronoun direction, regional variant, nonmanual feature and complete signed example before marking an entry verified. Record reviewer, date, revision, media hash, rights and decision. Reopen review on changes.

For education only. Use qualified interpreters for medical, legal and emergency communication. The offline report action creates a text file for the site maintainer. No issue is submitted to a service until the optional backend is connected.

## Run and deploy

1. Use Node 22.13 or newer. Run `npm install`, then `npm run dev` for local development. The sign recordings are included.
2. Run `npm test`, `npm run typecheck` and `npm run build`. The default build targets a root URL. To serve it locally run `python3 -m http.server 8080 --directory out --bind 127.0.0.1` and open http://127.0.0.1:8080/.
3. After a build, run `npm run portable` and `node scripts/check-portable.mjs` to generate and verify `SignBridge.html`. Generated files are excluded from the source branch.
4. To deploy this repository, use `npm run build:pages`. This builds for `/signbridge`, checks all asset paths and includes `.nojekyll`. Publish the **contents** of `out/` to the root of the `gh-pages` branch. GitHub Pages uses that branch and folder. If enabling optional integrations, set `NEXT_PUBLIC_BASE_PATH=/signbridge` before building those integrations. GitHub Pages serves the bundled videos by default.
5. Keep the site educational and noncommercial. Read [NOTICE](NOTICE) and [the recording credits](SOURCES.md) before redistributing.

## Supabase, identity, storage and feedback

The default build requires no credentials. The optional adapters are source code only until configured and tested against a live project.

1. Create a Supabase project and run `supabase/schema.sql` once. Profiles use per-user row policies. Corrections are insert-only for visitors. Review them from the protected dashboard. Before public release, deploy abuse protection, retention rules, and a rate-limited report endpoint or comparable gateway controls.
2. In Auth set the site URL and exact redirect allowlist for each environment. Enable email magic links, an SMTP sender, and Google and Apple providers. Register the callback shown by Supabase with both providers. Store the Google client secret and Apple signing credentials only in Supabase. See [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls), [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) and [Apple](https://supabase.com/docs/guides/auth/social-login/auth-apple). Check sign-in, sign-out, an expired link and isolation between two users before rollout. Guest progress remains separate.
3. For a cloud video origin, upload the unmodified files in `public/clips` to a public, read-only Supabase Storage bucket called `signs`. Restrict writes to your release process. Set `NEXT_PUBLIC_MEDIA_ROOT` to the bucket URL ending in `/storage/v1/object/public/signs` without a trailing slash. Omit this setting to serve the local clips.
4. Export the following variables in the build shell and run the commands below. Only use a public publishable key. Never include service-role credentials. Install optional npm dependencies for this step.

```sh
export NEXT_PUBLIC_SUPABASE_URL="https://PROJECT.supabase.co"
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_REPLACE"
export NEXT_PUBLIC_INTEGRATIONS=enabled
npm run integrations
npm run build
```

## Optional semantic suggestions

Deploy `supabase/functions/match` to a project supporting [Supabase AI embeddings](https://supabase.com/docs/guides/functions/ai-models). With the Supabase CLI linked to your project, set `supabase secrets set SIGNBRIDGE_ORIGIN=https://YOUR-HOST` using the precise origin without a trailing slash. The endpoint is intended for guests. Protect it with rate limits before enabling unauthenticated calls. Deploy with `supabase functions deploy match --no-verify-jwt` behind those protections. CORS alone does not prevent abuse. Set `SB_MATCH=1` in the build shell before running both integration commands again.

The opt-in button sends the entered English only after a user requests suggestions. The function ranks at most five catalog candidates with gte-small and returns up to three existing titles. The user must confirm a meaning. It cannot generate ASL grammar or add a new sign. Keep `titles.json` consistent with the catalog and evaluate suggestions with reviewers before releasing. Do not send sensitive text. A broader translator requires a licensed sentence corpus, context evaluation, human review and aligned full-phrase recordings.

## Optional Three.js and React Three Fiber

No motion-capture asset was supplied. The 3D button stays hidden without reviewed takes. No artificial demonstration is substituted.

Obtain licensed, fluent-signer motion capture including individual fingers, wrist rotation, full body, gaze and facial blend shapes. Export a self-contained glTF binary in meters, facing +Z, with upper body centered around Y=1.35. Match the exact timebase of the corresponding recording within 0.1 seconds. Review the front, side and mirrored views and preserve the evidence with the release. Put the GLB under `public/takes/` and index it in `integrations/reviewed.json` using its numeric Signbank ID. Each value must contain `path` beginning with /takes/, `action` matching the GLB animation, `license`, `signerReview`, `linguistReview` and a lowercase SHA-256 hex digest in `sha256`. Do not populate a review field until approved. Build with `NEXT_PUBLIC_INTEGRATIONS=enabled`, `npm run integrations`, then `npm run build`. The adapter can be enabled without Supabase. Controls appear only when every sign in a sequence has an indexed take. Verify timing, lighting, WebGL, rotation and accessibility on real devices before release.

## Provenance and release checks

Hochgesang, J. A., Crasborn, O., & Lillo-Martin, D. (2017–2026). [ASL Signbank](https://aslsignbank.com/). [DOI](https://doi.org/10.6084/m9.figshare.9741788). The original recordings and the Hello poster frame are distributed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The poster is a resized frame of entry 482. See [usage conditions](https://aslsignbank.com/about/conditions/) and `SOURCES.md` for direct links. Keep the credits, source links and license with redistributed media. Obtain separate commercial rights before any commercial use. Full lessons belong to Learn How to Sign and open on YouTube. They are not copied into the release. Topic stickers are decorative generated art, never signing instruction.

The production export, TypeScript, catalog, server-rendered players and embedded video integrity were checked locally. Every clip decoded and sampled frames were inspected for teal backgrounds. Browser preview, external services, microphone, camera, cross-browser behavior and WCAG 2.2 AA conformance remain unverified. Before deployment test Safari on iPhone and Mac, Chrome on Android and desktop, Firefox and Edge. Check 320, 390, 768, 1024 and 1440 pixel widths, keyboard-only use, screen readers, 200% zoom, contrast, reduced motion, rotation, media seeking, saved-state recovery, permissions and the offline file. Review the linguistic and licensing limits above before making the site available to learners.
