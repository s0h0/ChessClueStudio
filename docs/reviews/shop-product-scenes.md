# Six shop product scenes · 2026-12-29

Original baseline: 54f9eb0027eef66bc98d8b0284d53ac8a3860527. Integrated concurrent approved upstream release b2cf3612b185b33832529a9463e5015b9d39cb99 before publication; all non-shop application changes are retained. Scope: the six existing shop offers on Suite and standalone routes. Owner requested repository publication and shop usage. No catalogue prices, exercise collections, accounts, checkout, learning history, scoring, invitations or private vaults are changed.

## Acceptance and implementation

Each stable offer ID maps to one distinct 3:2 product scene with 768/1536 WebP sources, intrinsic dimensions, German alt text and visible concept/decorative-prop captions. Both shop routes share the mapping. Preserve all six offers, filters, inquiry, rules and practice behavior. The API catalogue stays byte-for-byte unchanged. No browser path-dependent asset construction is required. Image imports use Vite base-aware asset URLs.

## Provenance and visual limits

Generated specifically for ChessClue with the owner-requested existing unicorn/Modern reference: Basics violet box; Advanced burgundy mate-in-one box; cream/violet Book; Online tablet; School laptop; Club laptop. Generated device screens explicitly say KONZEPT; captions identify example interfaces rather than current service screenshots. No real people, children or private student records appear. This is marketing concept art, not manufacturing, print-readiness or service-implementation evidence. Physical product and commercial approval remain separate.

Basics uses exact public synthetic CC-001 front/reverse renders. Advanced uses exact Modern front/reverse browser renders of an original public synthetic position: White king c2, rook f5; Black king a1; White to move. FEN: `8/8/8/5R2/8/8/2K5/k7 w - - 0 1`. The unique mating move is Ra5# (German Ta5#). The reverse shows the starting position with a f5–a5 solution arrow. The white king covers b1 and b2; the rook covers the a-file. chess.js 1.4.0 enumerated legal moves and verified exactly this one mate. No private collection or third-party puzzle supplied the position. The marketing fixture is not inserted into a learning catalogue or mastery evidence.

The Book is a cover concept with no generated board diagrams. Digital scenes contain piece icons only. Full PNG masters were delivered separately; only optimized final WebP exports are added to the app.

| Asset | Bytes | SHA-256 |
|---|---:|---|
| advanced-scene-1536.webp | 146042 | `de0cbce537fe056ccfbb92939cc6e15731da42744cbe7839fc1329c3549d0f5f` |
| advanced-scene-768.webp | 45132 | `6067ae97a4e554855349aafb80c1e5e5b990fa3b1616c2216b03d3abfe8f15fc` |
| book-scene-1536.webp | 152172 | `5f771c8900b49509d2eae81e81d8726b6bd98e6c512a432e1424cc85f2dd159c` |
| book-scene-768.webp | 45812 | `b9808e1828dff70ee97b74f60b6e152ab31886792698a7cebab79df8b45db209` |
| club-scene-1536.webp | 128478 | `d9fcc929ee014999b4ad2bce3e7aa531366af76b07facf572fb4a63813392cfd` |
| club-scene-768.webp | 46996 | `370306a8643f5c3a2579d7cf13331327435abd60aa716edb1e7d4e8b69ba27be` |
| lernkarten-scene-1536.webp | 203546 | `3a441e8d84f4219b8ed4c1475ad7e1c5dede7d382d51dd68586aca64a5bc7eb9` |
| lernkarten-scene-768.webp | 49550 | `98161c9110a8f583239adc455e8a009c8af33686420a3efe1866aa883850941d` |
| online-scene-1536.webp | 141912 | `e04728ea3c24af3b9a13bea4eb658c0a5a1626de499373968b33c54ab5f01dc7` |
| online-scene-768.webp | 53088 | `0d947ecb67086f36de8f34812b44dda51962256504d435f5122b16db30717306` |
| school-scene-1536.webp | 114616 | `15383c0445980c798e954ca51db1cd821d4c2432305ed4ca0200e26d85cdce5e` |
| school-scene-768.webp | 42870 | `e225feb3f456348a0d1d330adb20cb01615545e98d5f697ade67438e9b92e251` |

## Verification and release

