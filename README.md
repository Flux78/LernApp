# 🎓 Multi-Subject Master

Eine adaptive Lern-Anwendung für Schüler in Bayern, speziell entwickelt für die **6.–8. Klasse Realschule** und die **8.–10. Klasse Gymnasium**.

## 🚀 Live Demo
**[App jetzt im Browser öffnen](https://flux78.github.io/LernApp/)**  

## ✨ Kern-Features
- **🧠 Smart Mode:** Ein adaptiver Algorithmus passt die Fragenhäufigkeit an den Lernerfolg an. Schwere Fragen erscheinen öfter, bereits beherrschte seltener.
- **🎮 Gamification:** Sammle Punkte, erhöhe deinen Streak und schalte Erfolge (Badges) frei.
- **⛏️ Minecraft-Belohnungssystem:** Üben in Realschulfächern schaltet Minecraft-Quizfragen frei.
- **🏛️ Latein-Auffrischung:** Alle Lateinfragen aus 8G, 9G und 10G gemischt oder nach Klasse und Thema üben.
- **🔢 Mathe-Grundwissen:** Quadrate und Vorzeichen, Dezimalzahlen, Brüche und einfache Terme klassenübergreifend üben.
- **🔀 Antwortreihenfolge:** Die Antwortoptionen werden bei jeder Anzeige neu gemischt.
- **📚 Textaufgaben-Training:** Spezialisierte Modi wie "Text Surgeon" oder "Info Jigsaw" zur gezielten Förderung der Lesekompetenz.
- **📱 Mobil üben:** Kompakter Einstieg über „Jetzt üben“, antippbare Hinweise und beim Scrollen erreichbare Quizaktionen.
- **🔒 Datenschutz:** 100% lokal. Alle Fortschritte werden ausschließlich in deinem Browser (`localStorage`) gespeichert.

## 📂 Fächerübersicht

```
📚 LernApp -- 7.229 Fragen in 47 Fächern und Fragebereichen
│
├── 🏫 6. Klasse Realschule (6r)
│   ├── 🇬🇧 Englisch         (eng_6r)    484 Fr.
│   ├── 🔢 Mathematik        (math_6r)   189 Fr.
│   ├── 📖 Deutsch           (de_6r)     197 Fr.
│   ├── 🏛️ Geschichte        (hist_6r)   200 Fr.
│   └── 🌍 Geographie        (geo_6r)    300 Fr.
│
├── 🏫 7. Klasse Realschule (7r)
│   ├── 🇬🇧 Englisch         (eng_7r)    215 Fr.
│   ├── 🔢 Mathematik        (math_7r)   249 Fr.
│   ├── 📖 Deutsch           (de_7r)     186 Fr.
│   ├── 🏛️ Geschichte        (hist_7r)   203 Fr.
│   ├── 🌍 Geographie        (geo_7r)    228 Fr.
│   ├── ⚛️ Physik            (phys_7r)   221 Fr.
│   ├── 🧬 Biologie          (bio_7r)    217 Fr.
│   └── 🛠️ Werken            (werk_7r)    40 Fr.
│
├── 🏫 8. Klasse Realschule (8r)
│   ├── 📖 Deutsch          (de_8r)    40 Fr.
│   ├── 🇬🇧 Englisch        (eng_8r)    40 Fr.
│   ├── 🔢 Mathematik       (math_8r)    40 Fr.
│   ├── 🏛️ Geschichte        (hist_8r)    40 Fr.
│   ├── 🌍 Geographie        (geo_8r)     40 Fr.
│   ├── ⚛️ Physik            (phys_8r)    40 Fr.
│   ├── 🧬 Biologie          (bio_8r)     40 Fr.
│   └── 🛠️ Werken            (werk_8r)    40 Fr.
│
├── 🏫 8. Klasse Gymnasium (8g)
│   ├── ⚛️ Physik            (phys_8g)   123 Fr.
│   ├── 🇬🇧 Englisch         (eng_8g)    202 Fr.
│   ├── 🔢 Mathematik        (math_8g)   118 Fr.
│   ├── 🧬 Biologie          (bio_8g)    200 Fr.
│   └── 🏛️ Latein            (lat_8g)    301 Fr.
│
├── 🏫 9. Klasse Gymnasium (9g)
│   ├── 🇬🇧 Englisch         (eng_9g)    295 Fr.
│   ├── 🔢 Mathematik        (math_9g)   290 Fr.
│   ├── 📖 Deutsch           (de_9g)     223 Fr.
│   ├── ⚛️ Physik            (phys_9g)   271 Fr.
│   ├── 🧬 Biologie          (bio_9g)    283 Fr.
│   ├── 🧪 Chemie            (chem_9g)   184 Fr.
│   ├── 🏛️ Geschichte        (hist_9g)   180 Fr.
│   ├── 🌍 Geographie        (geo_9g)    177 Fr.
│   └── 🏛️ Latein            (lat_9g)    237 Fr.
│
├── 🏫 10. Klasse Gymnasium (10g)
│   ├── 📖 Deutsch          (de_10g)    40 Fr.
│   ├── 🇬🇧 Englisch        (eng_10g)    40 Fr.
│   ├── 🔢 Mathematik       (math_10g)    40 Fr.
│   ├── 🧬 Biologie          (bio_10g)     40 Fr.
│   ├── 🧪 Chemie            (chem_10g)    40 Fr.
│   ├── 🏛️ Geschichte        (hist_10g)    40 Fr.
│   ├── 🌍 Geographie        (geo_10g)     40 Fr.
│   ├── 🏛️ Latein            (lat_10g)     80 Fr.
│   └── ⚛️ Physik            (phys_10g)    40 Fr.
│
├── ⛏️ Minecraft-Bonus (mc)             181 Fr.
├── 🔢 Mathe-Grundwissen (math_basics)  150 Fr.
└── 🧠 Allgemeinwissen (aw)             165 Fr.
```

Werken orientiert sich als Profilfach der Wahlpflichtfächergruppe IIIb an den bayerischen Fachlehrplänen für [Jahrgangsstufe 7](https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/7/werken) und [Jahrgangsstufe 8](https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/8/werken).

Physik 8R kennzeichnet getrennte Kategorien für [Wärmelehre (Gruppe I)](https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/8/physik/wpfg1) und [Optik (Gruppen II/III)](https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/8/physik/wpfg2-3). Chemie 10G behandelt gemeinsame Inhalte der Fachlehrpläne [NTG](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/10/chemie/ch-ntg) und [HG, SG, MuG, WWG und SWG](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/10/chemie/ch). Latein 10G folgt dem [Fachlehrplan für die 1. oder 2. Fremdsprache](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/10/latein).

**Latein-Auffrischung** steht neben Minecraft in der Hauptauswahl. Die **618 vorhandenen Lateinfragen** sind in der Gesamtzahl bereits enthalten. Der Fortschritt der Auffrischung wird separat gespeichert.

**Mathe-Grundwissen** steht direkt daneben. Die 150 Aufgaben lassen sich klassenübergreifend gemischt oder in neun Themen üben. Neben Potenzen, Dezimalprodukten, Brüchen und Termen stehen Prozente und Einheiten, Zuordnungen und Gleichungen, Geometrie und Daten sowie Terme und Funktionen ab Klasse 8 zur Auswahl. Die bisherigen Aufgaben orientieren sich an [Mathematik 6](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/6/mathematik) und [Mathematik 7](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/7/mathematik) des Gymnasiums. Die Realschul-Erweiterung folgt den Lernbereichen „Rationale Zahlen“ und „Direkte Proportionalität“ in [Mathematik 6](https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/6/mathematik), „Terme, Gleichungen und Ungleichungen“, „Proportionalitäten“ und „Auswertung von Daten“ in [Mathematik 7 (I)](https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/7/mathematik/wpfg1) sowie „Terme, Gleichungen und Ungleichungen“, „Bruchterme und Bruchgleichungen“ und „Funktionen“ in [Mathematik 8 (I)](https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/8/mathematik/wpfg1) und [Mathematik 8 (II/III)](https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/8/mathematik/wpfg2-3). Der Lernfortschritt wird unabhängig von den Mathefächern der einzelnen Klassen gespeichert.

## 🛠️ Technik
Die Anwendung ist eine reine **Single-Page-Application (SPA)**:
- **HTML5 & CSS3:** Dynamische Themes, die sich farblich an das gewählte Fach anpassen.
- **Vanilla JavaScript:** Performante Logik-Engine ohne externe Framework-Abhängigkeiten.
- **Modularität:** Fachinhalte werden effizient per Lazy-Loading nachgeladen.

### Fragen und Klassenstufen pflegen

Die [technische Dokumentation](documentation.md) beschreibt das Laden der Fachdaten und die Pflege des Fragenbestands.

- Jede Frage unter `subjects/` hat eine feste `id` innerhalb ihrer Kategorie. Neue Fragen bekommen eine neue Nummer (`q1`, `q2`, …); bestehende IDs beim Umsortieren beibehalten und gelöschte IDs nicht wiederverwenden. Nach Änderungen die `questionCounts` im Fachindex aktualisieren.
- Schulformen und Klassenstufen stehen in `schoolRegistry` und `gradeRegistry` in `js/registry.js`. Die Schulform-Menüs gruppieren die Fächer aus `subjectRegistry` nach Jahrgangsstufe.
- Wenn sich die App-Dateien ändern, die Cache-Version in `sw.js` erhöhen. Neue Skripte aus `index.html` auch in die Offline-Liste aufnehmen.

## 📖 Deployment auf GitHub Pages
Die [Live-App](https://flux78.github.io/LernApp/) verwendet den Branch `main` und den Ordner `/ (root)`. Für einen Fork unter **Settings → Pages → Build and deployment** die Veröffentlichung aus dem gewünschten Branch und dem Stammordner aktivieren. Ein Build-Schritt ist nicht nötig.

---
*Erstellt als interaktive Lernhilfe basierend auf dem bayerischen Lehrplan.*
