# Print Studio combined deck proofs

Baseline 5d1b8e3. Plan and acceptance criteria were to retain single-deck controls, select any subset or the whole collection, filter eligible editions, share one identical insert and carry each deck through validation and rendering. Scope bbe33ed plus count guidance, edition diagnostics and proof assertions.

Four independent read-only AI reviews found no Critical or High issues. R1 confirmed order, creative positions and edition scoring. R2 and R4 requested more detail when a card occurs in multiple decks. Combined preflight errors now identify deck name and ID. R3 noted a difference between the deck counts and the combined total. The selection explains the shared insert. No curriculum, card, review-state or vault changes.

Focused evidence

- Git whitespace and static public PDF checks passed. Vitest print-batch verified project order, one insert across 440 records, filters, empty selection, shared editions and custom rules.
- Chromium validated all ten decks with 431 output entries. The downloaded Deck 01 and 02 proof contained 134 pages. PyMuPDF confirmed two distinct 105 × 148 mm faces, then 132 pages of 69 × 94 mm, correct deck captions on both sides, the boundary at page 69 and creative pairs at 35–36 and 101–102.
- The initial test needed a longer wait for the public catalogue. Exact label queries for selects were replaced by accessible combobox names. The isolated return-to-single-deck case passed. Release CI exercises the final combined proof assertion.
- A reduced public fixture passed separate and duplex export and deck-specific overflow checks. Both separate files began with an A6 face followed by 01 and 02. On A4 the captions changed horizontal positions from 125 and 332 points to 332 and 125 on the back. The insert had its own sheet.
- Public drafts were tested with Approved only off. This is a technical proof. Physical registration, output colour and manufacturer approval remain open.
