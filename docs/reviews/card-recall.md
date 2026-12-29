# Adaptive practice review

Baseline b98c599. The acceptance criteria are durable per-card outcome summaries, more frequent retries until successful, longer gaps for correct answers, new material throughout the pool and an actionable visual overview. The public content, scoring, answer evaluation, difficulty, prerequisites, mastery rules, checkpoint forms and all downstream mission dependencies are unchanged. Only the aggregate logic fingerprint changed. The audit now covers the new scheduling and overview files.

- R1 found a blocking coverage issue in ed7a3e5. Previously answered cards could crowd out new material. Reserving an unseen slot resolved it. Independent re-review reached all 550 families in five- and ten-card rounds with both all-right and all-wrong answers. A long-run regression and a backlog test cover this fix.
- R2 reviewed versioned storage, sampling and isolation. Each mode uses a bounded per-card summary or existing Academy history. Concurrent browser tabs can overwrite simultaneous edits. Single-browser practice is intended for one learner at a time.
- R3 reviewed the icon grid, navigation and responsive layout. Subtitle styling, the mascot breakpoint and the scope of the retry count were corrected. The mobile view was checked again at 360 px.
- R4 checked privacy, retry persistence and scoring isolation. No private cards, raw answers, account or network transfer are required. The solo and pool UI warn on temporary storage. The existing public beta review remains separate from human approval.

Local checks included 92 unit tests, the production build, room typecheck, public audit and Chromium flows covering reload, two wrong attempts, correction, progress isolation, mobile views and Academy regression. Technical review does not establish optimal intervals, durable retention or transfer. Validate those with a trainer and learners before claiming efficacy.
