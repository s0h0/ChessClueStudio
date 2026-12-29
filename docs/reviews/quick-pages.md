# Schnellprüfungen und Nachtlauf

Die bisherige Ausnahme für einen einzelnen Merge entfällt. Gewöhnliche Veröffentlichungen verwenden einen geprüften Build und kontrollieren weiterhin den Vault, das Pages-Paket und den live ausgelieferten Stand. Umfangreiche Regressionstests laufen separat. Der Online-Monitor läuft stündlich.

Vier unabhängige KI-Prüfungen identifizierten eine Lücke bei einem unmittelbar folgenden Dokumentationscommit. Deshalb läuft der Workflow auf jedem Push auf main. Nur Pull Requests dürfen bei reinen Markdown- und Lizenzänderungen aussetzen. Die erneute Architektur- und Sicherheitsprüfung bestätigte die Behebung.

Lokale Nachweise umfassen die Auswahl nach Dateipfad, die Übereinstimmung von PR und Artefakt, den Schutz vor geänderten Dateien und die simulierte Issue-Erstellung, Aktualisierung und Schließung. Der tatsächliche Zeitplan und die Schreibrechte für GitHub-Issues müssen im Betrieb beobachtet werden. Die Schnellprüfungen garantieren keine browserübergreifende Fehlerfreiheit.
