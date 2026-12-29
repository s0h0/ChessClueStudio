# Starter Set shop listing

Baseline: `066cd321b4dd327f8bf24d309edc605c826b2cd4`.
The owner requested adding and publishing the Starter Set at 49.95 EUR with the
approved closed-carton image. Scope is one catalogue item, its responsive assets
and existing inquiry compatibility. No learning data, progress, points, invitations
or order/payment permissions change.

Integrated upstream `fc4134abbaacfa15ce25deb4a806347eb89d5d98` without dropping changes. Each deck now adds one A6 story card. The existing closed-box image received only the matching 252-to-257 count correction; price and composition are unchanged.

## Acceptance

- Stable product ID 7, price 4995 cents, alongside the original six offers.
- Decks 01–05 contain 35 + 35 + 83 + 51 + 43 = 247 cards at this revision;
  ten additional action cards bring the proposed set to 257 cards.
- Describe the larger box, 1–8 players and 5+ marking requested by the owner.
- Use only the approved single closed-carton visualization, with a visible
  packaging-concept caption and German alt text. No open box or loose contents.
- Both shop routes, filters and original offers continue to work. Ordering stays
  disabled under the existing preview policy.
- The inquiry API validates catalogue IDs and looks up the requested product by
  ID rather than array position. Migration 002 admits ID 7 while retaining rows.
  It runs atomically with the existing schema under the explicit migrate command.
  Production use of the commerce service requires migration and redeployment;
  a stale API catalogue continues to fail closed under the existing client check.

## Assets and provenance

Owner-requested image generation based on the approved ChessClue packaging;
the latest edit removes the open carton and shows only one closed box.
The shop exports only resize, center on white and encode that approved image as
1536 × 1024 and 768 × 512 WebP. No card diagram is generated or added to lessons.
Marketing artwork and owner-approved scope/price are not physical manufacturing,
game-balance, age-assessment or production-print approval. New action-card print
files and physical fulfilment remain separate work.

## Verification and release

- `git diff --check`: passed.
- `vitest run tests/shop.test.ts tests/commerce.test.ts`: 4 tests passed;
  migration repeatability, old-row preservation, ID lookup, inquiry deduplication,
  unknown-product rejection and Starter Set checkout rejection are covered.
- Server TypeScript check: passed.
- Focused Chromium shop desktop and 320px mobile/standalone scenarios: 2 passed.
  Captures show the approved closed carton, legible product details and no overflow.
  Local system/browser downloads were unavailable; an existing serverless Chromium
  executable was used with an uncommitted local configuration. CI uses its normal
  Chromium installation and remains the release gate.
- This localized catalogue/inquiry-range addition uses one independent
  QA/architecture specialist review under the proportionate-review rule. It
  introduces no new commerce feature, checkout path or curriculum release.
- Previous verified live source and remote rollback tag: `pages/066cd32`,
  commit `066cd321b4dd327f8bf24d309edc605c826b2cd4`; successful Pages run
  `52597953918`. The live index was fetched before publication.
- Independent conclusion, remote checks and live verification are recorded in
  the pull request. No physical production or commerce-service deployment is
  claimed by this Pages update.

| Asset | Bytes | SHA-256 |
|---|---:|---|
| starter-set-1536.webp | 98156 | `a852a1d1ec56e6c02bd1236c5ac2075296feb04a31c2ade0f925ee6cff04b9c7` |
| starter-set-768.webp | 30010 | `29412061b207e9a767701ea46efd3d812e06dae743e7901cc4ca09c39d44997b` |
