# Projektkontext: LernApp

Die LernApp ist eine statische, adaptive Quiz-App für die 6.–8. Klasse Realschule und die 8.–10. Klasse Gymnasium in Bayern. Die [README](README.md) listet den aktuellen Fragenbestand und die klassenübergreifenden Angebote; die [technische Dokumentation](documentation.md) beschreibt Architektur, Quiz und Offline-Cache.

## Änderungen an der App

- `index.html` enthält die Oberfläche und die responsiven Styles. `app.js` steuert Fachwechsel, Üben-Ansicht und Statistik; die Fachregistrierung, das Laden und der Quizablauf liegen in `js/`.
- `js/registry.js` ordnet Schulform, Stufe und Fach zu. In der Hauptauswahl stehen außerdem Minecraft, Latein-Auffrischung, Mathe-Grundwissen und Allgemeinwissen. Die Latein-Auffrischung verwendet die bestehenden Lateindateien; Mathe-Grundwissen hat einen eigenen Fragenkatalog.
- Fragen und Metadaten liegen unter `subjects/<fach>/`. Vorhandene Fragen-IDs beibehalten. Bei neuen Fragen die Kategoriegröße im Fachindex und die Zahlen in der README prüfen.
- Beim Rendern mischt das Quiz die Antwortoptionen; `correct` bezeichnet weiterhin den nullbasierten Index in der gespeicherten Liste. Den Lernfortschritt je Fach, Kategorie und Fragen-ID im Browser speichern.
- In **Mathe-Grundwissen** Brüche in den Katalogdaten als `Zähler/Nenner` schreiben (`3/4`, `−3/4`, `−1 1/3` für gemischte Zahlen). Keine HTML-Tags oder einzelnen Unicode-Bruchzeichen wie `¾` in den Daten verwenden. Das Quiz setzt Zähler und Nenner in Frage, Antwortoptionen, Hinweis und Rückmeldung mit MathML übereinander. Ein Minus vor einer gemischten Zahl steht vor der ganzen Zahl. Für die Auswertung immer den unveränderten Antworttext verwenden; Brüche und Umbrüche auch bei 320 px prüfen.
- Neue Realschul-Grundwissensaufgaben aus den Klassen 6–8 fließen in denselben gemischten Übungspool ein. Die Themenkategorien dienen nur der optionalen Auswahl. In Klasse 8 Ungleichungen und Geraden der Form `y = mx + t` als Gruppe I kennzeichnen; Gruppe II/III behandelt zunächst `y = mx`.
- Bei Änderungen an der App die Cache-Version in `sw.js` erhöhen. Neue Kernskripte dort in die Offline-Liste aufnehmen.
