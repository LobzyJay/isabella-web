# v51 build vs our build: merge plan (planning only, nothing changed)

Source: `~/Downloads/isabella-v51-complete.zip`, unpacked to the session scratchpad (not in the repo).
Local preview: ours at http://localhost:8099, v51 at http://localhost:8102 (launch config `v51-compare`).

## What v51 actually is

v51 is our **Initial commit (`e194fd7`, 11 Dec)** plus a handful of edits by the other dev. Every other
difference between the two builds is **our own work since then** (hero, header, location, reserve,
suites, mobile, SEO, Worker/email, share cards, favicons, robots/sitemap/llms.txt).
So this is not a two-way merge; it is cherry-picking a few small edits onto ours.

| v51 edit | Files | Status in ours | Decision |
|---|---|---|---|
| 1. Footer social links changed to corporate handles: LinkedIn `sujimoto-construction-limited`, X `sujimotogroup`, Facebook `sujimotoconstruction`, Instagram `sujimotong` | index.html footer | Ours uses Isabella pages: LinkedIn `isabella-by-sujimoto`, Facebook `Isabella-Sujimoto` page, X + Instagram `sujimotonig`. Also in JSON-LD `sameAs` (index.html lines 40-43) | **Needs owner's call** — which handles are official. Recommend: keep Isabella LinkedIn + Facebook, switch X/Instagram only if `sujimotonig` is wrong. Update footer and `sameAs` together. |
| 2. Desktop hero kicker: stronger dark text-shadow so the gold line stays readable on bright sky; slightly darker shade at the foot of the screen | finale.css (v51 block) | Ours has neither; our kicker ("A Sujimoto landmark · Lagos") sits on the tower and is low contrast | **Take** (shadow + foot shade only). |
| 3. Desktop hero: headline capped at 54px, kicker moved *under* the headline, block lowered | finale.css | Ours has a larger headline, kicker above — a later design | **Skip.** Ours is the newer direction. |
| 4. Reserve a Unit on every hero shot | finale.css + journey | Already in ours (`.jr-act .jr-res`) | Skip (done). |
| 5. Desktop camera: tower centred under the headline | journey25d.js | Ours has `deskKeys` (v52) doing the same, tuned later | Skip (superseded). |
| 6. Amenities Reserve button under the rooms list on desktop | amenities.js + finale.css | Ours has `.am-cta-idx` inside the index | Skip (done another way). |
| 7. Site film: play inside the click so Safari plays it with sound | reserve.js | The site-film section is gone from ours | Skip (moot). Note the fix if the film comes back. |
| 8. Brochure PDF | assets/isabella-brochure.pdf | Ours is newer (14.8 MB vs 10.7 MB) | Keep ours. |

Also present in v51 but deleted from ours on purpose (one-pager is the standard): `tower.html`,
`residences.html`, `amenities.html`, `gallery.html`, `progress.html`, `faq.html`, `contact.html`,
`app.js`, `depth.js`, `assets/site.css`. **Do not bring back.**

## Implementation (small: about 15 minutes)

1. Socials: once the handles are confirmed, update the 4 footer links (index.html ~2310-2313) and the
   `sameAs` list (index.html 40-43) to match.
2. Hero kicker legibility (≥761px only): port the v51 `.jr-head small` text-shadow
   (`0 1px 1px rgba(0,0,0,.95), 0 0 10px rgba(0,0,0,.75), 0 0 26px rgba(0,0,0,.55)`) and the
   `.jr-shade` foot gradient into finale.css. Do not port the font-size, `order` or `bottom` rules.
   Bump `finale.css?v=`.
3. Check: desktop at 1440 and 2560 on all hero shots (kicker readable, headline unchanged);
   phone at 375 unchanged; console clean.
4. Afterwards: stop the `v51-compare` preview, remove its launch config, delete the scratchpad copy.
