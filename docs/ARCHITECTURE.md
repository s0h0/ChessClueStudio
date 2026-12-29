# Architecture

Browser-first static application on GitHub Pages. Separate data adapters, normalized versioned quiz model, SVG board geometry, card layout engine, review state and PDF export. Preserve source IDs, language, difficulty, FEN, annotations, question and answer diagrams. Audit original private repository conventions before mapping; never modify original. Square centers are derived from board orientation and size; test straight, diagonal and knight arrows, overlapping arrows and highlights. Preview and PDF share geometry. Configurable trim, bleed, safe area, font embedding and front/back order; manufacturer-specific PDF/X and CMYK requirements require validation. Review gallery, filters, zoom, editing, per-card approval, overflow warnings and export approved only. Store review state locally, with explicit export/import. Use synthetic fixtures until encrypted real data is available.

## ADR 001 · Local Academy and deterministic review

The Academy extension is authorized separately from the original phase 1 brief. The product entry point supports #learn and #train alongside #spielen. The German quick duel and browser-hosted online rooms use opt-in signaling. Rooms can also use the optional central WebSocket service. Academy sessions remain local. No Studio state flows into the Academy. See [learning quality](LEARNING_QUALITY_AND_MISSIONS.md).

- The Zod v2 Card has an optional learning contract. Its objective string holds a stable ID for new lessons. Legacy labels are retained verbatim. Existing prerequisites accept comma, semicolon or newline delimiters. A label with no exact match is reported for mapping. No guessed translations or forced migration. JSON remains canonical and both spreadsheet adapters transport the same data.
- The catalogue links five mission IDs to five M01 objectives and ordered Card IDs. The nine map groups reference M01–M08 and have no authority over unlocks. Only board navigation, square location and piece identification are in the initial teaching scope. Setup, movement and later objectives require their own original examples, review and calibration. Three trial tasks, ten quiz variants and eleven synthetic Studio samples are included as separate demonstration scopes. Quiz results cannot establish mastery.
- Learning evidence is isolated behind ProgressStore. Versioned first attempts, hints and independent rounds are local and recomputed. Layout, score and typographic corrections leave mastery intact. Rule, cue, board, accepted answer, prerequisite, stage and explicit semantic revision changes retire affected evidence. Bump learning.revision for meaning-changing copy or exercise changes and policy.version for scoring changes. Local history is retained until reset. Future synchronization would need separate authorization, consent and conflict resolution.
- The Studio audit checks project structure, reuses per-card results for equal inputs and recomputes dependency closure and deck order. Card approval carries a digest of its scope. A legacy approval without matching evidence must be reopened. An approved-only export invokes a fresh audit. Draft proofs and encrypted draft saves remain available. Historical approval in a project is an editorial assertion, never a digital signature.
- Running `npm run qa:didactics` on Node 24 emits reports/didactics.json and reports/didactics.md from explicitly imported public fixtures only. Studio and public gates share src/quality/audit.ts. Mechanical checks do not certify natural language, pedagogy, ownership or general chess legality beyond the declared response rules. The historic CC-001 finding is qualitative. docs/quality-baseline.json is the initial **technical candidate** snapshot. No trainer-approved baseline exists. Review the report's current digest map against the prior snapshot, impacted objectives, order and logic before changing the tracked file in a reviewed commit. CI never writes a baseline. Require owner review of snapshot changes and protect main in repository settings.
- Per the owner’s beta release decision, pushes to main automatically publish the verified static build. Pull requests and other branches run verification only. The deployment job depends on the successful build, unit, didactic, browser, PDF and artifact checks. There is no separate SHA variable. The legacy Pages branch publisher runs independently of the workflow. Actions-only hosting remains recommended to prevent a competing publication. Keep the Academy beta label until human trainer approval is recorded.

## Shared Studio and public play views

The Studio lazily loads the same React play routes as the public entry point. A shadow root isolates editor and game styles. It is not a security boundary. The Studio keeps project state mounted while the public play components own their own feedback session and Academy progress. Switching routes does not pass Studio cards, private vault data, passwords or feedback to a room. Both entry points support the same invitation hashes.

