# Welche Schachhefte lohnen sich bei KDP?

[Dedicated book-export specification](KDP_EXPORT.md) · [Codex implementation prompt](prompts/IMPLEMENT_KDP_BOOK_EXPORT.md). Print Studio includes the local paperback module; the cost model below remains unchanged.

Ergänzung zum [Geschäftsmodell](BUSINESS_CASE.md) für [#33](https://github.com/s0h0/ChessClueStudio/issues/33) · Amazon.de, EUR, Taschenbuch im Direktverkauf über Amazon · Stand 29.12.2026

**Zuerst zwei Schwarz-Weiß-Probedrucke bestellen.** Das Quizkartenheft Q1 deckt die angesetzten Kosten nach 102 Verkäufen, die Arbeitsblättermappe A1 nach 106. Die Rechnung vergleicht Alternativen je Produkt. Sie belegt keine Nachfrage. Preise, Ausstattung und Arbeitsbudgets sind Annahmen.

## Vergleich

Die Preisbasis ist der bei KDP eingetragene Listenpreis ohne Umsatzsteuer. Den angezeigten Endpreis vor einem Kundentest getrennt prüfen. Druckkosten fallen je Exemplar an, Fixkosten einmalig je Variante.

<!-- kdp:start -->
| Produkt | ID | Format | Seiten | Druck | Preisbasis | Satz | Druckkosten | Fixkosten | Beitrag/Stück | Kostendeckung (Stück) |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| Quizkartenheft | Q1 | 6 × 9 Zoll | 100 | S/W | 10,00 € | 60 % | 2,05 € | 400,00 € | 3,95 € | 102 |
| Quizkartenheft | Q2 | 6 × 9 Zoll | 100 | Standardfarbe | 12,00 € | 60 % | 3,15 € | 520,00 € | 4,05 € | 129 |
| Arbeitsblättermappe | A1 | 8,5 × 11 Zoll | 120 | S/W | 13,00 € | 60 % | 2,67 € | 540,00 € | 5,13 € | 106 |
| Arbeitsblättermappe | A2 | 8,5 × 11 Zoll | 120 | Standardfarbe | 16,00 € | 60 % | 4,95 € | 660,00 € | 4,65 € | 142 |

### Quizkartenheft · Q1

Bei gleicher Aufgabenzahl liegt die Preisbasis zwei Euro niedriger. Q2 bringt pro Verkauf nur zehn Cent mehr und bindet 120 Euro zusätzlich.

**Risiko** · Pfeile und markierte Felder können in Graustufen verschwimmen. Symbole und Linienarten im Probedruck prüfen.

### Arbeitsblättermappe · A1

A1 erwirtschaftet trotz drei Euro niedrigerer Preisbasis 48 Cent mehr je Exemplar. Schwarz-Weiß passt zum Schulalltag mit Kopierern.

**Risiko** · Eine gebundene Vorlage kann am Bund Schatten werfen. Vor der Freigabe auf einem Schulkopierer auf A4 verkleinern und die Lesbarkeit prüfen.

Bei angenommenen 40,00 € pro Stunde ergeben sich folgende Arbeitsbudgets für Satz, Redaktion und Prüfung.

- Q1 10 Stunden
- Q2 13 Stunden
- A1 13,5 Stunden
- A2 16,5 Stunden

<!-- kdp:end -->

## Was wird produziert?

**Quizkartenheft für Familien und Jugendtraining.** Zwei Personen lösen kurze Aufgaben, decken die Lösung ab und vergleichen ihren Zug mit der Erklärung. Geplant sind drei Seiten Einführung, eine Schlussseite und 48 Doppelseiten mit je einer Aufgabe und einer Lösung. Aus dem Studio freigegebene Diagramme und Antworten paarweise übernehmen. Ein Innen-PDF mit Einzelseiten auf weißem Papier und einen separaten Umschlag für 6 × 9 Zoll anlegen. Beim Muster prüfen, ob aufgeschlagenes Buch, Abdeckblatt und Diagrammgröße am Spieltisch funktionieren. Wer lose, mischbare Karten braucht, braucht einen separaten Kartendruck.

**Arbeitsblättermappe für Schule und Verein.** Lehrkräfte wählen eine Übung, lassen die Gruppe Züge eintragen und besprechen anschließend die Musterlösung. Als KDP-Produkt ist die Mappe ein gebundenes Arbeitsheft mit acht Seiten Anleitung und Register, 84 Übungsseiten und 28 Lösungsseiten. Ein Aufgabenregister mit Seitenverweisen anlegen. Das Innen-PDF im US-Letter-Format auf weißem Papier mit Platz am Bund und Schreibfeldern setzen. Umschlag separat erstellen. Beim Test die Breite von 215,9 auf höchstens 210 mm reduzieren und den nicht bedruckbaren Bereich des Kopierers berücksichtigen. Kopierrechte vor einer Klassenvervielfältigung ausdrücklich klären. Bei Bedarf an losen A4-Blättern alternativ eine lizenzierte PDF-Ausgabe oder eine regionale Druckerei kalkulieren.

**Vor einer Freigabe** bei beiden Titeln Bild- und Textrechte, fachliche Prüfung der Lösungen und Zuordnung der Diagramme dokumentieren. Endformat, Ränder und Umschlag nach finaler Seitenzahl in der KDP-Druckvorschau prüfen. Druckkosten im KDP-Rechner bestätigen und ein physisches Muster abnehmen. Der Vergleich erteilt keine Druckfreigabe.

## Wann lohnt sich Farbe?

Bei identischem Absatz kompensiert Q2 mit 0,10 € Mehrbeitrag die zusätzlichen 120 € erst bei 1.200 Verkäufen. Bei 150 Verkäufen bleiben Q1 nach Fixkosten 192,50 € und Q2 nur 87,50 €. Deshalb erst mit einer Muster-Doppelseite prüfen, ob Farbe die Lösungsquote oder Kaufbereitschaft verbessert.

Bei A2 liegen sowohl Druck- als auch Fixkosten höher. Um allein den Stückbeitrag von A1 zu erreichen, müsste die Preisbasis auf 16,80 € steigen. Die zusätzlichen 120 € Fixkosten wären dann noch offen. Für den Schultest Vorbereitungszeit, Lesbarkeit der Kopie und akzeptierten Endpreis erfassen.

## Herleitung und Quellen

Alle Tarifquellen wurden am 29.12.2026 abgerufen. Die Quellenangaben in [kdp.json](kdp.json) gelten je Feld für alle vier Varianten. Geldbeträge sind dort ganzzahlige Cent, der Satz ist ein Prozentwert.

- [KDP-Taschenbuchtantiemen](https://kdp.amazon.com/de_DE/help/topic/G201834330) für Amazon.de betragen bis 9,98 € 50 % und ab 9,99 € 60 % der Preisbasis vor Abzug der Druckkosten. Erweiterter Vertrieb ist ausgeklammert.
- [KDP-Druckkosten](https://kdp.amazon.com/de_DE/help/topic/G201834340) für normales Format auf weißem Papier ergeben bei Q1 pauschal 2,05 € und bei Q2 0,75 € + 100 × 0,024 €. Im Großformat ergeben sich bei A1 0,75 € + 120 × 0,016 € und bei A2 0,75 € + 120 × 0,035 €.
- [KDP-Druckoptionen](https://kdp.amazon.com/de_DE/help/topic/G201834180) für Format und Papier vor dem Upload erneut abgleichen. Beide Farbvarianten liegen im Bereich von 72 bis 600 Seiten für Standardfarbe.
- Muster, Werbung, Lizenzen und Steuern sind nicht eingerechnet. Zusätzliche einmalige Ausgaben den Fixkosten zuschlagen. Variable Ausgaben senken den Beitrag je Verkauf.

**Rechenweg.** Vergütung auf volle Cent runden und Druckkosten abziehen. Bei positivem Beitrag die Fixkosten durch den Stückbeitrag teilen und auf ganze Verkäufe aufrunden. Bei null oder negativem Beitrag gibt es keine endliche Gewinnschwelle.

## Aktualisieren

Mit Node 24 nach `npm ci` die Werte und Belege in [kdp.json](kdp.json) prüfen. Anschließend `node scripts/kdp.ts` und gezielt `npx vitest run tests/kdp.test.ts` ausführen. Die Tabelle und die beiden Empfehlungen werden gemeinsam ersetzt. Bei Änderungen an den Annahmen auch die Interpretation, Tarifbeispiele und Vergleichswerte im Test überprüfen. [Rechenlogik](../scripts/kdp.ts) · [Prüffälle](../tests/kdp.test.ts)
