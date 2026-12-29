# Gemeinsame Lernübersicht

[Desktop](learning-home-desktop.png) · [Mobil](learning-home-mobile.png) · Beispiel mit gespeicherter zweiter Aufgabe

Auf Basis von b2cf361 öffnen die Suite und Lernen die Academy. Eine Karte startet die erste Aufgabe oder bietet den gespeicherten Schritt an. Die beiden anderen Karten öffnen den KI-Coach und die Themenwahl für das freie Quiz. Der Fortschritt bleibt lokal.

## Abnahme

- Auf einem neuen Profil erscheint eine aktive Station neben acht gesperrten Stationen. Die Karte nennt Aufgabe 1 von 11.
- Nach dem ersten Beispiel öffnet die Fortsetzen-Karte auf beiden Wegen Aufgabe 2. Die Schaltfläche für das freie Quiz löscht eine vorherige Einzelauswahl.
- Für Abenteuer 3 bis 9 folgt die aktive Station den gespeicherten Prüfungen. Nach Abschluss ist der Pfad wiederholbar.
- Die Referenzprüfung vergleicht Start, Rückkehr, Menü und Lernen bei 320, 390, 768 und 1280 Pixeln.

## Prüfung

Acht gezielte Chromium-Fälle bestanden nach Integration der Navigation aus #35. Sie decken unter anderem den Routenwechsel, Fortsetzen, die Einzelaufgabe, die pausierbare Zugdemo, den mobilen Einstieg und die Wiederholung nach einem Fehler ab. Auch der Welcome-Komponententest und die Typprüfung bestanden. Die vollständigen Browserläufe bleiben der CI überlassen.

Vier unabhängige KI-Prüfungen für Didaktik, Architektur, Bedienbarkeit und Sicherheit fanden nach der Integration keine blockierenden Probleme. Der anfängliche Konflikt mit der neuen Navigation ist behoben. Der Direktlink und die Startkarte verwenden dieselbe Fortsetzungslogik. Erledigte Abenteuer und aktuelle Position sind getrennt beschriftet. Die ausführliche Missionsliste bleibt unterhalb des Trainings für die Einzelauswahl verfügbar.

Der technische Vergleich änderte nur den Logik-Fingerabdruck für Welcome, Academy und die Routenwahl. Lerninhalte, Bewertung und Freischaltregeln blieben unverändert. Die visuelle Freigabe nach [#51](reference.md) und die Veröffentlichung sind separat zu prüfen.

Der Vergleich mit den bisherigen Ansichten zeigte bei allen 16 betroffenen Kombinationen erwartete Bildabweichungen. Die Prüfung mit axe meldete außerdem einen Unterschied zwischen der sichtbaren und der vorgelesenen Beschriftung der aktiven Station. Sie nutzt jetzt ihren sichtbaren Text als Namen. Die gezielte Wiederholungsprüfung einschließlich dieser axe-Regel bestand.
