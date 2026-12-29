# Learning navigation

The change from d2b22c6 to afcb477 adds links to the existing discovery and single-player rounds. The Arena starts the selected round directly. Exiting returns to Lernen. Existing multiplayer and result links still use the same hashes.

Four independent read-only AI reviewers examined the implementation. R1 cleared scoring and learning separation. R2 checked route mounting and compatibility. R3 checked the labels, keyboard focus and flow. R4 reviewed regression and privacy risks. No Critical or High findings. R3 and R4 noted that the English learning page opens the existing German game interface and returns to German. Translating the Arena remains outside this navigation change.

git diff --check and the focused navigation registry test passed. The Chromium case “Lernen opens both existing rounds and returns to the learning page” entered each round at 360 px, closed it and checked the Mehrspieler destination at 1280 px. The public audit flagged only logic. Changes in Academy, Welcome, Product and Arena concern labels, round entry and exit. Exercise IDs, correctness checks, ordering, scoring, mastery and challenge encoding are unchanged. After review only the technical logic entry changed from ff4cbc47 to 6b940e72. npm run qa:didactics passed. Trainer review remains pending for 89638530.

Release CI also selected the existing card feedback test. It expected sample CC-001 but opened M01-mini-rules from the published deck. The case now uses the same synthetic samples fixture as Studio tests, retaining its exact ID assertion and lock checks. The isolated Chromium case passed.
