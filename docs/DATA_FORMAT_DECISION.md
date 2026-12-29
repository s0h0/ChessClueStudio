# Data format decision

## Public mini-deck editions
For decks 01–10, points is 1 on play cards and represents a single separate hit on each final test card. Rules and story cards have no points. The optional practiceStars value (1–5) preserves the previous bulbs on play cards, including one for the imagination card. Never add it to the game score. A project without this field keeps its original display. A scene can identify a moat, bridge or gate on a card or matching item. A disc is a teaching token for an empty square. JSON and its XML projection carry these values together.

## Original decision
Status: accepted by project owner, 2026-12-28. Schema and migration pending.
JSON is the canonical exercise interchange and authoring model. CSV/XLSX are import/export and bulk-edit adapters, not competing sources of truth. XML is not required.
Use versioned JSON Schema (proposed draft 2020-12), stable exercise/objective IDs, explicit nested structures for localized content, board scenes, semantic annotations, answers, hints, instructional stages, difficulty, output capabilities and review metadata. Separate structural validation from chess legality and pedagogical review.
Inventory every legacy CSV column, markup convention and variant before finalizing schema. Preserve source values and provenance; report unmapped fields, duplicate IDs and lossy exports. Verify migration using counts, semantic comparisons and representative round-trip fixtures. Never modify the original repository. Do not migrate production content until mapping is reviewed.
Public repository contains schemas and synthetic examples only; confidential payloads use the existing authenticated-encryption policy. Never commit plaintext production exercises, passwords or keys. Later database persistence must preserve canonical model semantics. Phase 1 remains Card Studio.
