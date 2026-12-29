# KDP cover designs · 2026-12-29

Request: design ChessClue KDP covers and add them to the repository. Baseline: `6c4e7ac994ed5141fc338a17bec4a065ba71f550`; verified remote rollback tag `pages/6c4e7ac`.

## Scope and acceptance

Create coordinated fronts, backs and full paperback wraps for the existing planned Q1 and A1 presets. Preserve the Book concept and existing unicorn identity. Keep typography and geometry separate from generated artwork. Do not invent an author/ISBN or imply completed interiors, verified colour output, KDP submission or print approval. No application, learning data, scoring, invitation, private collection or existing card-export file changes are included.

The package contains 300 DPI trim-area PNGs, a one-page flattened draft wrap PDF per edition, a vector/text source PDF, screen wrap proofs, editable JSON/compositor inputs and structured print/preflight/hash records. A passive static gallery exposes the public design files without scripts, forms, accounts or storage access. This scoped cover compositor is independent of Studio’s book-export module. The current Studio exporter uses its own vector cover and does not load these assets automatically.

| Preset | Assumed pages | Trim, mm | Spine, mm | Full wrap with bleed, mm |
| --- | ---: | --- | ---: | --- |
| Q1 | 100 | 152.4 × 228.6 | 5.72008 | 316.87008 × 234.95 |
| A1 | 120 | 215.9 × 279.4 | 6.864096 | 445.014096 × 285.75 |

Acceptance includes 3.175 mm outer bleed, 6.35 mm text safety, a blank 50.8 × 30.48 mm barcode area 6.35 mm from back-bottom/spine trim, at least 300 effective DPI, measured spine-text fit and no clipped/overlapping text. Final page count and the official template still govern production.

## Artwork and editorial provenance

The 1071 × 1469 px transparent mascot was generated on 2026-12-29 from the repository’s existing unicorn reference, preserving its distinctive knight/horn/face/mane/pedestal. Image SHA-256: `baaa93be05f7c684c7807c3c03811692295e1c131a6cbd02e9e6749a8bcd3587`. It is printed at 100 / 120 mm height (373.1 / 310.9 effective DPI). Existing DejaVu Sans fonts and original vector shapes supply all lettering and decorative rooks; there are no generated chess diagrams or borrowed puzzles. Cover descriptions are proposed German editorial copy. The proposed cover-copy wording is also AI-generated. Rights, final interior matching and the applicable KDP image/text declarations remain explicit owner checks.

## Verification

The scoped generator checks exact page geometry, safe text, barcode collisions, front mascot/text separation, 7pt/8pt spine text fit, effective artwork resolution, single-page PDFs and flattening. Independent PDF checks additionally inspect real extracted text boxes, embedded font subsets, image colour spaces/density, white barcode interiors and manifest hashes. Source PDFs retain live text/transparency; final `cover-wrap-draft.pdf` files are flattened RGB image PDFs. Neither is claimed to be CMYK/PDF-X or approved for upload.

Both rendered wrap proofs were visually inspected. An early Q1 horn/audience-line overlap was corrected by reducing the Q1 mascot height to 100 mm; the final render is clear. A subsequent overlap guard was scoped to the current front panel so back-panel records in wrap composition cannot cause a false collision. Rebuilding the final source and checking the resulting manifest are the acceptance for that guard.

The actual gallery at `/kdp/index.html` passed Chromium checks at 320px and 1280px: no horizontal overflow, no serious/critical axe violations and all 13 distinct local artwork/PDF/JSON links returned HTTP 200. The independent UX probe found zero axe violations, all six images loaded and keyboard access to the preflight link. Vite’s directory fallback serves the app at `/kdp/`; those initial local harness results were excluded. Verify the directory-index URL on Pages after deployment.

Only scoped cover/gallery and diff/link checks were run locally. No full application build, game/room regression or content audit was needed because those implementations/data are unchanged. Existing quick publication checks and nightly regression remain in place.

## Independent review

Four separate read/test-only AI agents inspected the actual package independently before receiving other conclusions.

| Reviewer | Actual evidence | Outcome |
| --- | --- | --- |
| `/root/kdp_product_review` | Both wrap renders; JSON, PDF-extracted copy, README, gallery and draft/preflight notices | No blocking product/chess/editorial findings; publish as design drafts |
| `/root/kdp_production_review` | Actual PDF geometry, text safety/spine metrics, barcode pixels, image DPI, font embedding and manifest; both renders | No blocking architecture/production findings; pending production gates correctly distinguished |
| `/root/kdp_ux_review` | Both wrap renders; Chromium gallery at 320/1280px, all six images, 13 local links, disclosure keyboard access and axe | No blocking visual/UX/accessibility findings; verify the live directory index |
| `/root/kdp_qa_review` | Actual image/PDF metadata, font embedding, 13 asset hashes, source hashes and passive gallery markup | No blocking QA/security findings; design-draft release recommended |

Configuration reviewed: SHA-256 `5714d35616a8c480ba159536fa7f0b35bc11b170932fca79a3ebf521af0a6a8f`. Final copy and artwork remain unchanged after review; final source-guard/hash verification is recorded in the PR. No new reviewer finding IDs were required. Independent AI review does not supply human editorial, rights, colour, template, KDP or physical-proof approval.

## Remaining production decisions

`preflight.json` deliberately reports `readyForKdpUpload: false`. Confirm final pagination and regenerate the spine; complete author/listing/ISBN decisions; match cover claims to the final interior; approve rights and AI disclosure; validate print colour handling; compare the final KDP template and barcode placement; complete Previewer and a physical proof. No Amazon submission or commercial publication was performed.

Official sources checked 2026-12-29: [Paperback cover](https://kdp.amazon.com/en_US/help/topic/G201953020), [barcode](https://kdp.amazon.com/en_US/help/topic/G5HDYGP4BXLX4RUW), [calculator](https://kdp.amazon.com/en_US/cover-calculator). See [design package](../../design/kdp/README.md) and [export specification](../KDP_EXPORT.md).

## Integration with concurrent main

Integrated `6c97b0f` after the reviewed cover design was prepared. Retained the complete bilingual master and dedicated publication module from main; only overlapping documentation sections required reconciliation. Cover assets, geometry and the compositor remain identical to the independently reviewed design. Updated package descriptions distinguish the existing Studio vector-cover export from these separate raster-art cover designs. Current PR quick checks and live gallery verification apply to the integrated tree.

Also retained concurrent main `60a2381` (print-card spacing) before making the PR mergeable. No cover asset, font file or compositor change was needed.
