# SignBridge

An educational sign language reference for noncommercial use. [Open SignBridge](https://thealanlu.github.io/signbridge/). The source is on `main` and the production export is on `gh-pages`. You can generate a standalone HTML edition with offline ASL playback and online BSL and CSL playback. On phones, serve the export over HTTPS. Files apps and chat attachment previews may disable JavaScript.

## Context and language detection

Detect language uses script, French dictionary matches and regional cues for typed input. Pick a specific input for ambiguous words or before dictating. The local nearest-neighbor classifier compares short utterances with labeled phrases using word and word-pair features and conservative acceptance rules. Try “I really appreciate it”. AI interpretations need confirmation by the learner. No cloud AI key is required.

“I am going to school tomorrow” demonstrates experimental destination and time ordering for ASL, Auslan, BSL, CSL and LSF. These practice templates are limited to affirmative first-person movement clauses with all signs available. They cannot generate facial grammar or spatial agreement. Other unsupported sentences can fall back to vocabulary in input order.

## Input and output languages

Cantonese uses a limited set of complete expressions in app/native.ts. Unsupported text is retained in the sentence queue. Select the input manually for ambiguous words, shared Chinese characters or dictation. Speech recognition depends on browser and locale support. Try 多謝 with any output.


Choose US, UK or Australian English, Mandarin Chinese, French or Cantonese for typing, dictation and suggestions. Each input can be paired with ASL, Auslan, BSL, CSL or LSF. Try [French to CSL](https://thealanlu.github.io/signbridge/#from=fr&lang=csl&phrase=Bonjour) or [Australian English to ASL](https://thealanlu.github.io/signbridge/#from=en-AU&lang=asl&phrase=G%27day). The input choice sets the recognition locale and enables regional expressions such as “G’day” and “Where’s the loo?”. The site interface stays in English. Language preferences persist locally and shared links include both selections. French dictation requires browser support for fr-FR.

## French Sign Language and Auslan

Try [Bonjour in LSF](https://thealanlu.github.io/signbridge/#lang=lsf&from=fr&phrase=Bonjour) or [谢谢 in Auslan](https://thealanlu.github.io/signbridge/#lang=auslan&from=zh&phrase=谢谢). LSF has 182 individual recordings and 26 practice sequences. Auslan has 161 recordings and 83 sequences. Each language has its own library, practice lists, saved items and learning exercises. The published site serves these clips directly. The standalone HTML needs internet access for these two catalogs.

Try [a coffee request in Auslan](https://thealanlu.github.io/signbridge/#lang=auslan&from=en&phrase=Could+I+get+a+cup+of+coffee+please) or [a French request in CSL](https://thealanlu.github.io/signbridge/#lang=csl&from=fr&phrase=Je+voudrais+une+tasse+de+café+svp). Complete conversational expressions can match across the original five input settings. The matcher uses curated wording, including polite requests and alternatives for questions and refusals. Availability varies by target. The matcher leaves unsupported clauses in the playback queue. A vocabulary sequence can omit grammatical details or display gaps.

French expressions are matched against a curated vocabulary before lookup in the selected sign language. Unsupported sentences can return no match. Practice sequences present separate recordings for study. They have not been reviewed as grammatical sentences. For credits, licenses and the per-recording source index, see [SOURCES.md](SOURCES.md).

The ASL catalog includes Chinese aliases for all 348 entries. Whole phrases take priority over vocabulary lookup, including negatives and requests. For example, [我不需要水](https://thealanlu.github.io/signbridge/#from=zh&lang=asl&phrase=我不需要水) and [你需要水吗](https://thealanlu.github.io/signbridge/#from=zh&lang=csl&phrase=你需要水吗) resolve to distinct practice sequences. Without a phrase match, Chinese-to-ASL vocabulary lookup uses local aliases and bilingual text labels from NationalCSL-DP to suggest ASL Signbank meanings. All ASL clips come from the ASL catalog or ASL Signbank. The five sign languages have separate media catalogs. Unknown terms and partial coverage remain visible. Review word senses before playback. No unrestricted machine translation or automatic ASL-to-CSL conversion is provided.

## British Sign Language

Select **British Sign Language (BSL)** or try [你好吗？](https://thealanlu.github.io/signbridge/#lang=bsl&from=zh&phrase=你好吗) and [one, two, three](https://thealanlu.github.io/signbridge/#lang=bsl&from=en&phrase=one+two+three). The BSL dictionary contains 454 entries with English and Chinese labels, including whole recorded expressions. The library also includes 90 practice sequences using these recordings. Unmatched sentences can offer vocabulary practice with explicit coverage gaps. A sequence of dictionary signs is not a reviewed BSL translation.

Type “Spell Alice” or use Learn to practice the British manual alphabet. The 26 letter diagrams and number videos 1–10 are served with the Pages export. SignBSL hosts the other videos including alternative signers. Its official embed needs internet access and may be unavailable on networks subject to provider verification. The player offers retry, other recordings when available, and a direct dictionary link. Topic lessons open separately on YouTube.

The app looks up words locally. The sandboxed player sends dictionary identifiers, word hints and the referring origin to SignBSL. It can preload one sign ahead. No API key is needed. To expand the catalog, append rows to `app/bsl-data.json` with the dictionary page slug, English label, Chinese label, category index and video references from SignBSL’s embed dialog. Check the meaning and keep existing rows in place for saved progress. Keep third-party credits visible. See SOURCES.md for terms.

## Chinese Sign Language

Choose **Chinese Sign Language (CSL)** in the output header or [open the CSL translator](https://thealanlu.github.io/signbridge/#lang=csl&phrase=Hello). Try “Thank you” or “谢谢”, “I love you” or “我爱你”, and “你好！谢谢。再见！”. The input language control sets the dictation language. Text lookup works in both English and Simplified Chinese. Shared URLs preserve the language and selected dictionary entry. Saved signs and practice progress are scoped by language.

The bilingual index contains 6,707 NationalCSL-DP entries. These are isolated signs from the mainland Chinese national vocabulary. Source glosses may be ambiguous or have several forms. Inspect the Chinese label and source number when choosing a meaning. Phrase examples are unreviewed vocabulary practice sets. Unrecognized phrases use longest-match vocabulary lookup in input order. Missing or ambiguous terms are flagged, and partial sequences wait for a play action. These features cannot establish grammatical CSL sentence translations.

The Pages build serves MP4s on demand from `public/csl/`. The standalone HTML uses the public Pages URL for CSL media to avoid embedding thousands of videos. See [CSL source and import steps](SOURCES.md#chinese-sign-language). The ASL alphabet, fingerspelling, reviewed translation and optional generation services stay in ASL mode.

## Try it

- Type **Hello, how are you?** and press Enter. The gloss follows three separate dictionary recordings. Select a sign to play from that point. Open Sign breakdown to read cues and follow the direct source links. Full phrase lesson opens the instructor’s video at the relevant chapter where available.
- Compare **I need water** and **Do you want water?**. Try **Where is the restroom?** or **No thanks**. Try **My name is Anna** for a name introduction or **Spell Seattle** for individual letters.
- Try **Can we have food together?** or **Would you like to join me for lunch?** for meal invitations. Compare **I need water** with **I do not need water**. The latter explicitly includes NOT.
- Paste **Hello! I am hungry. Can we have food together? Zzxwq. Thank you!** The sentence list tracks playback and pauses at the unknown term. Select any row to jump. Playback speed and mirror settings carry over. Save, share, loop and report apply to the current practice entry.
- Enter **right** to see the online dictionary's different meanings. Select a record to request its video directly from ASL Signbank. The source link is also available when embedding fails. The local matching engine never submits the full input for dictionary lookup.
- Use the microphone to dictate multiple sentences in a supported browser. Press Stop to finalize. The browser may end recognition early. Edit an incomplete transcript before translating. Shift+Enter adds a line break.
- Play, pause, scrub, replay, loop, change speed or mirror the image. Step one nominal video frame with the step buttons or left/right arrows when a player button has focus. Seek precision depends on the decoder. The original video is never modified.
- Open Learn to explore A–Z, daily practice, flashcards, recognition questions and a local mirrored camera. Camera feedback measures brightness only. The site does not record, upload, recognize or evaluate a learner’s signs.
- Saved phrases, reviewed vocabulary and appearance preferences persist locally when browser storage is available. Private browsing and file URLs may limit persistence. Voice input uses browser speech recognition where supported and may transmit audio to the browser vendor. Use keyboard dictation elsewhere.

## Playing a sequence

Try **what’s in your mind today**. The four linked recordings share a scrubber, speed, loop, mirror and active sign indicator. Select any sign to begin there. The player prepares the next two clips, retains the outgoing frame while buffering, and skips a few checked neutral frames at internal joins for eight recordings. Standalone clips retain the entire source. Signers can change at cuts. No hand positions are interpolated.

The translator updates after a short pause in typing. Enter or Translate starts immediately. For example, try [an English paragraph in ASL](https://thealanlu.github.io/signbridge/#lang=asl&from=en&phrase=Hello%21+I+am+going+to+school+tomorrow.+Thank+you%21). Change the output language to use the same input with another catalog.

The matcher's first choice is a complete catalog entry. Otherwise it looks for familiar phrases, grammatical forms and individual words in the selected language. It can group up to 32 signs at a time. The fallback follows input order and can leave out function words. It cannot infer arbitrary grammar, directionality, facial expressions or the intended sense of every word. Check the highlighted gaps. Where several meanings are possible, open Alternative signs. Some matches require an explicit choice. Unsupported negation can stop playback to avoid reversing the meaning. Unmatched Latin names in a partial ASL result can be fingerspelled in place. BSL spelling uses manual alphabet illustrations.

The matching code runs in the browser. Typing can automatically request individual videos from the source hosts, which can see the requested clip, network address and timing. The local matcher does not send the complete passage to a translation server. Shared links include the selected text. Use only text you intend to share. Third-party video hosts may be unavailable or restrict playback. An online recording without frame-rate metadata uses 0.1-second steps. The player uses sign positions until durations are available.

## Coverage and integrity

The built-in catalog has 348 entries in 12 topics (166 one-sign entries and 182 practice sequences), with 1,329 distinct normalized English forms and 198 embedded recordings including letters and variants. The separate public ASL Signbank index has 3,446 video references, including variants and entries that overlap our catalog. The ASL matcher can stream 3,249 additional dictionary references. The portable edition embeds 198 ASL recordings for offline use. The extended Auslan and LSF indexes add 4,717 and 218 source-hosted video links respectively. Counts refer to recordings or links and include variants. See [SOURCES.md](SOURCES.md) for provenance.

Input allows 20,000 characters. Sentence punctuation, newlines and semicolons split passages. The matcher uses complete catalog phrases, bounded paraphrase families and an explicit name pattern. Some coordinated and unpunctuated phrases can split only when the entire expression is covered. Unknowns stop automatic playback and show vocabulary suggestions. Pronouns and discourse references are not resolved across sentences. This is not unrestricted English-to-ASL translation. See `app/catalog.ts` for exact coverage. Fingerspelling handles A–Z, up to 24 letters in a single word. A repeated letter plays twice as a teaching aid.

A sequence of dictionary clips is a study aid. It cannot show transitions between signs, continuous facial grammar, spatial references or conversational pacing. Signbank entries are source-checked. The English mappings, gloss choices, written cues, and multi-sign sequences have not received independent Deaf signer and ASL linguist review. No entry is represented as professionally verified. Have both reviewers sign off on each meaning, pronoun direction, regional variant, nonmanual feature and complete signed example before marking an entry verified. Record reviewer, date, revision, media hash, rights and decision. Reopen review on changes.

For education only. Use qualified interpreters for medical, legal and emergency communication. The offline report action creates a text file for the site maintainer. No issue is submitted to a service until the optional backend is connected.

## Run and deploy

1. In a sparse checkout, first run `git sparse-checkout disable` to download the bundled media. Use Node 22.13 or newer. Run `npm install`, then `npm run dev` for local development. The sign recordings are included.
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

## Optional sentence generation

The GitHub Pages release does not make paid requests. The Supabase adapter is disabled by default. Its request contract is tested locally. A live provider test and linguistic review are still required.

1. Obtain authorized [SignStream access](https://stream.signapse.com/) for ASL generation and confirm the rights to display generated MP4 files. Review [authentication](https://docs.signapse.com/signstream/authentication) and the [generation endpoint](https://docs.signapse.com/signstream/api/generate). Use separate staging credentials.
2. Set up the Supabase connection above. Run `supabase/generation.sql` as the project administrator. Its atomic daily request budget defaults to zero. Configure per-client limits at your gateway and a provider spending cap before increasing it. For example, `update public.translation_budget set daily_limit=5 where singleton` allows at most five attempts per database day across the deployment. Set it back to zero to stop.
3. In Supabase Edge Function secrets set `SIGNBRIDGE_ORIGIN` to `https://thealanlu.github.io` (no path), plus `SIGNSTREAM_PUBLISHABLE_KEY` and `SIGNSTREAM_SECRET_KEY`. Never expose these in the Next build. The function uses the server-supplied Supabase URL and service role. Deploy with `supabase functions deploy generate --no-verify-jwt` only with abuse controls in place for guest use. An origin check is not authentication.
4. With the public Supabase settings above and the Pages base path, set `SB_GENERATE=1` and `NEXT_PUBLIC_INTEGRATIONS=enabled`. Run `npm run integrations` and `npm run build:pages`. In staging, explicitly choose generation for an unmatched sentence of up to 500 characters. Check consent, quota exhaustion, rejection of unauthorized origins, ASL video quality, media expiry, no logging of private input and playback on mobile. The provider receives only the selected sentence after consent. Output remains labeled AI-generated and unreviewed. This does not provide live interpreting.
5. Disable the integration by rebuilding without the flag. Remove the optional generated public/integrations.js bundle from the release if no other integrations are used.

## Reviewed full-sentence recordings

Commission a fluent Deaf signer and a linguist specializing in the target sign language to approve the exact English meaning, variants, signing and notes before publication. Record evidence and permissions independently. No recording has passed this process yet. For each approved catalog entry put the licensed file under public/reviewed and append an object to app/reviewed.json with `target` (asl, auslan, bsl, csl or lsf), exact `english`, root-relative `video`, `notes`, `credit`, `license`, HTTPS `source`, ISO `date`, public reviewer IDs `deafReviewer` and `linguist`, the lowercase file `sha256` and `revision` (SHA-256 of the UTF-8 JSON.stringify array [target, english, notes, sha256]). Run `node scripts/review.mjs` before release. Pages checks these fields and hashes. Human approval remains a separate editorial responsibility. Exact approved wording takes priority on the website. Alternate wording and offline study clips do not inherit that label.

## Optional Three.js and React Three Fiber

No motion-capture asset was supplied. The 3D button stays hidden without reviewed takes. No artificial demonstration is substituted.

Obtain licensed, fluent-signer motion capture including individual fingers, wrist rotation, full body, gaze and facial blend shapes. Export a self-contained glTF binary in meters, facing +Z, with upper body centered around Y=1.35. Match the exact timebase of the corresponding recording within 0.1 seconds. Review the front, side and mirrored views and preserve the evidence with the release. Put the GLB under `public/takes/` and index it in `integrations/reviewed.json` using its numeric Signbank ID. Each value must contain `path` beginning with /takes/, `action` matching the GLB animation, `license`, `signerReview`, `linguistReview` and a lowercase SHA-256 hex digest in `sha256`. Do not populate a review field until approved. Build with `NEXT_PUBLIC_INTEGRATIONS=enabled`, `npm run integrations`, then `npm run build`. The adapter can be enabled without Supabase. Controls appear only when every sign in a sequence has an indexed take. Verify timing, lighting, WebGL, rotation and accessibility on real devices before release.

## Provenance and release checks

Hochgesang, J. A., Crasborn, O., & Lillo-Martin, D. (2017–2026). [ASL Signbank](https://aslsignbank.com/). [DOI](https://doi.org/10.6084/m9.figshare.9741788). The original recordings and the Hello poster frame are distributed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The poster is a resized frame of entry 482. See [usage conditions](https://aslsignbank.com/about/conditions/) and `SOURCES.md` for direct links. Keep the credits, source links and license with redistributed media. Obtain separate commercial rights before any commercial use. Full lessons belong to Learn How to Sign and open on YouTube. They are not copied into the release. Topic stickers are decorative generated art, never signing instruction.

The production export, TypeScript, catalog, server-rendered players and embedded video integrity were checked locally. Every clip decoded and sampled frames were inspected for teal backgrounds. Browser preview, external services, microphone, camera, cross-browser behavior and WCAG 2.2 AA conformance remain unverified. Before deployment test Safari on iPhone and Mac, Chrome on Android and desktop, Firefox and Edge. Check 320, 390, 768, 1024 and 1440 pixel widths, keyboard-only use, screen readers, 200% zoom, contrast, reduced motion, rotation, media seeking, saved-state recovery, permissions and the offline file. Review the linguistic and licensing limits above before making the site available to learners.

## Linked dictionaries and coverage

Choose BSL or LSF and search All topics in the phrase library. The matching directory loads on demand. Unmatched words can also be looked up from the translator. Provider pages may have multiple senses or no playable recording. Directory results do not qualify as sentence translations. To rebuild the link files see scripts/index-links.py.

Run `node --import tsx scripts/coverage.ts` to check the same 20 English requests against each language. This checks the recording matcher only. A match may consist of dictionary signs in English order. The check excludes manual choices, unresolved words and fingerspelling. It does not measure fluency or test network playback.
