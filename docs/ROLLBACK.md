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

Bei Pull Requests gegen main laufen die Schnellprüfungen. Reine Markdown- und Lizenz-PRs sind ausgenommen. Neuere PR-Stände ersetzen ältere Läufe. Jeder Push auf main löst den Veröffentlichungsworkflow aus, damit auch nach einem unmittelbar folgenden Dokumentationscommit der aktuelle Stand online geht. Für gewöhnliche Änderungen ist keine manuelle Freigabe erforderlich. Der Workflow führt keine Pull Requests zusammen.

Prüft lokal nur den betroffenen Bereich und teilt das Ergebnis im Pull Request. Bei Änderungen am Konzept-PDF, am gemeinsamen Druckbogen oder am PDF-Renderer prüft Pages die beiden vorhandenen PDFs mit `node scripts/check-static-proofs.mjs` vor der Installation der Abhängigkeiten. Bei Änderungen am Renderer folgen nach Chromium ausschließlich die neu erzeugten Druckproben. Der Nachtlauf prüft weiterhin beide Gruppen.

Die Schnellprüfungen umfassen Typprüfung, Build, technische Didaktikprüfung, Tests zur Paketierung und zum Vault sowie neue oder geänderte Testdateien. `scripts/quick-checks.mjs` ergänzt je nach Dateipfad gezielte Tests, darunter Chromium, PDF-Proben und einen Raumtest. Die umfangreichen Bildvergleiche bleiben im Nachtlauf. Der Server erhält bei Änderungen eine eigene Typprüfung.

Für einen Merge mit zwei Eltern darf main das geprüfte Paket aus dem erfolgreichen PR-Lauf desselben Repositories übernehmen. Eltern, Baum, öffentliche Build-Variablen, PR, Job, Laufversuch und Artefakt müssen zusammenpassen. Fehlt dieser Nachweis, laufen die Schnellprüfungen erneut. Die Pakete werden sieben Tage aufbewahrt. Der Job `verify` kontrolliert vor der Veröffentlichung die Dateiprüfsummen und gleicht den öffentlichen Kartenmaster ab. Nur der aktuelle Stand auf main darf veröffentlichen. Nach dem Deployment werden Startseite, Journey und öffentlicher Kartenmaster geprüft. Prüft den geänderten Ablauf einmal am konkreten Beispiel. Bereits lokal geprüfte Karten müssen bei identischen Daten und identischer Darstellung nicht nochmals einzeln durchlaufen werden.

Ein manueller Lauf von „Studio checks and Pages“ auf main baut das Paket neu auf und veröffentlicht es. Auf anderen Branches prüft er nur. Der separate Workflow [Nightly regression](https://github.com/s0h0/ChessClueStudio/actions/workflows/nightly.yml) lässt sich jederzeit ohne Veröffentlichung starten.

## Nächtliche Regression

GitHub plant den vollständigen Lauf täglich um 03:00 Uhr in Europe/Berlin ein. Der Start kann sich verzögern. Er umfasst Unit-Tests, Didaktik, Chromium, Firefox, WebKit, Screenshots, PDF-Prüfungen und Mehrspielerszenarien. Ein fehlgeschlagener geplanter Lauf öffnet oder aktualisiert ein einziges Issue. Der nächste erfolgreiche geplante Lauf schließt es. Manuelle Läufe ändern keine Issues.

Ein Nachtfehler kann bereits veröffentlichte Änderungen betreffen. Prüfe den verlinkten Lauf und die Unterschiede zum letzten grünen Stand. Bei einer schwerwiegenden Regression den betroffenen PR wie oben beschrieben zurücknehmen. Eine automatische Rücknahme findet nicht statt.