- Production build and focused catalogue unit test passed. Focused Chromium shop navigation/filtering and DPR 1/2 resource tests passed. The mobile case uses the current Menu navigation and checks all six image decodes, positive intrinsic width, WebP source, srcset, 3:2 dimensions and three digital concept captions on both routes.
- Actual built-page captures passed on both routes at 320, 768 and 1280 px, with six offers and no horizontal overflow or JavaScript page errors. Capture awaits all six decodes and scrolls/captures each article.
- Independent QA executed the dashboard/learning/shop four-width reduced-motion release case: passed. All twelve asset hashes match the table.
- Four separate read/test-only agents reviewed implementation revision 31d6e89 against the baseline. Product/domain independently recomputed the unique mate and checked source renders; UX independently scrolled/decoded every scene at 320 px on both routes; architecture independently decoded all six at 320/1920 px on both routes and checked Vite paths/catalogue separation; QA inspected all assets and ran the focused release case. No Critical/High application findings.
- PROD-VIS-01 (Medium) and QA-SCENE-01 (Medium) identified incomplete initial mobile screenshot evidence. All-image decode and per-offer scrolled captures corrected it; the mobile test now explicitly decodes every image. Product/domain independently verified four corrected School/Club mobile screenshots and closed PROD-VIS-01. QA independently inspected the correction and fresh captures and reran the mobile Shop test (1 passed, 9.3 s); QA-SCENE-01 is verified resolved. All four reviewers recommend concept-preview publication through the existing release gates.
- Local standard browser downloads were unavailable; an uncommitted @sparticuz/chromium executable/configuration was used. No dependency or production configuration change. Comprehensive remote CI, Firefox/WebKit and live deployment remain pending. Existing validated prototype source/importer is unchanged; retain its approved release snapshot. Rollback baseline: pages/b2cf361 (remote tag verified at b2cf3612b185b33832529a9463e5015b9d39cb99). Its successful Pages run 52466688459 and the live six-offer shop were checked. The earlier pages/54f9eb0 tag is also retained.

## Integration with concurrent release

After integrating b2cf361, production build and the deterministic didactic gate passed with the upstream content/logic baseline unchanged. Catalogue, Inquiry, Practice, Checkout, learning, pool and online source directories have no diff against current main. Four focused shop reference cases passed; only shop-390, shop-768 and shop-1280 changed because of the requested images. The 320px reference ends above the image area and stays unchanged. All 36 non-shop reference images remain untouched. The owner explicitly requested publication of the displayed scenes; these references record that intended change. UX inspected the actual changed images; they are not blindly accepted CI output. Architecture independently accepted the integrated source boundaries. All four focused integration browser cases passed (45.1 s): dashboard/learning/shop at four widths, shop navigation/filtering, both mobile routes and desktop DPR1/DPR2 selection. UX independently exercised merged navigation at 320/1280 and all-six image decoding; QA rechecked final source/reference diffs and retained finding closure. No new review findings. Comprehensive CI and live deployment remain release-time checks tracked in the pull request.

A second concurrent owner release (50947fa, shared learning home) reached main before the PR became mergeable. It is also retained in full; the shop implementation/assets remain unchanged, and the final delta against that main still excludes all learning, pool, online, account and catalogue sources. The build passed after this integration. Focused shop/reference/release cases and remote release gates are rerun for the resulting combined tree.

## Reviewed reference refresh authorized · 2026-12-29

After the failed full run 52468247025, the owner instructed “Publish fast” in response to the request to review/update these 19 references and publish. The independent UX reviewer inspected every old/current/difference triplet: 16 shared-learning-home states match already merged main 50947fa; task-320, task-390 and hint-390 match the existing small-screen preference-button sizing. No unexpected clipping, overlap or changed exercise/hint data was found. Only these explicitly enumerated 19 reviewed references are adopted; no comparison tolerance, test, workflow gate, learning fingerprint or source behavior is changed. The 19 prior/current/diff sets are retained in the owner review report and CI artifact. Existing Medium Studio aria-prohibited-attr findings are outside this refresh and remain open. The previous known live rollback tag is pages/50947fa.

## Final release integration

The reviewed 19-reference refresh passed all 19 focused local cases. Full PR run 52470987666 passed build/unit/content, rooms, Chromium, Firefox, WebKit and verify. Before merging, main advanced to fc1a963 with the owner-approved corrected 209-card demo. The integration preserves its seven changed files, including PrototypeVault, the new release digest and prototype checks. Only RELEASE_NOTES required a manual conflict resolution, retaining both release entries. Shop source and image files remain identical to the green PR candidate dff79cb. This is a normal two-parent merge of that verified PR with current main; the resulting main pipeline must pass before Pages deployment. Previous verified rollback point pages/50947fa is retained.
