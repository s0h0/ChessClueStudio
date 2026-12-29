# One-device match review

Four independent, read-only AI reviewers assessed the implementation, tests and rules after initial verification. No Critical or High defects. No human trainer or device-lab approval is implied.

| Finding | Evidence and correction | Verification |
|---|---|---|
| PLAY-01 Medium, UX-02 Low | Setup could imply that only successful answers increase the next award. Explain round-based progression. | After a first-round miss, a correct answer in round two earns two. |
| PLAY-02 Low | Knowledge includes many binary choices. Equal point ceilings allow unequal guessing odds. | Same-topic recommendation in competition. Mixed groups still choose individual themes. |
| ARCH-L1, L2 Low | Scoring and target formulas repeated across views, deck capacities calculated during gameplay. | Central helpers, setup-only capacity check, equal ceiling and team tests. |
| UX-01 Medium | Avatar padding overlapped the nickname label at phone width. | Fixed 44px button and automated 320px gap check. |
| UX-03 Low | Round numbers were only available by hover in score cells. | Accessible labels include round and zero scores. |
| QA-02 Low | Exiting via menu could lose a match. | Added confirmation and a cancellation test. Browser history and reload still discard the match. |
| QA-03 Low | New route, rules and local modules changed the logic fingerprint. | Only logic changed. Independent recomputation matched the reviewed digest. Exercise, policy and curriculum fingerprints are unchanged. |

Two reviewers separately checked all 410 unordered combinations of themes, group sizes and round counts. The two oversubscribed combinations were rejected. The others dealt unique families. No new server, private cards or mastery evidence.

QA-01 Medium was an initial Firefox timeout at a custom 22-second limit. At repository defaults all six journeys passed across Chromium, Firefox and WebKit. Local WebKit used installed supplemental libraries. Build, 89 unit tests and deterministic QA passed before integration. All four reviewers rechecked their fixes and found no remaining release blockers.

After integration with the recall and monitor releases the architecture reviewer independently verified the combined logic digest. Only that field changed relative to the integrated baseline.
