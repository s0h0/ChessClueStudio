# Public demo shop review

The Suite menu and landing page both open the existing #kaufen route. The catalogue also replaces the old standalone placeholder. No checkout, data collection, inventory commitment, game or scoring changes.

Four independent AI reviews inspected the working tree against fa7cbc2. None reported critical or high issues.

- Product. Verified the 36 offers, three audience counts, unit margins, scenario totals and break-even calculations. Narrowed the example about simultaneous attacks to a fork. The numbers are illustrative assumptions, pending real customer and supplier validation.
- Architecture. Used stable product identifiers and mapped icons by category rather than list order. Both entry points share one catalogue.
- UX. Checked desktop and mobile layouts and keyboard interaction. Added the product name to each example disclosure for screen readers. Reset now restores focus to the search field.
- QA and privacy. No order processing or private material. The logic snapshot changed because the product router imports the shop and replaces the placeholder. No changed educational content, policy, scoring or item fingerprints. The shop contains illustrative product copy and no assessed responses.

Local evidence covers the production build, desktop and 320 px browser tests, category, audience and search filters, absence of results, reset, keyboard examples and the rules link. GitHub Actions records the final multi-browser checks and deployment separately. No commercial or teaching approval is implied.

After integrating 5e65c2f the same router-only change remains relative to the online card update. The combined technical audit differs only in the reviewed logic digest.
