# Scoring and mixed-skill gameplay

## Current tabletop scoring for all ten mini-decks

One fully correct card earns one game point. A wrong answer or pass earns zero. An original idea earns one participation point once. The last four cards count only as test hits. The inserts carry no score. Compare equal numbers of turns. Ties are shared. Do not rank players by bulbs or use multipliers in the standard competition.

The public mini-deck editions store one point per playable card and a separate practiceStars value for the bulbs on each exercise. A self-solved exercise earns its stars once. Test cards retain their single hit and have no practice award. Original imports keep their numeric provenance. Online and pass-and-play round scoring is independent. See [the example](CONCEPT.md#spielpunkte-und-übungssterne).

## Legacy source inventory

A mini-deck creative card earns exactly one point for sharing an idea by speaking or drawing. It has no answer key and does not count towards the final test.

Status: owner requirement; proposed rules pending playtest.
Legacy evidence: CardController.cs maps CSV Difficulty directly to CardData.Points; home.component.html renders 1–5 bulb icons using points thresholds. MASTER distribution 1:50, 2:51, 3:40, 4:18, 5:10 (394 total points). Preserve these values on migration. No separate points column. Legacy gameplay rules not fully verified.
Canonical JSON separates difficulty (1–5), instructionalStage, and rewardPoints (positive integer; default legacy value equals difficulty). Preserve original source difficulty and scoring provenance; allow explicit reviewed reward overrides. Print points prominently as numeral plus optional icons, consistently on both sides, distinct from semantic hint colors. 
## Historical scoring before the one-point rule

Classic mode: players select suitable difficulty decks, alternate turns, answer without viewing reverse; correct answer earns card and printed points, incorrect earns zero and card returns to discard. Equal number of turns; highest sum wins; ties shared or agreed tiebreak. Fixed printed hints are part of card; optional additional assistance rules agreed before play.
Mixed-skill mode: raw points favor harder decks if success rates are similar; do not claim automatic fairness. Offer optional target-score handicap per player or normalized score (earned points / available points across equal turns), agreed before play. Example adult five 4-point cards vs child five 2-point cards: four correct each yields 16 vs 8 raw, but both 80% normalized. Keep physical classic mode simple; club mode may use score sheet. Cooperative learning mode optional later.
Test child/adult and club groups, success rates, turn duration, comprehensibility, hint effects and incentives; adjust rules after evidence. Separate learning mastery from game score. Card Studio phase 1 preserves and displays points; digital score engine later. 

## Previous approach — deck-relative challenge
Primary mixed-skill mode uses different thematic/skill-tier decks, each with its own full 1–5 point range. A beginner may draw from Basics while an advanced player draws from Mate in Two or another advanced topic; both can earn the same points for comparable challenge relative to their deck. Chess English is another possible thematic deck, not necessarily an advanced tier. Deck membership, absolute chess complexity, instructional stage, deck-relative difficulty and printed reward points are distinct. A five-point Basics card need not be objectively harder than a one-point advanced card. Default gameplay compares raw collected points across appropriately selected decks with equal turns; handicaps/normalization are optional variants, not required for the primary mode. Deck selection and calibration require playtesting; avoid claiming guaranteed fairness. Canonical model should support stable deck IDs, target proficiency, membership and deck-relative difficulty/points; if a card appears in multiple decks, printed edition must resolve one unambiguous point value. Preserve legacy points until reviewed. The earlier raw-score example assumes different point ranges and does not describe this primary mode.

## Previous display convention
For Modern proofs the owner prefers one gold bulb per reward point on both sides, superseding the earlier visible numeral requirement for this theme. Numeric values remain available in the editor, accessible description and project data. Action cards have no reward. This visual change does not alter scoring.

## Legacy Text exception during prototyping
An explicit zero in the legacy Text source remains zero for difficulty, deck level and points. D0 means unrated. Other cards retain the 1–5 requirement. Keep raw values even after manual edits. Require review of all zero values and a verifiable source before approval. An unrated predecessor cannot establish a numerical difficulty jump.
