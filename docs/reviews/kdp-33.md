# Prüfung zu [#33](https://github.com/s0h0/ChessClueStudio/issues/33)

Ausgangsstand bdd02dc. Geprüft wurden die vier Modellvarianten in [KDP.md](../KDP.md) und die Reproduktion aus JSON. Keine Änderung an Karten, Lernzielen oder Export.

- Produktprüfung und QA bestätigten Stückbeiträge, Aufrundung und Schwellen. Die anfängliche Angabe von 13 Stunden für A1 war inkonsistent. Der Generator berechnet jetzt alle Stunden aus dem Budget und dem angenommenen Stundensatz. Nachprüfung für A1 und A2 bestanden.
- Die Prüfung der Lesbarkeit identifizierte denselben Widerspruch. Die Architekturprüfung empfahl, doppelte Abschnittsmarken abzuweisen. Negativtests sichern diese Prüfung ab.
- Vier unabhängige KI-Prüfungen. Lokal bestanden 148 Tests, darunter sieben KDP-Fälle, und die separate Typprüfung von Skript und Test. Testdaten und Tarifstand stehen im [Konzept](../KDP.md). CI-Nachweis im zugehörigen Pull Request.

Ausstehend bleiben die menschliche Preisentscheidung, die Rechteprüfung und der physische Produktionsnachweis. Die Kalkulation ersetzt keine Absatzvalidierung.
