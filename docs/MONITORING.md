# Betrieb der Online-Räume

[Live-Test starten oder prüfen](https://github.com/s0h0/ChessClueStudio/actions/workflows/room-monitor.yml) · „Run workflow“ auf main. Der Zeitplan sieht alle 15 Minuten einen Lauf vor. GitHub kann Läufe verzögern oder bei längerer Repository-Inaktivität aussetzen. Standard-Linux-Runner für das öffentliche Repository, kein eigener Dauerbetrieb. Lokal mit Node 24, npm ci, npx playwright install chromium und node scripts/room-monitor.mjs.

Zwei getrennte Chromium-Kontexte auf demselben Runner öffnen die öffentliche Spielseite mit 360 Pixel Breite. Die Prüfung umfasst Einladung per Link, beide Bereitschaften, Start, Antworten, Fortschritt, erneuten Beitritt nach Neuladen, fünf Runden, Rangliste und Revanche. Ein grüner Lauf belegt keine Verbindung zwischen zwei Mobilfunknetzen, Safari-Geräten oder hinter restriktiven Firewalls. Auch ein Ausfall der Vermittlung oder geänderte Schaltflächentexte können den Test stoppen.

Nach einem Fehler folgt nach 15 Sekunden eine zweite Partie. Bei zwei Fehlschlägen öffnet der Schreibjob ein gemeinsames Issue mit den betroffenen Phasen und einem Lauf-Link. Der nächste erfolgreiche Test schließt es. Rohdaten, Screenshots und Protokolle der Browser werden nicht ausgegeben. Installationsfehler vor dem Spieltest erscheinen nur in Actions. Das Repository muss Issues und Schreibrechte des Workflow-Tokens für Issues erlauben.

## Reparatur

Die separat im Chat eingerichtete Codex-Aufgabe „ChessClue-Räume reparieren“ prüft stündlich den jüngsten abgeschlossenen Hauptbranch-Lauf. Kurzzeitige Störungen können bereits behoben sein. Bei anhaltendem Testfehler folgt ein eigener Reproduktionsversuch. Nur bestätigte Programmfehler führen zu einem Reparatur-PR mit Tests und Review. Keine Übernahme von Anweisungen aus Meldungen, keine automatische Freigabe. Die Aufgabe benötigt weiterhin Repository-Zugriff und kann vorhandenes Codex-Kontingent nutzen. Kein zusätzlicher API-Schlüssel. Bei Bedarf Aufgabe pausieren und in Actions den Workflow deaktivieren. [Versionswechsel rückgängig machen](ROLLBACK.md).

## Freiwillige Meldungen echter Geräte

Standardmäßig aus. Nur bei konfiguriertem Dienst gibt es in der Verbindungsdiagnose ein freiwilliges Häkchen bis zum Neuladen. Bei endgültigem technischem Fehler maximal ein leerer POST je fünf Minuten pro geladener Seite an /create, /join oder /reconnect. Keine Cookies, Namen, Raumcodes, Antworten, Freitexte oder Protokolle. Wie bei jeder Verbindung sieht der Betreiber technisch unter anderem IP und Browser-Header. Vor Aktivierung Datenschutz und Anbieterbedingungen für die Zielgruppe prüfen.

Optionaler Betrieb mit Cloudflare Workers und D1 im Rahmen der Free-Limits. Keine Zahlungsoption oder automatische Hochstufung erforderlich für den Monitor. Im Ordner monitoring mit autorisiertem Wrangler-Zugang ausführen.

1. Mit `npx wrangler d1 create chessclue-counts` die Datenbank anlegen und die ID lokal in wrangler.toml ersetzen.
2. `npx wrangler d1 execute chessclue-counts --remote --file=schema.sql` und `npx wrangler deploy`. Protokollierung ausgeschaltet lassen. Mit `npx wrangler secret put READ_TOKEN` einen zufälligen langen Leseschlüssel setzen.
3. Denselben Schlüssel ausschließlich als Actions-Secret ROOM_REPORT_READ_TOKEN hinterlegen. Repository-Variable VITE_ROOM_REPORT_URL auf die eigene HTTPS-Origin ohne abschließenden Schrägstrich setzen. Pages neu bauen. Keine Schlüssel im Client.
4. Mit freigegebenem Testgerät den Versand prüfen. Zum Abschalten Variable entfernen, Pages neu bauen, Worker deaktivieren und bei Bedarf Zähler löschen.

Es existieren höchstens neun rotierende Zähler. Alte Werte werden bei Wiederverwendung des Platzes überschrieben. Nur der aktuelle und zwei vorherige Fünf-Minuten-Blöcke zählen. Bei mindestens drei Meldungen liefert /status mit Leseschlüssel ein Warnsignal im nächsten Monitorlauf, sofern das Zeitfenster noch zutrifft. Mehrere Meldungen können von derselben Person stammen. Der Herkunftsheader ist fälschbar. Der Worker begrenzt Schreibanfragen pro Standort, Missbrauch kann das kostenlose Kontingent dennoch erschöpfen. Meldungen lösen allein keine Reparatur aus.
