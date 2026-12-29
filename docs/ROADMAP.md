# Roadmap and backlog

## Suite · [Issue #23](MASTERPLAN_23.md)

| Etappe | Ziel | Personentage | Nachweis |
|---|---|---:|---|
| M1 | Onlinekarten und Spielfluss | 5–8 | Referenzrunde auf kleinem Handy |
| M2 | Diagramme und Markierungen | 4–6 | Druckvergleich in beiden Orientierungen |
| M3 | Dashboard und Lernwelt | 10–15 | Mission nach Pause fortgesetzt |
| M4 | Katalog und Produktseiten | 6–10 | Drei belegte Musterseiten |
| M5 | Konten und Backend | 12–20 | Zwei getrennte Organisationen und Restore |
| M6 | Bestellung und Zahlung | 10–15 | Sandbox-Kauf bis Erstattung, danach gesperrt bis M8 |
| M7 | Mail und Kundenservice | 4–7 | Testpostfach und Supportübergabe |
| M8 | Integration und Freigabe | 5–10 | Freigabeprotokoll vor PAY-12 |

**56–91 Personentage** ohne externe Wartezeiten, Fertigung oder Rechtsberatung. Kein Liefertermin. M1–M4 und die Konzeption von M5 können parallel anlaufen. M6 und M7 greifen ineinander. M8 prüft die Integration vor dem letzten Schritt von M6. Die [Aufgabenliste](../TODO.md) führt die verbindlichen Abhängigkeiten.

## Ursprüngliche Studio-Planung

## Phase 1: Card Studio
- [ ] Audit Excel/CSV variants and original renderer; reconcile reported 169 versus 320 cards.
- [ ] Build six representative synthetic prototypes and approve visual direction.
- [ ] Implement normalized data adapter and encrypted bundle tooling.
- [ ] Implement SVG chessboard, annotations and shared card layout.
- [ ] Implement gallery, language/level filters, editing, validation and review approvals.
- [ ] Implement vector PDF batch export, alternating and separate fronts/backs, optional duplex A4.
- [ ] Test geometry, overflow, translations, chess correctness, encryption and print alignment.
- [ ] Deploy static app; verify live URL; inspect physical proof with chosen manufacturer.

## Later phases
2. Publishing Studio: KDP workbooks.
3. Learning Academy and later Quiz Arena.
4. School Edition and Teacher Studio: worksheets, lessons, solutions, QR exercises, school pilots.
5. Commercialization: accounts, payments, licensing, privacy and distribution.

Acceptance: no plaintext commercial data in public history; all selected cards render consistently; print specifications verified against chosen vendor; only approved cards exported when selected.
