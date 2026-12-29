# Suite #23 · Entwicklungsstand

Basis da0819b, Lernfunktionen 41e7ed3, integrierter Stand 5a0304e. Die neuen Aufträge #47–55 und #57–63 ergänzen #35–46. #43 ersetzt das frühere Sortiment mit 36 Demos. Der Verkauf bleibt deaktiviert.

## Lernen und Spiel

Die fünf M01-Missionen und ihre bisherigen Nachweise bleiben erhalten. Danach folgen sieben Abenteuer aus dem geprüften öffentlichen Übungspool. Jedes Lernziel hat Beispiel, Anleitung, Anwendung und eine unabhängige Prüfung. Die fünf Fragen müssen ohne Hilfe richtig beantwortet werden. Nach einem Fehler wechselt die Serie. Das ist strenger als die M01-Quote. M03 wird zweimal verwendet. Ergänzende Wissenskarten behandeln Rochade, en passant und Umwandlung. Der Sollplan umfasst 15 ausgewählte Ziele einschließlich Wissen. Er deckt keine darüber hinausgehenden Lehrpläne ab.

Angriffserkennung liegt vor Königsabwehr. Die Wahl der Übungen, Schwierigkeitsübergänge, Hinweise, Erklärungen und der Transfer auf unbekannte Stellungen brauchen eine Trainerprüfung und Versuche mit Lernenden. Keine Änderung der alten Kartenfingerabdrücke. Der technische Vergleich änderte nur den Logikwert. Die neue Revision umfasst die beiden Abenteuerdateien. Private Bestände wurden nicht bearbeitet.

## Unabhängige Prüfung

Vier getrennte KI-Prüfungen des Arbeitsstands und Nachprüfungen der Korrekturen fanden statt. Die folgenden hohen Befunde wurden korrigiert und unabhängig nachgeprüft.

| ID | Befund | Korrektur und Nachweis |
|---|---|---|
| R1-01 | Reload nach falscher Antwort umging den Neustart | Vor Auflösung speichern, alternative Serie, Chromium-Fall „incorrect checkpoint“ |
| R1-02 | Ohne Speicher ging der Verlauf beim Kartenwechsel verloren | Sitzungsersatz, Test in adventures.test.ts |
| R2-01 | Abweichende Offline-Verläufe konnten Erfolge überschreiben | Profil sperren, Konflikte vor Speicherung mit 409 abweisen, lokalen Verlauf behalten und Export ermöglichen |
| R2-02 | Bestellnummer erlaubte alleinigen Zugriff | Separater Gastschlüssel mit serverseitigem Digest, fremde Anfrage liefert 404 |
| R3-01 | Bilder unter /spiel/ fehlten, lange Antworten liefen über | Pfad korrigiert, Umbruch und benannte Fortschrittsanzeigen, beide Shop-Einstiege geprüft |
| R3-02 | Gedruckte Spielregeln im Onlinebereich | Tischrunde und PDF im Shop, interaktive Webaufgaben bei den Regeln |
| R4-01 | Testkauf konnte echte Empfänger erreichen | Bestellung nur an Testpostfach. Deaktivierte Anfragen bleiben unverändert in der Warteschlange. Test für beide Richtungen |
| R4-02 | Gruppen sahen zu viele Daten | Explizite Gruppenfreigabe, Mitgliedschaft und Zuweisung erforderlich |
| R4-03 | Freigabe war nicht an die Revision gebunden | Revisionsprüfung im optionalen Prüfbericht. Auf Wunsch des Betreibers vom Pages-Deployment getrennt. |

## Nachweise und Grenzen

- Entwicklungsstand vor dem letzten Mail-Filter bestand 153 Vitest-Fälle, den Frontend-Build und die Server-Typprüfung. Der zuletzt geänderte Integrationsfall bestand anschließend separat mit eingebettetem PostgreSQL, lokalem HTTP, simuliertem Stripe-Checkout und signierten Testereignissen.
- Der gezielte Chromium-Lauf durchlief alle sieben Abenteuer, beide Shop-Routen, PDF-Download und vier Bildschirmbreiten. Der separate Reload-Test bestand. Der spätere Gesamtlauf wurde auf Wunsch gestoppt. Eine überholte Erwartung für grüne Markierung in der Frage wurde auf neutrale Frage und markierte Lösung geändert. Dieser Browserfall ist noch einmal zu prüfen.
- Der didaktische Entwicklungscheck besteht. Die technische Freigabe ersetzt keine pädagogische Abnahme. Trainerfreigabe, fünf moderierte Tests, Screenreader, freigegebene visuelle Referenzen, Druck-/Graustufenvergleich und reale Mobilfunkunterbrechungen bleiben offen. Die SVG-Motive sind Entwürfe. Zusätzliche Produktfotografie, Papierprobe und Rechteabnahme stehen aus.
- Vollständige Browsermatrix, erneuter Raumtest und CI gehören zur Freigabe. Lokal bevorzugt gezielte neue oder geänderte Tests gemäß AGENTS.md. Zur Bildprüfung nach Abnahme der Referenzen VERIFY_VISUALS=1 setzen.