### Quick-duel waiting room
A connected host can wait without an application deadline. During recovery the same page reuses the host ID and ephemeral PeerJS token. No token goes into the invitation or persistent storage. Initial setup and guest joins have up to five retries within 45 seconds. After advertising, host recovery allows up to 15 retries within 90 seconds per outage. A started match never restarts automatically. The change is confined to the quick-duel transport, so review focuses on lifecycle and cancellation with simulated clocks and real browser connections. Room protocols, scoring, tasks and learning data are unchanged.

## ADR · Shared public exercise pool

Use a canonical v2 Card for wording, options, source and scenes. A digital exercise adds a family ID, revision and accepted response paths, including all legal branches. The synthetic preview registry is independent of Studio projects. The beta digest and per-record CI hashes require deliberate review. Never derive them from an open project. Production approvals stay separate.

The optional offline authoring script uses python-chess 1.999. The 500 generated rows are checked in with explicit IDs. Regeneration refuses registry drift. Run from the repository root with python3 scripts/pool_positions.py in an environment with that dependency. CI and the app need no Python. Run npm run qa:didactics to check the registry and independently verify solutions using chess.js. Update the version and review the new fingerprints when making material changes. Treat the first registry as immutable for existing feedback IDs.

Discovery, Academy practice and rooms share one selector, validator and interaction component. The room host samples once and distributes an exercise ID with the pool digest. Clients with incompatible versions must update before joining. Like other synthetic fixtures, solutions are shipped in public JavaScript. Hiding player responses until reveal is a UX guarantee, not an anti-cheat guarantee. Classic solo, quick duel and v1 result links retain their five-task sequence. No checkpoint is in the public practice registry. The interactive extensions have no automatic print mapping.

## Pass-and-play boundary
The public route `#spielen/lokal` mounts LocalPlay in either entry point. src/local/game.ts deals without replacement from the approved shared pool, reserves narrower topics first and derives scores from the answer list. The four phases are handoff, question, feedback and standings. Only an explicit reveal mounts Question. A repeated submission outside the question phase is ignored. Rematch rotates seats and uses previous families as a draw penalty. The UI stores this state only in React. No room protocol, vault access, telemetry, account or Academy evidence is involved. The deterministic logic fingerprint includes both local modules.

## ADR 002 · Konten und Verkauf für [#23](MASTERPLAN_23.md) · Vorschlag

Die Suite bleibt statisch auf GitHub Pages mit React und TypeScript. Der Spielserver verwaltet kurzlebige Räume. Eine getrennte serverseitige API übernimmt Identität, Synchronisation, Bestellung und Support. API-Ausfall lässt lokales Lernen verfügbar, zeigt den letzten Synchronisationsstand und sperrt neue Käufe. Der Zahlungsstatus bleibt bis zur Bestätigung offen.

| Wahl | Kosten und Verantwortung | Standort, Ausfall und Wechsel |
|---|---|---|
| Betreut, bevorzugt für Pilot | Supabase PostgreSQL, Auth, Storage und Serverfunktionen. Grundtarif, Speicher, Traffic und Wiederherstellung kalkulieren. Team prüft Rechte, Updates und Restore. | EU-Region anfordern, Unterauftragnehmer und Logs prüfen. Bei Störung lokal weiterarbeiten. SQL-Dump, Objektexport und Identitätsmigration in Testumgebung erproben. |
| Eigenbetrieb | PostgreSQL, Auth-Dienst, Objektspeicher und API auf eigenen Instanzen. Hosting, Patches, Bereitschaft und redundante Backups einpreisen. | EU-Hosting vertraglich sichern. Team organisiert Failover, Wiederanlauf und Umzug aus versionierten Migrationen und externen Sicherungen. |

Angebote für gleiche Nutzerzahl, Speicher und Wiederherstellungsziele einholen. Entscheidung erst nach Kostenvergleich einschließlich Arbeitszeit und Datenschutzprüfung. Stripe Checkout, Transaktionsmail über ChessClue.com und Chatwoot mit geprüftem EU-Betrieb sind Kandidaten. Anbieter hinter getrennten Schnittstellen anbinden. Geheimnisse ausschließlich serverseitig halten.

### Daten und Berechtigungen

