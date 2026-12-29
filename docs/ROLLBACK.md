# GitHub Pages veröffentlichen und zurücksetzen

## Vor jeder Veröffentlichung

1. Prüfe den letzten erfolgreichen [Pages-Lauf auf main](https://github.com/s0h0/ChessClueStudio/actions/workflows/pages.yml?query=branch%3Amain) und den tatsächlich ausgelieferten Stand. Halte den vollständigen Commit fest. Ein fehlgeschlagener Test nach dem Deployment kann bedeuten, dass bereits eine andere Version online ist.
2. Sichere den letzten funktionierenden Stand als Tag unter `pages/<Kurz-ID>`. Prüfe, dass der Tag bei GitHub auf denselben Commit zeigt. Vorhandene Tags niemals verschieben.
3. Übernimm den geprüften Pull Request nach erfolgreichen Tests mit einem Merge-Commit. Warte auf den Pages-Lauf, prüfe die betroffene Funktion auf der öffentlichen Seite und markiere den bestätigten Stand ebenfalls mit einem Tag. Melde Live-Link und vorherigen Tag.

## Letzte Änderung zurücknehmen

Öffne den zuletzt veröffentlichten Pull Request und wähle **Revert**. Prüfe den neuen Pull Request und übernimm ihn nach bestandenen Tests. GitHub Pages veröffentlicht den neuen Stand über den normalen Ablauf. Bei mehreren zwischenzeitlichen Änderungen prüfe zuerst, welche davon erhalten bleiben sollen.

## Einen bestimmten Stand wiederherstellen

Für eine vollständige Wiederherstellung in einem frischen Klon den gewünschten [Tag](https://github.com/s0h0/ChessClueStudio/tags) einsetzen. Das Beispiel zeigt den Stand vor der Überarbeitung des Raumbeitritts.

```sh
git clone https://github.com/s0h0/ChessClueStudio.git ChessClue-restore
cd ChessClue-restore
target=pages/a1f012c
git switch -c rollback/room-entry origin/main
git restore --source="$target" --staged --worktree -- .
git diff --cached --stat
git diff --cached --exit-code "$target" -- .
```

Der letzte Befehl muss ohne Unterschiede enden. Prüfe auch Änderungen an Workflows und Projektanweisungen. Falls die ältere Version diese Anleitung noch nicht enthält, behalte die aktuelle Veröffentlichungsregel und die Anleitung für künftige Releases bei. Erstelle anschließend einen neuen Commit und Pull Request.

```sh
git commit -m "Restore verified Pages version $target"
git push -u origin HEAD
gh pr create --base main --fill
```

Nach den Prüfungen und dem Merge die [Studio-Seite](https://s0h0.github.io/ChessClueStudio/) und den [Raumbeitritt](https://s0h0.github.io/ChessClueStudio/spiel/#spielen/raum) in zwei getrennten Browserprofilen kontrollieren. Die Historie bleibt erhalten. Der Tag sichert den Quellstand. Externe Dienste, GitHub-Einstellungen, Browserdaten und laufende Partien werden nicht zurückgesetzt.

## Prüfläufe und Wiederverwendung
Für einen Arbeitsbranch einen Pull Request gegen main öffnen oder den Workflow „Studio checks and Pages“ manuell starten. Ein einzelner Branch-Push ohne PR startet keine Pages-Suite. Neue PR-Stände ersetzen noch laufende ältere Prüfungen desselben PRs. Im PR laufen Build, Typen, Unit-Tests, Didaktik und Dateiprüfung. Chromium, Firefox und WebKit prüfen parallel dasselbe Paket einschließlich ihrer PDF-Proben. Die Raumtests laufen parallel mit separaten Testservern. Der zusammenfassende Job `verify` bleibt verpflichtend.

Bei einem Merge mit zwei Eltern prüft main den zugehörigen PR, Herkunft, Eltern, Git-Baum, öffentliche Build-Variablen, Workflow, Laufversuch, erfolgreiche Pflichtjobs und ein eindeutiges, verfügbares Artefakt. Nur PRs aus diesem Repository kommen infrage. Die Aufbewahrung beträgt sieben Tage. Fehlt beim Abgleich ein Nachweis, laufen alle Prüfungen erneut. Die Zusammenfassung von `verify` verweist bei Wiederverwendung auf den ursprünglichen Lauf. Jeder Browser und der Veröffentlichungsjob vergleichen die Dateinamen und SHA-256-Prüfsummen des entpackten Pakets. Nur der aktuelle Stand auf main darf veröffentlichen. Nach dem Deployment wird die öffentliche Startseite mit dem geprüften Inhalt verglichen.

Bei einem abgelaufenen Download nach der Auswahl, abweichenden Bytes oder einer fehlgeschlagenen Veröffentlichung zuerst die Ursache prüfen. Für einen vollständigen Neuaufbau unter Actions → Studio checks and Pages → Run workflow den Branch main wählen. Dieser Weg nutzt keine früheren Build-Artefakte. Ein manueller Lauf auf einem anderen Branch testet nur.

npm speichert den Download-Cache für die Lockdatei. Jede Umgebung installiert weiterhin mit npm ci. Browser-Binärdateien sind nach System, Architektur, Browser und Lockdatei getrennt. „Prime shared browser caches“ füllt bei geänderten Eingaben die branchübergreifend verfügbaren Caches auf main. Der Workflow ist auch manuell startbar. Ein fehlender Cache darf nur die Laufzeit beeinflussen.
