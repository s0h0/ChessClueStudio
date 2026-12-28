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

## Online 2.0 · Browser-Spiel für Familien

Beim Erstellen und Beitreten schlägt das Spiel einen zufälligen Fantasienamen vor. Das Kind kann ihn durch einen eigenen Spitznamen ersetzen und ein Bild wählen. Am Schluss zeigt eine Rangliste im Raum die Plätze, Punkte und richtigen Antworten. Gleichstände teilen einen Platz. Es braucht weder Konto noch App. Im privaten Raum gibt es keinen Chat, keine öffentliche Suche, keine Werbung und keine dauerhaften Profile. Ein sechsstelliger Zufallscode, ein kopierbarer Link und ein lokal erzeugter QR-Code führen zur gleichen Lobby. Teile die Einladung nur mit vertrauten Personen. Auf kleinen Displays stehen der aktuelle Schritt, große Tasten und das Brett im Mittelpunkt. Text ergänzt Farben und Symbole.

Die Spielleitung wählt Modus, fünf oder zehn Aufgaben, Grundlagen, gemischte Aufgaben oder Taktik und gegebenenfalls ein Zeitlimit. Alle sehen die Regeln, die Verbindung und wer bereit ist. Änderungen erfordern erneute Zustimmung. Nach dem Start zählen alle gemeinsam von drei herunter. Die Auswahl eines Feldes gibt die Antwort sofort ab. Bis zur Auflösung sehen andere nur, wer schon geantwortet hat. Erst danach erscheinen Punkte, Lösung und Begründung. Alle bestätigen den nächsten Schritt. Eine gemeinsame Auswertung zeigt richtige, falsche und fehlende Antworten je Runde. Wer Revanche wählt, stimmt im selben Raum für ein neues Spiel.

- Klassisch spielt zu zweit um Punkte. Die Aufgabenwerte reichen von eins bis fünf.
- Blitz belohnt schnelle richtige Antworten mit einem Zusatzpunkt in der ersten Hälfte der Zeit.
- Team spielt gemeinsam um mindestens 60 Prozent der verfügbaren Punkte.
- Überleben beginnt mit drei Herzen. Fehler und Zeitüberschreitungen kosten ein Herz. Bei null endet das Duell. Herzen entscheiden vor Punkten.
- Turnier ist ein simultaner Quizwettbewerb für drei bis acht Kinder mit gemeinsamer Rangliste und geteilten Plätzen.
- Training gibt Tipps, lässt Zeit zum Erklären und zeigt den gemeinsamen Lernfortschritt ohne Siegerdruck.

Die fünf öffentlichen Übungsbilder bleiben die Grundlage. Zehn Runden nutzen auch Spiegelungen, engere Themen wiederholen Muster. Es handelt sich um ein Quiz, nicht um einen Nachweis von Lernzielen. Keine privaten Karten einbinden.

Ein eigener Spielserver verwaltet kurzlebige Räume, Zeit, bestätigte Antworten und Punkte. Nach einem Verbindungsverlust pausiert die Runde vorübergehend. Der Browser versucht automatisch, den Platz mit einem geheimen Sitzungsschlüssel wieder einzunehmen. Fehlermeldungen unterscheiden falschen Code, vollen Raum, unterbrochene Verbindung und abgelaufene Sitzung. Für statisches Hosting kann der Browser der Spielleitung die Raumlogik über PeerJS übernehmen. Dann muss er geöffnet bleiben und ist Vertrauensinstanz. Ein eigener PeerServer und TURN mit kurzlebigen Zugangsdaten unterstützen WebRTC in eingeschränkten Netzen. Der zentrale Spielbetrieb läuft unabhängig von WebRTC über WebSocket.

Abnahme erfordert mobile Bedienung ohne horizontales Scrollen, Beitritt auf getrennten Browserprofilen, verdeckte Antworten, synchronen Ablauf, Wiederverbindung, vollständige Auswertung, Revanche und Tests für alle sechs Modi. Infrastruktur und Prüfungen auf realen Mobilfunknetzen werden gesondert ausgewiesen.

## Authorized extension
A separate Academy preview and automated quality audit now extend phase 1 under explicit owner instruction. The public web quiz remains separate. Accounts, schools, commercialization and other roadmap phases remain deferred. See [architecture](ARCHITECTURE.md).

## Spielen im Studio

Lernen, Spielen und Üben teilen sich die Studio-Navigation und bleiben über die öffentliche Spielseite erreichbar. Beim Wechsel bleibt das offene Kartenprojekt im Studio. Nur der Moduswähler zeigt die gestaltete Titelgrafik. Während einer Aufgabe stehen Frage und Brett oben, die Spielaktionen sind mit beschrifteten Symbolen erreichbar. Die erste Auswahl zählt sofort. Bei mehreren Zielfeldern wird die vollständige Auswahl gewertet. Pfeiltasten bewegen nur den Fokus. Enter oder Leertaste geben die Antwort ab. Die Live-Ansicht zeigt den Bearbeitungsstand pro Person, ohne vor der Auflösung Antworten oder neue Punkte zu verraten.

### Raumbeitritt und Lobby
Ein Link aus Studio oder Spielseite, ein QR-Code und die manuelle Eingabe führen in denselben Raum. Einladungen werden erst nach erfolgreicher Anmeldung des Raums angezeigt. Bei kurzen Ausfällen wartet der Gast und versucht es automatisch erneut. Nach einem Fehler bleiben Spielname und Code zur Korrektur erhalten. Die Lobby zeigt freie Plätze, Bereitschaft und die nächste Aktion. Bei browsergeführten Räumen bleibt die Spielleitung auf der Seite.

„Online-Duell erstellen“ überspringt die Namenseingabe der Spielleitung und öffnet direkt die gemeinsame Lobby mit einem generierten Namen und dem Modus Klassisch. Gäste wählen wie bisher ihren Spielnamen. Beide bestätigen ihre Bereitschaft, dann startet die Spielleitung.