- Nutzer 1:1 Profil. Mitgliedschaft verbindet Nutzer und Organisation mit begrenzten Rollen. Elternzuordnung separat bestätigen. API prüft jede Aktion, Datenbank erzwingt Zeilenrechte. Ohne ausdrückliche Berechtigung verweigern.
- Lernschema mit Versuchen je Profil, Ziel und Mission. Fortschritt und Erfolge daraus ableiten. Nur nach aktiver Wahl synchronisieren. Offline-Versuche mit eindeutiger ID zusammenführen, Versionskonflikte bei Einstellungen zur Auswahl vorlegen. Bei Abmeldung Warteschlange stoppen, Kontocache entfernen und getrennten Gaststand laden. Keine privaten Kartendaten oder Studio-Projekte übertragen.
- Handel mit Produkt, Variante, zeitgebundenen Preisen, Bestellung mit optionalem Kundenbezug und Positionen mit eingefrorenem Preis und Steuer. Zahlungsereignisse und Lizenzen an Bestellung binden. Supportfall mit optionaler Bestellreferenz ohne Zugriff auf Lerndaten.
- Checkout-Schlüssel pro Kaufversuch und eindeutige Anbieterereignisse speichern. Signatur, Betrag, Währung und Bestellung prüfen. Statuswechsel und eindeutigen Versandauftrag gemeinsam speichern. Bei widersprüchlicher Reihenfolge Anbieterstatus abrufen. Wiederholungen dürfen weder Erstattung noch Versand verdoppeln.
- Fristen je Datenart vor Pilot festlegen. Löschung entkoppelt gesetzlich erforderliche Belege. Löschungen nach Restore nachziehen. Ausfall, fehlerhafte Zustellungen und ausstehende Zahlungen überwachen.

| Rolle | Zulässiger Umfang |
|---|---|
| Gast | Öffentliche Spiele, lokaler Stand und eigene Gastbestellung mit Zugriffsnachweis |
| Lernende | Eigenes Profil und eigene Versuche |
| Eltern | Freigegebene Ansichten verknüpfter Kinder |
| Lehrkräfte | Zugewiesene Klassen und freigegebene Lernziele |
| Trainer | Zugewiesene Vereinsgruppen und freigegebene Lernziele |
| Support | Zugewiesene Fälle und nötige Bestellinformationen |
| Administration | Zweckgebundene, protokollierte Verwaltung mit MFA, kein pauschaler Inhaltszugriff |

Das eingeklappte Menü steuert nur die Anzeige. Negative Tests je Rolle mit fremder ID und zweiter Organisation gehören zu SYS-04.

## Coach practice boundary

The coach iframe owns a chess.js game and keeps practice state outside Studio, rooms and Academy. The board projects orientation and history. The controller coordinates a cancellable worker ticket per position, and the local store replays legal moves from the original FEN. A branch copies that prefix to retain repetition evidence. Lesson metadata comes from JSON and public adapters. See [coverage and limitations](COACH.md).

The Stockfish 19 Lite single-thread worker uses UCI, 8 MiB hash and 14,000 search nodes per request. A fresh worker isolates replies and permits termination. Static relative URLs work below a Pages project path. The local worker separately applies playing policy, tactical checks and bounded goal validation. Stockfish scores never prove a lesson. Worker deadlines abort analysis without synchronous search. No shared memory or paid service is required.

### Coach extension and implementation sequence

1. Resolve assistance independently from opponent strength. A single policy governs hidden feedback, branches, warning eligibility and hints.
2. Persist move events with the before and after positions, learner colour and ply. Worker jobs for proposed moves use a separate cancellation token from the normal opponent worker.
3. Reuse lesson adapters and validation for defence, paired practice, complete results and generated items. PGN branches form a local move graph. Repertoire membership is independent of evidence of a chess error.
4. Save each learner as an IndexedDB record in chessclue.coach.v2. Each report belongs to one game and retains its own observations. One learner transaction commits the staged report, queue and derived profile together. A per-record sequence prevents silent overwrites by stale tabs. The v1 current game, retry and historical labels seed the first default profile. Prior records remain intact.
5. Process games in worker batches of twelve half-moves. A partial job has its own offset and observations. Only complete current-version reports enter the projection. A changed validator invalidates the relevant evidence. Import validates coach data and replays reports through the analysis job path. The shared recall functions operate on the selected learner’s own attempts.
6. Verify affected scopes, consolidate independent findings and use the normal Pages checks and rollback tags. See the [coach review](reviews/studio-coach.md).
