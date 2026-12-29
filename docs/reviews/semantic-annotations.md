# #38 · Prüfung des Zeichenschlüssels

[Leitfaden](../COLOR_AND_HINT_CONCEPT.md) · [Katalogscan](../../scripts/check-annotations.ts) · [Browser- und PDF-Test](../../e2e/annotations.spec.ts)

Der öffentliche Scan trennt Academy, Diagrammbeispiele, Matt, Übungspool, Quiz und Studio-Beispiele. Jede Gruppe prüft ihre eigene Geometrie, da sich Inhalte zwischen den Ausgaben überschneiden. Der lokale Vergleich des bereits freigegebenen 209er-Prototyps mit dem Stand vor #38 ergab unveränderte IDs, FEN, Orientierung, Rollen, Stufen und Felder aller 808 Markierungen sowie fünf Transparenzangaben. Null unbekannte Stile. Dies ist ein technischer Abgleich. Eine fachliche Einzelabnahme der historischen Antworten steht aus.

Bei 76 Karten wurde die Textdarstellung beim Einlesen normalisiert. Hinweise wandern aus den Fragen in den Hinweisbereich. Das Original bleibt in den Legacy-Feldern. Bei einer Karte fehlt eine deutsche Hinweisübersetzung. Die bestehende Vollständigkeitsprüfung meldet dies. Keine Übersetzung erfinden und diese Karte vor einem Produktionsdruck prüfen. Der veröffentlichte Vault wurde nicht ersetzt.

Lokale Nachweise mit npm test, npm run test:annotations und npm run test:print. Die synthetische Browserprobe vergleicht beide Orientierungen, Wortgrenzen, Tippanzeige und fehlende Lösungshinweise. Poppler prüft die tatsächlichen PDF-Pixel für e2–e4 und d5 sowie Graustufenkontrast. Geometrie und Strichstärken sind vor einer Auflage am physischen Muster zu kontrollieren.

Alle vier KI-Reviews durchgeführt. Unbekannte Rahmenfarben und unsichere Transparenzwerte werden jetzt beanstandet. Die ursprüngliche Figurendarstellung wird nur auf dem ersten Brett mit unveränderter Figurenstellung übernommen. Deutsche Steuerzeichen in Fragen und Hinweisen werden lokalisiert. Nachprüfung und Regressionstests bestanden.

Der technische Kandidat umfasst zusätzlich die Brettprojektion, das Rollenregister und die Legacy-Konvertierung. Nur der Logikwert der 662 Referenzeinträge hat sich geändert. Keine Änderung der geprüften öffentlichen Lernziel-IDs, Kriterien, Missionsreihenfolge oder Inhaltsfingerabdrücke. Menschliche Prüfung und Freigabe bleiben getrennt.