## Betrieb und Rücknahme

Die statische Suite läuft ohne API. Lernstände bleiben lokal. Keine Zugangsdaten ins Frontend eintragen. Der Dienst benötigt Node 24, eine separate verwaltete EU-PostgreSQL-Datenbank und einen EU-Host mit TLS-Proxy vor 127.0.0.1:8788. Nur den lokalen Proxy zulassen und Forwarded-Header am Proxy überschreiben. Rate-Limits zusätzlich am Eingang setzen. Vor Migration Backup und Wiederherstellung testen.

1. DATABASE_URL serverseitig setzen und auf der Testdatenbank `npm run commerce -- migrate` ausführen. PUBLIC_SITE ist die vollständige Basis-URL der Suite inklusive abschließendem Schrägstrich. SUPPORT_EMAIL, MAIL_FROM und MAIL_TOKEN sind nur serverseitig. Start über `npm run commerce`.
2. VITE_COMMERCE_API ist die HTTPS-Basis ohne abschließenden Schrägstrich. Der Katalog muss exakt zur lokalen Version passen. Erst TEST_MAIL_SINK und ENABLE_INQUIRY_MAIL=true aktivieren den Anfrageweg. Erfolg bedeutet dauerhafte Annahme. Der Brevo-Adapter muss vor Betrieb vertraglich und technisch geprüft werden. Unzugestellte Aufträge nach sechs Versuchen prüfen. SPF, DKIM, DMARC, Rückläufer und Domainrechte sind offen.
3. Separater Testbuild mit VITE_TEST_CHECKOUT=true, STRIPE_KEY mit Testpräfix und STRIPE_WEBHOOK_SECRET. Ereignisse für abgeschlossene, verzögerte, fehlgeschlagene und abgelaufene Checkout-Sitzungen sowie vollständige Rückzahlungen an /api/v1/webhooks/stripe senden. Nur deutsche Testadressen. `npm run commerce -- ship UUID` markiert den manuellen Versand. `npm run commerce -- refund UUID` beantragt die Testerstattung. Keine Live-Schlüssel. Anbieter-Testlauf, Steuern, reale Versandtarife, Bestand, Rechtstexte und Retouren offen.
4. VITE_OIDC_AUTHORITY und VITE_OIDC_CLIENT für einen dedizierten verwalteten EU-Mandanten mit Code-Flow und PKCE konfigurieren. Rücksprung zum Unterverzeichnis account/. AUTH_USERINFO ist die zugehörige HTTPS-URL mit stabiler UUID als sub. Gastzugang bleibt erhalten. Der Abgleich betrifft Abenteuer 3–9, M01 bleibt lokal. Vor einem Pilotbetrieb Identitätsprüfung, Kontowiederherstellung, MFA für privilegierte Rollen, Datenschutz für Minderjährige und Löschung beim Identitätsanbieter prüfen. Keine automatischen Adminrechte.
5. Die Betriebsverantwortlichen vergeben Gruppenrollen in memberships und Lernziele in assignments. Die Oberfläche zeigt den Fortschritt für zugewiesene Abenteuer. Nur geprüfte Erwachsene mit Rolle adult und Supportmitarbeiter mit Rolle support dürfen bei SUPPORT_OPEN=true den direkten Chat verwenden. Ansonsten bleibt die Produktanfrage. Nachrichten werden nach 30 Tagen bereinigt. Betrieb, Löschfristen anderer Daten, Verträge, Datenstandort und Wiederherstellung müssen vor dem Pilot bestätigt werden.
6. Die Trainerfreigabe wird unabhängig vom Pages-Deployment dokumentiert. Das optionale Feld TRAINER_REVIEW im lokalen Audit enthält decision, reviewer und revision. Fehlende oder veraltete Angaben verhindern keine Veröffentlichung. Die automatischen Prüfungen auf Inhaltsfehler und ungeprüfte Änderungen bleiben verpflichtend.
7. Rücknahme über die letzte geprüfte Pages-Version gemäß ROLLBACK.md. Zuerst Dienstfunktionen deaktivieren und Warteschlange sichern. Keine Bestell- oder Lernnachweise löschen. Für den neuen Dienst existiert noch keine produktive Datenmigration.
