# #38 · Abnahme von Diagrammen und Hinweisen

Ausgangspunkt ist der Stand 50947fa. Die Änderungen aus #72 und #70 wurden bis 74bb551 integriert. [Zeichenschlüssel und Prüfbeispiele](../COLOR_AND_HINT_CONCEPT.md) · [erster Migrationsnachweis](semantic-annotations.md)

## 1 · Inventar und Migration

Mit Node 24 prüft `node scripts/check-annotations.ts` sechs getrennte Bestände. Die Gruppen können sich überlappen. Die Zahl der Markierungen wird deshalb pro Gruppe ausgewiesen.

| Bestand | Karten | Markierungen | Verloren | Unbekannte Stile |
| --- | ---: | ---: | ---: | ---: |
| Academy | 86 | 134 | 0 | 0 |
| Diagramme | 10 | 38 | 0 | 0 |
| Matt | 40 | 80 | 0 | 0 |
| Quiz | 13 | 29 | 0 | 0 |
| Studio-Beispiele | 11 | 3 | 0 | 0 |
| Übungspool | 550 | 20 | 0 | 0 |
| Erster Prototyp fd66f48544ab, lokal | 209 | 808 | 0 | 0 |
| Korrigierter Prototyp 9f1df103a624, lokal | 209 | 807 | 0 | 0 |

Beim lokalen Vault werden die authentifizierten Originalkarten mit dem geladenen Projekt verglichen. Ein zweiter Vergleich prüft das erneute Einlesen nach der JSON-Ausgabe. IDs, Stellungen, Orientierung, Reihenfolge, Anfangs- und Endfelder, Form, Rolle, Stufe und fünf Transparenzangaben blieben erhalten. Die Konsole enthält für Vault-Prüfungen nur Summen und Fehlerkategorien. Die Quelldatei bleibt unverändert.

Die ältere deutsche Fassung benötigt einen Tipp und eine Optionsbeschriftung. Die Korrektur aus #72 enthält bereits 807 Markierungen vor dem Laden. Alle 807 bleiben erhalten, beide Textwarnungen entfallen. Die automatische Öffnung, die Auswahl aller 209 Kartennummern und der Wechsel von 209 zurück zu 1 wurden mit der neuen Ausgabe geprüft. Die fachliche Freigabe und ein physischer Probedruck bleiben gesonderte Schritte.

## 2 · Stufen, Text und Bedienung

Die Brettansichten verwenden die gemeinsame Palette. Der Zeichenschlüssel zeigt Farbmuster neben lesbaren Bezeichnungen. Für eigene sehr helle Farben ist der Kontrast am Brett separat zu prüfen. Die Übung zeigt eingebettete und gespeicherte Tipps nur einmal. Die Stufen 0 bis 3 enthalten keine Lösungsrollen. Auch vorgelesene Beschreibungen berücksichtigen nur sichtbare Markierungen.

Der Browserfall wählt absichtlich Black und prüft die korrekte Antwort White samt Hervorhebung in der Erklärung. Ein weiteres Beispiel trennt white king von white kingside. Frage, Hinweis und Ergebnis werden auf Steuerzeichen und injiziertes HTML geprüft. Bei Ja/Nein-Fragen werden keine Begriffe aus der Aussage als wahr abgeleitet.

## 3 · Studio und Druck

`npm run test:annotations` verbindet Katalogscan, Komponententests und Browserbeispiele. Der Chromium-Fall führt dieselben Referenzstellungen über die reguläre Vorschau, die Exportprüfung und den PDF-Download. Poppler rastert vier Druckseiten. d5 muss auf beiden Seiten markiert sein. Der Pfeil e2–e4 und der zurückgehaltene Tipp erscheinen jeweils nur auf der Rückseite. Die separate Diagrammprüfung kontrolliert zusätzlich Pfeilspitzen, gegenläufige Pfeile und Graustufenkontrast. `npm run test:print` ergänzt Einzelkarten und Duplexbögen.

Beim Vergleich mit der Ausgangsversion wurde die Beschreibung der falschen Auswahl korrigiert. Nur der Ausgangskreis trägt den Namen „Kreis“. Alle vier Ergebnisansichten bestehen nach dem Fix. Von den ursprünglichen 21 Bildabweichungen waren 19 pixelgenau auch auf 50947fa reproduzierbar.

## 4 · Unabhängige Prüfung und Freigabe

- Fachlichkeit: Die Prüfung erfasst auch fehlende Antworten und unübersetzte falsche Optionen. Hinweisringe übernehmen Farbe und Strichmuster aus dem Register. Nachprüfung bestanden.
- Architektur: Der unveränderte Standardzugang zum Vault wird durch einen lokalen Prüfeinstieg ergänzt. Keine blockierenden Befunde.
- Bedienung: Die Farbe der Legende ist vom Text getrennt. Der Text bleibt bei hellen benutzerdefinierten Paletten lesbar. Nachprüfung bestanden.
- Qualität und Sicherheit: Kartennummern aus dem lokalen Vault wurden aus der Konsolenausgabe entfernt. Der Regressionstest und die unabhängige Nachprüfung bestätigen die Korrektur.

Der Produktionsbuild und die gezielten Prüfungen bestanden. Von 662 technischen Vergleichswerten änderte sich nur die Logik. Der Kandidat `fdb361f480d6f3fabe32058b6a9fb7e7b00958f3eb5bcf2dc995701a1b2c18a1` steht zur Prüfung aus. Die Referenzen wurden nicht automatisch aktualisiert.

## 5 · Testergebnisse nach Integration

| Prüfung | Ergebnis |
| --- | --- |
| Produktionsbuild und Unit-Tests | Erfolgreich, 168 Tests in 29 Dateien |
| Chromium und Firefox | Vollständiger Lauf ab 50947fa, danach gezielte Wiederholungen für Ergebnisansichten, neuen Vault, Shop und Druck |
| WebKit | Nach Bereitstellung der fehlenden Systembibliotheken 112 von 112 Tests bestanden |
| Teamspiel | Zwei Browser im selben Raum. Die Legende verwendet einen Gedankenstrich, damit der Eintrag für das Lösungssymbol nicht als Antworttext zählt. Die bestehende Sperrprüfung bis zur zweiten Abgabe besteht unverändert. |
| PDF | Einzelkarten und Duplexbögen aus Chromium, Firefox und WebKit validiert. Der zusätzliche Chromium-Rastertest prüft vier Seiten des Studio-Exports. |
| Offene Referenzen | 19 bestehende Bildabweichungen. Start, Rückkehr, Menü und Lernen bei 320, 390, 768 und 1280 px, Aufgabe bei 320 und 390 px sowie Tipp bei 390 px. Die vier Shopbreiten bestehen auch nach #70. |
| Didaktik | Der Vergleich meldet ausschließlich baseline/logic. Die Änderungsprüfung berücksichtigt nun auch das Diagrammlabor und seine Deckdefinitionen. |

Für den Merge fehlen die Prüfung des technischen Kandidaten und die separate Entscheidung zu den bisherigen Bildreferenzen. Die Freigabe für die frühere Veröffentlichung gilt für deren damaligen Stand.
