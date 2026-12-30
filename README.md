# ChessClue Studio

## Decks 08 bis 10 · Züge ausprobieren

[Eröffnung](public/Deck-08.pdf#page=5) · [Endspiel](public/Deck-09.pdf#page=5) · [Pläne vergleichen](public/Deck-10.pdf#page=5) · [Lernwege und Abschlusstests](docs/reviews/decks-08-10.md)

## Deck 07 · Clue und die drei Burgtore

[Schachmatt!](public/Deck-07.pdf) · [Drei Türme auf c1](public/Deck-07.pdf#page=17) · [16 Zusatzrätsel](public/Deck-07-Extra.pdf) · [Lernweg und Test](docs/reviews/deck-07.md)

## Deck 06 · Ein Bauer, zwei Ziele

[Werde ein Taktikfuchs](public/Deck-06.pdf) · [Drei Züge nachspielen](public/Deck-06.pdf#page=23) · [Lernweg und Test](docs/reviews/deck-06.md)

## Wettkampf und Üben

In den [zehn Mini-Decks](docs/mini-decks/README.md) zählt jede richtige Antwort im Wettkampf einen Punkt. Glühbirnen zeigen Übungssterne. [Regelkarte](public/ChessClue-Regelkarte-A6.pdf) · [Deck 05](public/Deck-05.pdf)


[Demo-Shop](https://s0h0.github.io/ChessClueStudio/#kaufen) · [Business Case](docs/BUSINESS_CASE.md)

Browser-based authoring for printable chess cards. Open the [Suite](https://s0h0.github.io/ChessClueStudio/), [Card Studio](https://s0h0.github.io/ChessClueStudio/#studio) or [Release Journey](https://s0h0.github.io/ChessClueStudio/journey/). Use only synthetic exercises on a public demonstration computer.

## Quick start

1. Open a card from the catalogue. Choose the editing language next to the page title. Changes stay in memory until you save them.
2. In **Chessboards & annotations**, select a piece and a square. Uppercase pieces are white. Use the dot to erase. Move and arrow tools take two squares. Tab and Enter work on the board. Copy to back to add solution annotations.
3. Set the module, objective, difficulty and applicable stage. Select editions under **Decks & rewards**. Each membership sets its own level, points and deck order.
4. Use **Review** for human sign-off. Check all languages and editions. Revisit any missing source, ambiguous answer, unverified chess position or print warning. Review checkboxes record attestations locally. The Studio cannot authenticate a reviewer.
5. In **Print Studio**, select a deck and language. Uncheck **Approved only** to proof the synthetic drafts. A catalogue selection restricts the batch. Alternating pages contain a front and back per card. Allow multiple downloads for separate files. Print A4 long-edge duplex at 100%. The default trim is 63 × 88 mm plus 3 mm bleed with a 4 mm safe inset. The PDFs are RGB proofs. Obtain manufacturer requirements and a physical proof before production.
6. In **Workspace**, enter a unique passphrase and save encrypted or download a vault. Back up the vault before clearing browser storage. Lock clears the active project, passphrase, selection and undo history. Downloads and external copies persist. Avoid shared computers and untrusted browser extensions.

## Development

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Use localhost or HTTPS for Web Crypto. Follow the [one-pass workflow](docs/DEVELOPMENT_WORKFLOW.md#verify-once-per-affected-scope). Batch related edits, check the diff and run only affected cases. For example, use `npx vitest run tests/quick-checks.test.js`. For changes to the concept or insert PDFs, `node scripts/check-static-proofs.mjs` checks the text immediately with Poppler. Share successful results and repeat only invalidated checks.

The following full regression commands are for nightly or explicit diagnostics.

```sh
npm run build
npm test
npx playwright install --with-deps chromium firefox webkit
npm run e2e
node scripts/check-proofs.mjs
```

The last check requires Poppler utilities. The app builds to dist with relative paths. The review tracker retains its independent browser-local checklist. Keep tracker comments free of confidential information.

## Data handling

Canonical [JSON Schema](public/project.schema.json) is generated from the TypeScript model. The adapter accepts provisional v1 card arrays and v2 projects. CSV and XLSX use a settings record and ordered card records. JSON cells are split into numbered parts to preserve long data and images. Keep the leading tilde on data cells. Edit English or German question columns for bulk changes, retaining the original row order and complete parts. Use a single worksheet. Re-review imported content.

### Legacy cards and print checks

Back up any edited project before importing. In Workspace, import the original CSV or first XLSX sheet, then return to Workspace and use **Restore legacy images** for the referenced PNGs or JPEGs from assets and assets/images. You can select files in several batches. Matching ignores case, rejects ambiguous names in a batch and fills only empty slots. The importer keeps original fields, converts emphasis and red/blue spans to Studio roles, and uses image options for filename choices. Reimport to convert text from an older migration. No approval is granted.

In Print Studio, choose a deck and language, clear **Approved only** for drafts and select **Validate batch**. Clear any catalogue selection to include the whole deck. Text checks cover every project language. Layout checks use the chosen language and both sides. Download the private JSON report for the affected IDs and fields. Unsupported annotations and malformed formatting need manual review in the editor. A draft can omit a separate legacy explanation. Curriculum still checks explanations before approval.

The private command accepts optional logo and mascot paths followed by local image folders. Use two empty quoted arguments to skip both logos. Folder search is nonrecursive. Never put source files or output in the checkout. Use a private terminal with shell tracing disabled.

```bash
read -rs -p 'Vault passphrase: ' secret
printf '%s' "$secret" | node scripts/migrate.mjs /private/master.csv /private/draft.vault /private/logo_bg_horse.png /private/unicorn_violet.png /private/assets /private/assets/images
unset secret
```

A downloaded plaintext project, spreadsheet or print proof is sensitive. AES-GCM protects a locked vault at rest. The browser exposes unlocked data to the local user. A public GitHub Pages origin can share browser storage with other projects on that origin. Prefer a trusted dedicated local origin and offline vault files for confidential work.

## Design and licenses

The standard preview uses a text label until original artwork is loaded privately. Import original PNG files in Print Studio or the migration utility. The three themes are provisional. Chess silhouettes use Font Awesome Free solid icons by Fonticons, Inc., recolored and outlined under [CC BY 4.0](public/FontAwesome-license.txt). Preserve attribution with distributed cards. UI typography uses [Inter](public/Inter-license.txt) and proofs embed [DejaVu Sans](public/DejaVu-license.txt). Review the [game rules](docs/GAME_RULES.md), [security model](docs/SECURITY.md) and [remaining work](TODO.md).

## ChessClue Online 2.0

Mit **Online-Duell erstellen** öffnest du direkt die Raumübersicht mit einem zufälligen Spielnamen. Für einen eigenen Namen oder zum Beitreten öffne **Spielen → Online spielen**. Übernimm den zufälligen Spielnamen oder gib deinen Spitznamen ein. Verwende keine persönlichen Daten. Wähle ein Bild. Erstelle einen Raum oder gib den sechsstelligen Code ein. Link und QR-Code öffnen den Beitritt direkt. Du kannst auch den ganzen Einladungslink ins Codefeld kopieren. Lass den Tab der Spielleitung offen. Bei kurzen Unterbrechungen wird der Beitritt automatisch wiederholt. Es gibt keine Registrierung und keinen Chat. Teile den Code nur mit Menschen, die du kennst.

Wählt Klassisch, Blitz, Team, Überleben, Turnier oder Training. Alle Modi erlauben bis zu zwölf Personen einschließlich Spielleitung. Turnier startet ab drei, alle anderen Modi ab zwei. Wenn alle bereit sind, startet die Spielleitung den Countdown. Tippe zum Antworten direkt auf ein Feld und schau dir mit den anderen die Lösung an. Am Schluss seht ihr die Rangliste für eure Partie. Danach könnt ihr im selben Raum eine Revanche spielen. Bei Netzproblemen lass den Tab geöffnet. Das Spiel versucht automatisch, die Verbindung wiederherzustellen.

[Konzept und Spielregeln](docs/CONCEPT.md#online-20--browser-spiel-für-familien) · [Serverbetrieb und Datenschutz](docs/ONLINE.md)

## Lernen, Spielen und Üben im Studio

Öffne im Studio **Lernen**, **Spielen** oder **Üben** direkt im Menü. Die Karten bleiben beim Wechsel geöffnet. Die erste Feldauswahl zählt sofort. Bei Aufgaben mit zwei Zielen zählt das Paar. Mit der Tastatur bewegst du dich per Pfeiltasten und antwortest mit Enter. Die Glühbirne zeigt einen Tipp, das Kreuz beendet die aktuelle Ansicht. Im Raum siehst du sofort, wer schon geantwortet hat.

## Veröffentlichung und Rollback

Nach erfolgreichen Prüfungen werden abgeschlossene Änderungen über einen Pull Request auf GitHub Pages veröffentlicht. Der letzte geprüfte Live-Stand bleibt als Git-Tag erhalten. [Anleitung zur Rückkehr auf eine frühere Version](docs/ROLLBACK.md)

**Probleme beim Beitritt?** Öffne auf beiden Geräten im Raum „Verbindungsdiagnose“ oder beginne über [die Diagnoseseite](https://s0h0.github.io/ChessClueStudio/spiel/#spielen/raum/debug). Erstelle einen Raum, tritt vom zweiten Handy bei und speichere beide Protokolle vor dem Neuladen. Die App sendet keine Protokolle automatisch.

### Online-Räume überwachen

Der [Live-Test](https://github.com/s0h0/ChessClueStudio/actions/workflows/room-monitor.yml) prüft den Weg vom Erstellen bis zur Rangliste mit zwei Browserkontexten. Bei zwei Fehlschlägen im selben Lauf entsteht ein gemeinsamer GitHub-Bericht. Vollständige Diagnoseprotokolle bleiben lokal. [Betrieb, freiwillige Fehlerzähler und Reparatur-Agent](docs/MONITORING.md)

Nach einem App-Wechsel meldet die Spielleitung einen bestehenden WebRTC-Raum automatisch wieder an, solange der Tab aktiv bleiben kann. Kehrt nach dem Teilen direkt ins Spiel zurück. Bei Problemen mit dem Datenkanal probiert dasselbe private WLAN. Der Browser kann die PeerJS-Relays auch über TCP anfragen. Die Verfügbarkeit dieser Dienste hängt vom Netz ab.

## Mate and diagram practice

Open Lernen → Matt & Diagramme for the bilingual exercise board. The Studio Workspace button **Add Mate · Lichess CC0** adds two decks without replacing the current project. **Load diagram examples** opens a separate project. Save edited projects first. Choose a deck in Print Studio and clear Approved only for a draft proof. Print at actual size on A4, duplex, long edge.

To reproduce the selection from a local copy of the [CC0 puzzle database](https://database.lichess.org/#puzzles), run `zstd -dc lichess_db_puzzle.csv.zst | node scripts/import-mates.mjs` with Node 24. A newer dump can change the selection. Review the diff, rerun the tests and retain the prior data until reviewed. The checked-in subset preserves IDs, source positions, setup moves and solutions. No live Lichess connection is required to play.

### Öffentliche Kartensammlung

[Studio](https://s0h0.github.io/ChessClueStudio/#studio) lädt bei jedem Start [ChessClueMaster.json](public/ChessClueMaster.json) ohne Passwort. Die zehn Mini-Decks enthalten 448 deutsche Aufgaben sowie je eine [Regel- und Fantasiekarte](public/Regel-und-Fantasiekarten.pdf) und eine [Geschichtenkarte](public/ChessClue-Geschichtenkarte-A6.pdf) pro Deck. Der [XML-Export](public/ChessClueMaster.xml) verwendet die W3C-Darstellung für xml-to-json. Die [332 bisherigen Karten](public/ChessClue-332.json) bleiben als zweisprachiges Archiv verfügbar. Alle Inhalte und ihre Git-Historie sind öffentlich. Private Projekte bleiben im lokalen Tresor.

1. Wähle im Studio eine Karte und die Bearbeitungssprache. Exportiere das geänderte Projekt im Arbeitsbereich als JSON.
2. Ersetze in einem eigenen Branch `public/ChessClueMaster.json` durch den geprüften Export. Bei direkter Bearbeitung der Datei gehören deutsche Fragen in `question.de` und Antworten in `answer.de`. Behalte IDs und Zuordnungen bei. Erzeuge anschließend mit `node scripts/master-xml.mjs` die XML-Datei neu.
3. Prüfe den Vergleich und die Lerninhalte. Nach dem Merge in `main` veröffentlicht GitHub Pages die Datei und prüft ihre SHA-256-Prüfsumme. Lade Studio neu. Lokales Speichern allein ändert die öffentliche Fassung nicht.

Bei einem Ladefehler zeigt Studio einen Hinweis mit einer Wiederholungsfunktion. Der vorherige verschlüsselte Release bleibt als Archiv erhalten. [Rollback](docs/ROLLBACK.md).
