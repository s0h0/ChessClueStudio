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
