# Projektkontext: LernApp

Die LernApp ist eine statische, adaptive Quiz-App für die 6.–8. Klasse Realschule und die 8.–10. Klasse Gymnasium in Bayern. Die [README](README.md) listet den aktuellen Fragenbestand und die klassenübergreifenden Angebote; die [technische Dokumentation](documentation.md) beschreibt Architektur, Quiz und Offline-Cache.

## Änderungen an der App

- `index.html` enthält die Oberfläche und die responsiven Styles. `app.js` steuert Fachwechsel, Üben-Ansicht und Statistik; die Fachregistrierung, das Laden und der Quizablauf liegen in `js/`.
- `js/registry.js` ordnet Schulform, Stufe und Fach zu. In der Hauptauswahl stehen außerdem Minecraft, Latein-Auffrischung, Mathe-Grundwissen und Allgemeinwissen. Die Latein-Auffrischung verwendet die bestehenden Lateindateien; Mathe-Grundwissen hat einen eigenen Fragenkatalog.
- Fragen und Metadaten liegen unter `subjects/<fach>/`. Vorhandene Fragen-IDs beibehalten. Bei neuen Fragen die Kategoriegröße im Fachindex und die Zahlen in der README prüfen.
- Beim Rendern mischt das Quiz die Antwortoptionen; `correct` bezeichnet weiterhin den nullbasierten Index in der gespeicherten Liste. Den Lernfortschritt je Fach, Kategorie und Fragen-ID im Browser speichern.
- Bei Änderungen an der App die Cache-Version in `sw.js` erhöhen. Neue Kernskripte dort in die Offline-Liste aufnehmen.
