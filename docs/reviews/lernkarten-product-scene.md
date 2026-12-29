# Lernkarten product scene

Scope: user-requested product image, new box concept and Grundspiel shop integration. Original baseline: `da0819b52cb29da6083ced400e453580b383d987`. Rebased against `e32c6b9588767ccce53cd59e297cef8b79977b78` after the concurrent six-offer shop update. No exercise data, accepted answers, card renderer, learning history, scoring, invitations or checkout logic changed.

## Asset provenance and composition

- The box/tabletop scene was generated specifically for ChessClue using the repository's existing `src/assets/unicorn.png` as the visual brand reference. It introduces a violet box, gold details and teal base. It contains no card quantity, age recommendation, certification, price or delivery promise.
- Both visible card faces are exact browser renders of public synthetic `CC-001` from `src/samples.ts`, using `face()` from `src/layout.tsx` in Modern, German, default sage board. They retain the white knight on d4 and the matching reverse. No private collection, vault, external exercise or person image was used.
- The generated background stays unchanged. Exact rendered card faces are placed over it as separate SVG image layers with rounded clips and paper shadows. A browser rasterizes the composition. AI does not reproduce or invent the chess diagrams.
- The generated scene is an illustrative packaging concept. It is not a physical photograph of a manufactured SKU, a final print file or evidence of packaging/print readiness. Wood chess pieces are decorative props, identified in the caption.

| Source/export | SHA-256 | Size/dimensions |
|---|---|---|
| Generated box scene | `8ecddd39a277ec3ea746747c04cbbe7198e96c90d96bad848f76f6d71fd54b1b` | 1536 × 1024 PNG, working source |
| Exact rendered front | `88a25771512246a495fbddf323f87d567ca80682f4181f945d49629c5958d41f` | 864 × 1206 PNG, working source |
| Exact rendered reverse | `1c287ec5b7e055d482f52e65e20e71a27c912023df7c397042676d093612b53e` | 864 × 1206 PNG, working source |
| `src/assets/shop/lernkarten-scene-1536.webp` | `3a441e8d84f4219b8ed4c1475ad7e1c5dede7d382d51dd68586aca64a5bc7eb9` | 203,546 bytes; 1536 × 1024 |
| `src/assets/shop/lernkarten-scene-768.webp` | `98161c9110a8f583239adc455e8a009c8af33686420a3efe1866aa883850941d` | 49,550 bytes; 768 × 512 |

The public repository contains only the two optimized final assets. Source artwork/render layers are working artifacts outside the checkout. The PNG master is delivered separately to the owner.

## Integration

The current Card Game Basics record retains ID 1, price, name, description, audience, example, inquiry/demo controls and filtering behavior. It spans the shop grid and uses a split image/information layout on larger viewports, stacking on mobile. `srcset` supplies 768/1536-width assets with fixed intrinsic dimensions and a 3:2 aspect ratio. Alt text describes the product; a visible caption identifies the packaging draft and decorative pieces. The other five offer images are unchanged. Both `/#kaufen` and `/spiel/#kaufen` share the component.

## Local verification

- On the original baseline, `npm test -- --maxWorkers=2 --testTimeout=20000`: 148 tests passed. The unmodified baseline run hit the default five-second timeout in two existing tests under environment contention; the bounded-worker rerun passed without changing application or test-timeout configuration.
- Original-baseline `npm run qa:didactics`: PASS with unchanged content baseline. The rebase preserves the upstream content and baseline without changes; no new content audit was required for this presentation-only update. Automated content checks do not imply human trainer approval.
- `npm run build` and `npm run typecheck:rooms`: passed.
- After rebasing onto the current six-offer shop, four focused Chromium cases passed: Shop navigation/filtering, both mobile routes, 1920 px DPR1/DPR2 resource selection, and the changed dashboard/learning/shop four-width accessibility case. These check successful responsive image loading and retained mobile aspect ratio.
- Actual built-page renders: root and standalone shop routes at 1280, 768 and 320 px all loaded the scene, retained six offers and the non-orderable preview notice, and had no horizontal overflow or JavaScript page errors.
- Desktop and mobile screenshots were inspected. Full image composition remains visible; it is not cropped to a square. All eight board files/ranks and the matching sample position are preserved in the underlying card render.

The environment's standard Playwright browser download was unavailable. Local browser verification used a separately installed @sparticuz/chromium executable and an uncommitted configuration; no dependency or production configuration change was made. Firefox/WebKit and remote Pages CI/deployment are not yet verified by this record.

## Independent reviews

Four separate read/test-only review agents inspected the actual changed files and rendered images independently before receiving findings from other reviewers. Each rechecked the relevant final integration against upstream `e32c6b9588767ccce53cd59e297cef8b79977b78` after the rebase.

| Role | Result and evidence |
|---|---|
| Product/domain | No Critical/High/Medium findings. Matching d4 front/reverse, brand consistency and honest packaging/decorative-prop labels verified. Fresh 1280/320 px six-offer screenshots reviewed. |
| Architecture | No Critical/High/Medium findings. SHOP-ARCH-01 (Low) identified oversized downloads at 1920 px; fixed the desktop slot hint to 570 px. Independent focused test confirms 768 resource at DPR1 and 1536 at DPR2 on both routes. Verified resolved. |
| UX/accessibility | No Critical/High/Medium findings. Inspected full scene and current Suite/standalone screenshots at mobile/tablet/desktop widths. Captions, alt text, keyboard disclosure and complete image composition retained. |
| QA/regression | No Critical/High/Medium findings. Independently executed the relevant browser checks and final changed four-width release case. Asset hashes match provenance. Responsive-image predicate handles density correction while retaining the existing minimum for ordinary images. |

The current six-offer catalogue, prices, inquiry/demo/rules and conditional test-checkout behavior are retained. The final delta contains no catalogue, exercise, progress, scoring or invitation edits. Comprehensive final CI, Firefox/WebKit and live deployment remain pending. No human packaging or manufacturer approval is implied.

## Release status

Prepared locally. No PR message, merge or Pages deployment has been performed for this change. Preserve the existing approved prototype snapshot; the source/importer is unchanged by this image-only update. Publication must retain the normal checks and rollback procedure.
