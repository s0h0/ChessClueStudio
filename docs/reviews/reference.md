# #51 · Referenzprüfung

Zehn Zustände in vier Breiten. Chromium unter Linux liefert die Bildreferenzen und axe-Berichte, alle drei Browser prüfen die Bedienung und den Seitenüberlauf. Die Tests verwenden die öffentlichen Beispieldaten des CI-Builds vor dem Einspielen des Vaults. Der Test für den veröffentlichten Vault bleibt separat.

Mit Node 24, npm ci, npx playwright install --with-deps chromium und npm run build vorbereiten. npm run test:visual und npm run test:a11y führen dieselben Prüfungen aus, damit jeder Zustand in CI nur einmal geöffnet werden muss. Die Browser-Jobs speichern Befunde als reference-Artefakte. Kritische axe-Befunde, Überlauf und mehr als 0,5 % abweichende Pixel blockieren den Build.

Bilder im PR sind Vorschläge. Alte und neue Ansichten sowie Differenzbild prüfen. Nur die betroffenen Zustände mit expliziter Freigabe über npm run test:visual -- --grep 'Zustand' --update-snapshots=changed austauschen. Keine automatische Übernahme aus CI. Die Freigabe vor dem Merge dokumentieren. Eine manuelle Tastatur- und Screenreaderprüfung bleibt sinnvoll.

Vier unabhängige KI-Prüfungen ohne blockierenden Befund. Die Ansicht Online zeigt die Spielauswahl, die Studio-Ansicht im schmalen Fenster die Katalogfilter. Die Raumtests und die Kartenvorschau laufen separat. Auf dem Desktop ist das Menü bereits geöffnet. Beim Erstellen der Entwürfe mit Playwright Chromium bestanden alle 40 Zustände und der Tastaturtest. System-Chromium wich bei der Darstellung ab. Die visuelle Freigabe steht aus.
