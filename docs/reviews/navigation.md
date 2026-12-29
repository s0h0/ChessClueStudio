# #35 · Navigation und Wiedereinstieg

Die [Routentabelle](../navigation.json) hält Menü, Position, bisherigen Einstieg, Zielbezeichnung, Befund und Maßnahme fest. Der Vorbestand in tests/exercises-before.json stammt aus main da0819b. 550 Einzelübungen sind im aufklappbaren Verzeichnis unter Lernen erreichbar. Missionen und Mattaufgaben behalten ihre bisherigen fachlichen Freischaltungen und IDs. #train bleibt als Einstieg zum freien Üben bestehen.

Die lokale Einstellung clue.mission.resume.v1 enthält Missions-ID, Aufgabe, Phase und Durchlauf. Vor dem Fortsetzen werden Freischaltung und nächster Schritt aus dem aktuellen Lernverlauf geprüft. Die freie Übung bleibt im separaten Wiederholungsspeicher. Die Animation zeigt den legalen Eröffnungszug e2–e4 mit DejaVu Sans. Bei reduzierter Bewegung lädt nur das Standbild.

Lokale Prüfung mit npm run test:navigation, npm run test:learning und npm test. Die vier unabhängigen KI-Reviews fanden einen Konflikt der Trainingsaktion mit dem bewerteten Lernpfad. Korrigiert und per Regressionstest und Nachprüfung bestätigt. Die geänderten Bildreferenzen sind Vorschläge zur Freigabe. Die nächste fachliche Erweiterung der Abenteuer verbleibt in #40.

Die technische Referenz umfasst zusätzlich Welcome und resume. Von 662 Einträgen änderte sich nur logic. Aufgaben, Lernzielreihenfolge und Bewertungskriterien bleiben gleich. Die geänderten Zugänge zur freien Übung verwenden den vorhandenen Wiederholungsspeicher. Der Test für einen einzelnen Abschluss prüft den Zähler vor und nach Reload. Die technische Referenz ist ein Vorschlag zur Prüfung im PR, keine pädagogische Freigabe.

## Abgleich mit main 54f9eb0

Die Abenteuer ab Abschnitt 3 bleiben erhalten. Die Startaktion zeigt auch bei früheren Fehlern „Weiterlernen“, wenn ein Abenteuer verfügbar ist. Der Regressionstest in tests/welcome.test.tsx und die unabhängige fachliche Nachprüfung bestätigen die Korrektur. Der Test für reduzierte Bewegung prüft beide Bilder und die statische PNG-Datei.

Die 661 Werte für Inhalte und Umfang sind unverändert. Der neue Logikprüfwert 62f541ad01a41715768e3e0b20276462e4db728c6df0d446d09ecc7aba8419da steht zur Owner-Prüfung aus. Der bisherige Kandidat bleibt unverändert. Der grüne CI-Lauf 52464108471 liegt vor der Integration.
