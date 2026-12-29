# #38 · Abnahme von Diagrammen und Hinweisen

Ausgangspunkt ist der Stand 50947fa. [Zeichenschlüssel und Prüfbeispiele](../COLOR_AND_HINT_CONCEPT.md) · [erster Migrationsnachweis](semantic-annotations.md)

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
| Freigegebener Prototyp, lokal | 209 | 808 | 0 | 0 |

Beim lokalen Vault werden die authentifizierten Originalkarten mit dem geladenen Projekt verglichen. Ein zweiter Vergleich prüft das erneute Einlesen nach der JSON-Ausgabe. IDs, Stellungen, Orientierung, Reihenfolge, Anfangs- und Endfelder, Form, Rolle, Stufe und fünf Transparenzangaben blieben erhalten. Die Konsole enthält für Vault-Prüfungen nur Summen und Fehlerkategorien. Die Quelldatei bleibt unverändert.

Die deutsche Fassung benötigt einen Tipp und eine Optionsbeschriftung. Die Karten sind im Studio unter den redaktionellen Warnungen der jeweiligen Druckauswahl auffindbar. Die fachliche Freigabe und ein physischer Probedruck bleiben gesonderte Schritte.

## 2 · Stufen, Text und Bedienung

Die Brettansichten verwenden die gemeinsame Palette. Der Zeichenschlüssel zeigt Farbmuster neben lesbaren Bezeichnungen. Für eigene sehr helle Farben ist der Kontrast am Brett separat zu prüfen. Die Übung zeigt eingebettete und gespeicherte Tipps nur einmal. Die Stufen 0 bis 3 enthalten keine Lösungsrollen. Auch vorgelesene Beschreibungen berücksichtigen nur sichtbare Markierungen.

Der Browserfall wählt absichtlich Black und prüft die korrekte Antwort White samt Hervorhebung in der Erklärung. Ein weiteres Beispiel trennt white king von white kingside. Frage, Hinweis und Ergebnis werden auf Steuerzeichen und injiziertes HTML geprüft. Bei Ja/Nein-Fragen werden keine Begriffe aus der Aussage als wahr abgeleitet.

## 3 · Studio und Druck

`npm run test:annotations` verbindet Katalogscan, Komponententests und Browserbeispiele. Der Chromium-Fall führt dieselben Referenzstellungen über die reguläre Vorschau, die Exportprüfung und den PDF-Download. Poppler rastert vier Druckseiten. d5 muss auf beiden Seiten markiert sein. Der Pfeil e2–e4 und der zurückgehaltene Tipp erscheinen jeweils nur auf der Rückseite. Die separate Diagrammprüfung kontrolliert zusätzlich Pfeilspitzen, gegenläufige Pfeile und Graustufenkontrast. `npm run test:print` ergänzt Einzelkarten und Duplexbögen.

## 4 · Unabhängige Prüfung und Freigabe

- Fachlichkeit: Die Prüfung erfasst auch fehlende Antworten und unübersetzte falsche Optionen. Hinweisringe übernehmen Farbe und Strichmuster aus dem Register. Nachprüfung bestanden.
- Architektur: Der unveränderte Standardzugang zum Vault wird durch einen lokalen Prüfeinstieg ergänzt. Keine blockierenden Befunde.
- Bedienung: Die Farbe der Legende ist vom Text getrennt. Der Text bleibt bei hellen benutzerdefinierten Paletten lesbar. Nachprüfung bestanden.
- Qualität und Sicherheit: Kartennummern aus dem lokalen Vault wurden aus der Konsolenausgabe entfernt. Der Regressionstest und die unabhängige Nachprüfung bestätigen die Korrektur.

Der Produktionsbuild und die gezielten Prüfungen bestanden. Von 662 technischen Vergleichswerten änderte sich nur die Logik. Der Kandidat `48700590c9dbccba389b8f18eeb2b1b406140594ebc4d09ee9b829924677251a` steht zur Prüfung aus. Die Referenzen wurden nicht automatisch aktualisiert.
