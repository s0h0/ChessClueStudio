# ChessClue Suite · Masterplan für [Issue #23](https://github.com/s0h0/ChessClueStudio/issues/23)

**Zuerst UI-01 durchführen.** In einem frischen Browser auf 320 px als Gast einem zweiten Spieler beitreten. Eine Runde spielen und Frage, abgegebene Antwort, Warten und Auflösung nebeneinander dokumentieren. Eine Karte als Vorlage überarbeiten, dann auf weitere Typen übertragen.

[Aufgaben und Fortschritt](../TODO.md) · [Etappen und Aufwand](ROADMAP.md) · [Technik](ARCHITECTURE.md) · [Kalkulation](BUSINESS_CASE.md) · [Öffentliche Suite](https://s0h0.github.io/ChessClueStudio/)

Ausgangspunkt ist der Stand `b367b1b` mit lokaler Lernhistorie, Online-Räumen und 36 Demoangeboten. Bei Raumtests die drei Minuten für den Verbindungsaufbau und fünf Minuten für die Rückkehr aus [#24](https://github.com/s0h0/ChessClueStudio/pull/24) berücksichtigen und den veröffentlichten Wiederverbindungsablauf aus [#22](https://github.com/s0h0/ChessClueStudio/pull/22) abgleichen. Das Hauptticket bleibt bis zur Abnahme offen.

## Arbeitsweise

Nur [TODO.md](../TODO.md) führt den Status. Leeres Kästchen bedeutet **Offen**. Bei Beginn **In Arbeit**, **In Prüfung** oder **Blockiert** mit Grund und Zuständigkeit am Eintrag ergänzen. Erst **Abgenommen und veröffentlicht** erhält ein Häkchen. Zähler und Nachweis gemeinsam aktualisieren. Die 62 fachlichen Aufgaben ergänzt REL-01 für die gemeinsame Abnahme. Je Aufgabe alle Schritte durchlaufen.

1. Anforderung zuordnen, Ausgangszustand reproduzieren, Test und messbares Ziel vor Änderung festlegen. Abhängigkeiten prüfen.
2. Auf eigenem Branch umsetzen. Regressionstest ergänzen. `npm run qa:didactics`, `npm test`, `npm run build` und relevante Playwright-Projekte ausführen. Für Lernänderungen die [didaktische Prüfung](LEARNING_QUALITY_AND_MISSIONS.md) einschließlich Folgeziele dokumentieren.
3. Produkt, Architektur, Bedienbarkeit und Sicherheit unabhängig nach [Workflow](DEVELOPMENT_WORKFLOW.md) prüfen lassen. Kritische und hohe Befunde korrigieren, erneut testen und unabhängig nachprüfen lassen. Menschliche Freigaben separat festhalten.
4. TODO, Release Notes und Journey aktualisieren. PR mit Bezug auf #23 und grünen GitHub-Prüfungen übernehmen. Vorherigen Stand nach [Rollback-Anleitung](ROLLBACK.md) sichern, Pages prüfen, neuen Stand markieren. Keine privaten Daten im Nachweis.

**Nachweis je ID** · Datum und Commit · Ausgangslage · Schritte und Testdaten · Soll/Ist · PR und Prüflauf · Review und Freigabe · Live-Link und Rückfalltag · offene Punkte.

## Referenzen für M1 und M2

| Bedeutung | Sichtbares Zeichen |
|---|---|
| Richtig | Grün ✓ |
| Falsch | Rot × |
| Auswahl | Blauer Rahmen innen, Tastaturfokus als separater Außenring |
| Hinweis | Gelb gestrichelt mit dunkler Kontur |
| Gefahr | Orangefarbener Warnpfeil mit ! |
| Verteidigung | Violetter Pfeil mit Schild |
| Lösungsweg | Grüne nummerierte Pfeile |

Vorschlag für das [Farbkonzept](COLOR_AND_HINT_CONCEPT.md). Feldflächen unter Pfeilen, Figuren und Koordinaten darüber, Fokus außen. Pfeile vor Figuren kürzen und parallele Linien versetzen. Vor Auflösung auch für assistive Technik keine Wertung. Für Einzelfeld, Springerzug, Gabel, Zugfolge und Überlagerung je eine synthetische Stellung mit Weiß und Schwarz unten anlegen. Feldnamen, Richtung und Reihenfolge in Text, Brett, Vorschau und Graustufendruck abgleichen.

## Prüfprogramm für jedes Paket und M8

- Chromium, Firefox und WebKit auf 320 und 390 px sowie Desktop prüfen. Tastatur, Screenreader, reduzierte Bewegung, deaktivierten Ton und WCAG 2.2 AA prüfen, insbesondere 4,5 zu 1 für normalen und 3 zu 1 für großen Text.
- Alten Raumlink in zweitem Profil öffnen, Verbindung trennen und zurückkehren. Spielstand vergleichen. Gasttraining fortsetzen, lokalen Studio-Entwurf neu öffnen und Regel-PDF herunterladen. Suite, Lernen, Üben, Spielen, Coach, Regeln und Shop prüfen.
- Nur für Handel, Bestellmails und M8 gilt zusätzlich der Kaufablauf. In der Testumgebung Bestellung bis Erstattung verfolgen, Bestätigung wiederholt und verspätet zustellen, Bestellung und E-Mail zählen. Kauf deaktivieren und auch serverseitige Ablehnung prüfen. Auf Pages nur öffentliche Funktionen prüfen.
- Moderierte Tests vor und nach der Änderung mit gleichem Ablauf und anonymen Ergebnissen. Median der Sekunden vom Seitenaufruf bis zur bedienbaren Aufgabe und Anzahl Aktionen erfassen. Anteil der Personen messen, die die Auflösung ohne Hilfe erklären und nach Neustart die passende Mission fortsetzen. Jeweils Stichprobengröße angeben. Erfolgreiche Testkäufe mit genau einer Bestellung und Bestätigung pro Versuch zählen. Ausgangswerte noch offen.

## Entscheidungen vor dem Pilot

Produktverantwortung bestätigt Grundspiel, physischen Versand innerhalb Deutschlands und Konditionen oder dokumentiert eine andere Wahl. Betrieb benennt Verantwortliche und Vertretung für Domain, Zahlung, Anfragen, Versand und Erstattung. Schulen und Vereine legen zulässige Synchronisationsfelder mit Datenschutzverantwortlichen fest. Bis dahin lokal bleiben. Vor kostenpflichtigen Diensten, DNS-Änderungen und echten Zahlungen jeweils ausdrückliche Freigabe einholen. REL-01 prüft die verkaufsbereite Testversion, PAY-12 folgt separat.

## Zuordnung der 31 Anforderungen

Reihenfolge und Wortlaut aus dem Ticket bei Planung. Bei Änderungen die Zuordnung mitpflegen.

| Nr. | Anforderung | Aufgaben |
|---|---|---|
| 1 | **Vor der Antwort:** Runde, Punktwert, Aufgabe, Brett und aktuelle Handlung sind klar erkennbar. Keine Lösung über Farbe, Markierung, zugängliche Beschriftung oder vorzeitiges Feedback verraten. | UI-01, UI-02, UI-03 |
| 2 | **Nach der Antwort:** Die gewählte Antwort sichtbar zurückmelden, doppelte Eingaben verhindern und erklären, auf wen oder was gewartet wird. Bei Zeitablauf, Verbindungsabbruch und Rückkehr den nächsten möglichen Schritt zeigen. Raumbeitritt und Wiederverbindung mit #22 und #24 abstimmen. | UI-06 |
| 3 | **Bei der Auflösung:** Eigene Antwort, richtige Lösung, Punkte und kurze Begründung zusammen anzeigen. „Weiter“ verdeckt weder das Brett noch eine Antwort. Am Ende sind Revanche und gezieltes Wiederholen erreichbar. | UI-05, UI-07 |
| 4 | **Text und Farbe:** Bei „Deine Antwort c4 · Richtig d4“ erhält nach der Auflösung nur **d4** das grüne Häkchen. **c4** bleibt als eigene falsche Wahl beschriftet. Figuren, Fachbegriffe und Koordinaten in der Frage bleiben neutral. Bei Wahr/Falsch die Aussage als Ganzes bewerten. Gleichwertige Zielfelder als Menge, Zugfolgen in ihrer Reihenfolge darstellen. Deutsch und Englisch prüfen, soweit verfügbar. | UI-04 |
| 5 | Das [bestehende Farb- und Hinweiskonzept](https://github.com/s0h0/ChessClueStudio/blob/main/docs/COLOR_AND_HINT_CONCEPT.md) um eine visuelle Legende mit Beispielen ergänzen. Vorschlag: blauer Rahmen für Fokus, gelbe gestrichelte Kontur für Hinweise, grünes Häkchen für richtig, Kreuz für falsch, eigener Pfeilstil für Drohungen. | VIS-01, VIS-02 |
| 6 | Auswahl und Tastaturfokus gleichzeitig erkennbar halten. Für überlagerte Markierungen die Reihenfolge festlegen. Pfeile dürfen Figuren, Koordinaten und Zielfelder nicht verdecken. | VIS-05 |
| 7 | Referenzfälle mit Weiß und Schwarz unten prüfen: einzelnes Feld, Springerzug, Gabel mit zwei Zielen, Zugfolge und überlappende Pfeile. Für dieselbe Stellung müssen Text, Brett, Vorschau und PDF inhaltlich übereinstimmen. Druck zusätzlich in Graustufen prüfen. | VIS-03, VIS-04, VIS-06 |
| 8 | **Erster Besuch:** Auf der [Startseite](https://s0h0.github.io/ChessClueStudio/) führt „Erste Mission starten“ mit höchstens zwei Aktionen zur ersten spielbaren Aufgabe. Lernen, Üben, Spielen, Coach, Regeln und Shop bleiben direkt erreichbar. Verwaltung startet eingeklappt. | GAME-01 |
| 9 | **Rückkehr:** „Weiterlernen“ öffnet die letzte sinnvolle Aufgabe. Offene Fehler und Fortschritt stimmen mit dem lokalen Lernstand überein. Ohne gespeicherte Daten erscheint ein verständlicher Einstieg. | GAME-02, GAME-08 |
| 10 | **Spielgefühl:** Eine spielbare Beispielmission mit Karte, Ziel, Clue als Begleiter, optionalen Hinweisen, sichtbarem Fortschritt und Abschluss gestalten. Nach einem Fehler einen verständlichen Hinweis und einen neuen Versuch anbieten. Nach Erfolg folgt eine passende nächste Aufgabe. | GAME-03, GAME-04 |
| 11 | Aufgaben mit Hilfe, selbstständig gelöste Aufgaben und reine Spielpunkte unterscheiden. Bestehende Lernziele, Freischaltungen und Wiederholungslogik erhalten. Keine verlorenen Fortschritte durch pausierte Tage. Bewegung reduzierbar, Ton abschaltbar. | GAME-05, GAME-06, GAME-07, GAME-09 |
| 12 | Drei Musterseiten als Vorschlag für die erste Serie: **Grundspiel** für Familien, **Schulset** für Klassen und **Vereinsset** für Trainingsgruppen. Pro Seite Nutzen, Zielgruppe, Lieferumfang, Anwendungsbeispiel und Verfügbarkeit angeben. | SHOP-01, SHOP-02, SHOP-05, SHOP-06 |
| 13 | Je Muster ein Titelbild, eine Detailansicht und eine Anwendungsszene erstellen. Kartenmotive aus dem freigegebenen Renderer übernehmen. Rechte und Herkunft dokumentieren, Entwürfe als solche kennzeichnen. Keine erfundenen Lieferbestandteile oder erkennbaren Kinder ohne passende Freigaben. | SHOP-03, SHOP-04 |
| 14 | Einheitliche Bildausschnitte, responsive Größen, Alternativtexte und schnelle Ladezeiten prüfen. Die übrigen Demoartikel weiterhin klar als Vorschau ausweisen. Keine Bestellmöglichkeit für ungeprüfte Angebote. | SHOP-07 |
| 15 | Architekturentscheidung dokumentieren: bestehendes statisches Frontend, serverseitige API und Datenbank, betreute Dienste im Vergleich zu Eigenbetrieb. Kosten, Betrieb, Datenstandort, Ausfallverhalten und Anbieterwechsel betrachten. | SYS-01 |
| 16 | Datenmodell mit Beziehungen für Nutzer, Organisationen, Mitgliedschaften, Lernfortschritt, Produkte, Preise, Bestellungen, Positionen, Zahlungsstatus und Supportfälle entwerfen. Lern- und Bestelldaten trennen. Lokale private Studio-Inhalte bleiben lokal. | SYS-02 |
| 17 | Rollenmatrix für Gäste, Lernende, Eltern, Lehrkräfte, Trainer, Support und Administration definieren. Gastspiel erhalten. Anmeldung, Kontowiederherstellung, Sitzungsende, Mehrfaktor-Anmeldung für Admins, Datenexport und Löschung testen. Rollen und Organisationsgrenzen serverseitig durchsetzen. | SYS-03, SYS-04, SYS-05, SYS-07, SYS-10 |
| 18 | Synchronisation nur nach bewusster Auswahl. Konflikte zwischen zwei Geräten, Offline-Nutzung und Rückkehr zum Gastmodus beschreiben. Datenschutz für Minderjährige, Aufbewahrung, Einwilligungen sowie Backup und Wiederherstellung vor dem Pilot klären. | SYS-06, SYS-08, SYS-09 |
| 19 | Ein freigegebenes Pilotprodukt auswählen. Preis, Steuern, Versandgebiet, Bestand, Lieferzeit, Rückgabe und Verantwortlichkeit verbindlich klären. Gehosteten Checkout und eigenen Warenkorb nach Aufwand und Gebühren vergleichen. | SHOP-08, PAY-01 |
| 20 | Im Testsystem durchspielen: Produkt → Bestellübersicht → Zahlung → Bestätigung → Versand oder digitaler Zugang → Erstattung. Gastkauf für physische Produkte prüfen. Preise und Verfügbarkeit vor dem Kauf serverseitig validieren. | PAY-02, PAY-03, PAY-04, PAY-05, PAY-07, PAY-08 |
| 21 | Zahlungsstatus nur über bestätigte Anbieterdaten aktualisieren. Signierte Webhooks prüfen und wiederholte oder verspätete Ereignisse ohne Doppelbuchung verarbeiten. Keine Kartendaten oder geheimen Schlüssel im Frontend. | PAY-06, PAY-10 |
| 22 | Erfolg, Abbruch, Ablehnung, verzögerte Bestätigung, doppelte Zustellung, Storno und Rückzahlung testen. Ein erfolgreicher Testkauf führt zu genau einer bezahlten Bestellung und einer Bestätigung. Bei Ausfall bleibt der Status nachvollziehbar. | PAY-09, PAY-10, COM-04 |
| 23 | **Vor Livebetrieb:** Anbieter, Verträge, Pflichtangaben, Datenschutz, Widerruf, Steuern, Support und Rückabwicklung fachlich freigeben. Kaufoption pro Artikel abschaltbar machen. Testmodus und Produktivbetrieb trennen. | PAY-11, PAY-12 |
| 24 | Domainzugriff und Versanddienst klären. Adressen wie `support@chessclue.com` und `bestellung@chessclue.com` sind Vorschläge. Absenderprüfung mit SPF, DKIM und DMARC, Antworten, unzustellbare Nachrichten und Wiederholungen testen. | COM-01, COM-02 |
| 25 | Vorlagen für Zugang, Bestellung, Versand, Erstattung und Support erstellen. Bestellmails und optionale Marketing-Einwilligung trennen. Keine Passwörter oder vertraulichen Lerndaten versenden. | COM-03, COM-04, COM-05 |
| 26 | Livechat als Supportkanal mit Erreichbarkeit, Übergabe an einen Menschen und Kontaktformular außerhalb der Servicezeiten konzipieren. Supportchat vom Schachcoach unterscheiden. Zugriffe, Löschfristen, Missbrauchsschutz und sichere Kontaktwege für Minderjährige festlegen. | COM-06, COM-07, COM-08, COM-09 |
| 27 | Je Paket einen reproduzierbaren Test und einen verlinkten Änderungsnachweis ergänzen. UI auf 320 und 390 px sowie Desktop, per Tastatur, mit Screenreader und reduzierter Bewegung prüfen. Textkontrast nach WCAG 2.2 AA. | UI-08, REL-01 |
| 28 | Bestehende Raumlinks, Spielstände, lokale Entwürfe, PDF-Download und Gastnutzung nach Änderungen prüfen. GitHub-Prüfungen und Live-Test auf Pages dokumentieren. Testkäufe ausschließlich in einer Testumgebung durchführen. | REL-01 |
| 29 | **Produktentscheidung:** Welches Angebot soll zuerst verkauft werden, in welchen Ländern und mit welchem Liefermodell? | PAY-01 |
| 30 | **Betriebsentscheidung:** Wer betreut Domain, Zahlungsdienst, Kundenanfragen und Rückerstattungen? Welche Daten dürfen Schulen und Vereine synchronisieren? | SYS-01, SYS-08, COM-01, PAY-11 |
| 31 | **Erfolg messen:** Zeit bis zur ersten Aufgabe, verständliche Auflösung ohne Hilfe, Wiederaufnahme einer Mission und erfolgreicher Testkauf. Ausgangswerte zunächst in moderierten Tests erheben. | UI-01, UI-05, GAME-02, PAY-10, REL-01 |
