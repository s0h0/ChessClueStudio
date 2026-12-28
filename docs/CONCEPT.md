# ChessClue Studio

One shared quiz and chess rendering engine for physical cards, publishing, digital learning and school chess. Phase 1 alone is in implementation scope: a printable physical quiz deck with a new child-friendly premium design, question front and solution back, configurable layout and interactive review. Later phases are documented, not commitments.

School Edition: 20–30 candidate lessons, differentiated A4 worksheets and solutions, QR-linked exercises, teacher guidance, smartboard mode and certificates. Validate with schools and chess clubs; investigate Schulschach.de partnerships without assuming endorsement. Publishing: KDP workbooks. Learning Academy: interactive answers, hints, feedback and progress. Arena: timed challenges and local competition. Commercialization: accounts, entitlements, payments and school licenses; validate pricing and demand first.

## Card Studio acceptance criteria
- Canonical quiz model preserves language, difficulty, FEN, arrows, highlights and explanations; reconcile original datasets before release.
- Shared SVG geometry maps squares to centers for both orientations, including knight arrows and independent solution diagrams.
- Gallery, filters, zoom, side-by-side previews, editing, review status and local persistence.
- Configurable trim, bleed, safe area; alternating or separate front/back PDFs and duplex A4 proofs. Validate dimensions, fonts, overflow and missing answers. PDF/X and CMYK depend on manufacturer.
- Six representative prototype cards and a physical proof before full production.

## Security and architecture
Static browser app with independent data adapter, quiz model, SVG renderer, layout, validation, review store and export modules. Public code; encrypted data only. AES-256-GCM with unique random nonce, random salt and versioned PBKDF2-SHA-256 parameters. Strong passphrase supplied locally, never committed. Decrypt in memory over HTTPS; no plaintext in Git, logs or caches. No persistent key by default; encrypt sensitive edits. Authorized users can extract data; commercial access requires server-side authorization. Use synthetic public fixtures and audit artwork rights.

## Backlog
1. Inspect source schema and arrow conventions.
2. Build renderer and geometry regression tests.
3. Prototype six layouts and review UX.
4. Implement encrypted import and encryption utility.
5. Implement PDF export and preflight.
6. Deploy and verify GitHub Pages.

Open decisions: manufacturer, card dimensions, authoritative dataset, artwork rights, color profile and passphrase provisioning. Original private repository remains unchanged.

## Authorized extension
A separate Academy preview and automated quality audit now extend phase 1 under explicit owner instruction. The public web quiz remains separate. Accounts, schools, commercialization and other roadmap phases remain deferred. See [architecture](ARCHITECTURE.md).
