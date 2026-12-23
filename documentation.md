# Dokumentation: Multi-Subject Master

## 1. Anwendungsbeschreibung
Der **Multi-Subject Master** ist eine adaptive Lern-App für die 6.–8. Klasse der bayerischen Realschule und die 8.–10. Klasse des bayerischen Gymnasiums. Sie enthält **7.454 Fragen in 47 Fächern und Fragebereichen**.

Kernaspekte der Anwendung sind:
- **Adaptivität:** Ein "Smart Mode" passt die Fragenhäufigkeit an den Lernerfolg des Nutzers an.
- **Gamification:** Belohnungssysteme durch Badges, Streak-Counter und ein spezielles Minecraft-Unlock-System.
- **Breites Wissen:** Der klassenstufenunabhängige Bereich "Allgemeinwissen" ergänzt die schulischen Inhalte mit 390 Fragen in sieben Kategorien: Welt, Natur, Kultur, Technik, Mensch & Alltag, Wirtschaft & Gesellschaft sowie Weltall & Raumfahrt.
- **Latein-Auffrischung:** Alle 618 Lateinfragen aus 8G, 9G und 10G stehen direkt neben Minecraft zur Wiederholung bereit.
- **Mathe-Grundwissen:** 150 Aufgaben zu Rechenfertigkeiten, Termen, Prozenten, Zuordnungen, Geometrie, Daten und linearen Funktionen lassen sich klassenübergreifend gemischt oder nach Thema üben.
- **Persistenz:** Lokale Speicherung aller Fortschritte ohne Notwendigkeit einer Datenbank-Anbindung.

## 2. Grobarchitektur

Die Anwendung folgt einem modularen **Single-Page-Application (SPA)** Ansatz, der vollständig im Browser läuft.

### Fächer und klassenübergreifende Bereiche

Die [Fächerübersicht in der README](README.md) führt die Bestände je Jahrgangsstufe auf. Minecraft, Mathe-Grundwissen und Allgemeinwissen haben eigene Fragen. Die Latein-Auffrischung nutzt vorhandene Fragen; sie erhöht die Gesamtzahl nicht.

### Komponenten-Struktur
- **Präsentationsschicht (UI):** Gesteuert über `index.html` und CSS-Variablen für themenspezifisches Design.
- **Steuerung (`app.js`, `js/ui.js`):** Fachwechsel, Navigation, Dashboard und Statistik.
- **App-Module:** `js/registry.js` registriert die Schulformen, Stufen und Fächer. `js/loader.js` lädt Metadaten und Fragen. `js/state.js` verwaltet den Lernstand; `js/quiz.js` wählt Fragen aus und wertet Antworten aus.
- **Datenkataloge (`subjects/`):** Fächer und Bereiche mit eigenem Fragenbestand haben ein eigenes Verzeichnis. Metadaten und Fragen werden bei Bedarf geladen.
- **Speicherschicht:** `localStorage` speichert Lernfortschritt. Der Service Worker `sw.js` hält App-Dateien und bereits geladene Fragen für die Offline-Nutzung vor.

### Dateistruktur der Fach-Module
Fächer mit eigenen Fragen haben ein Verzeichnis unter `subjects/`, z. B. `subjects/eng_6r/`:

| Datei | Beschreibung | Rolle in der Logik |
| :--- | :--- | :--- |
| `index.js` | Definiert Metadaten, Kategorien und `questionCounts`. | Basis für Fortschrittsberechnung und UI-Initialisierung. |
| `[kategorie].js` | Enthält den Fragen-Pool einer Kategorie als Array. | Datenbasis für das Quiz-System. |

Die Latein-Auffrischung (`lat_recap`) hat kein eigenes Fachverzeichnis. Sie liest die Metadaten der Lateinfächer und lädt beim Quizstart deren originale Kategoriedateien. Ihre Kategorien verwenden Schlüssel wie `lat_8g:grammatik`, damit identische Kategorie- und Fragen-IDs verschiedener Klassen beim Speichern getrennt bleiben.

### Architektur-Diagramm

```mermaid
graph TD
    subgraph Browser_Client
        UI[index.html / UI Controller]
        Logic[app.js und js-Module]
        Storage[(LocalStorage)]
    end

    subgraph Fach_Module [subjects/ID/]
        Index[index.js <br/>Metadata & Counts]
        Questions[Kategoriedatei <br/>Fragenpool]
    end

    UI <--> Logic
    Logic <--> Storage
    
    Logic -- 1. Load --> Index
    Logic -- 2. Load --> Questions

    style Fach_Module fill:#f9f,stroke:#333,stroke-width:2px
```

## 3. Innerer Workflow

Der zentrale Workflow der Anwendung ist der Quiz-Zyklus, der die Auswahl, Präsentation und Auswertung von Fragen steuert.

### Technische Lade-Sequenz
Die App nutzt ein modulares Ladesystem (Lazy Loading), um die Initiallast gering zu halten.

```mermaid
sequenceDiagram
    participant User as Benutzer
    participant Core as App Core (Main)
    participant Index as Fach-Index (index.js)
    participant Questions as Kategorie-Datei ([kat].js)
    participant State as Progress/Lock Manager

    User->>Core: Wählt Fach (z.B. 'eng_6r')
    Core->>Index: Lädt index.js über ein Script-Element
    Note over Index: Registriert window.__subjectData_[ID]_index
    Index-->>Core: Metadaten bereit (Kategorien, Counts)
    Core->>State: Berechne Fortschritt & Minecraft-Status
    State-->>Core: Status: Gesperrt/Offen
    Core->>User: Zeige Dashboard mit Fortschritt
    User->>Core: Startet Lerneinheit -> Lädt [kategorie].js
```

### Quiz-Workflow

```mermaid
flowchart TD
    Start([Start der App]) --> LoadState[Lade State aus LocalStorage]
    LoadState --> Dashboard[Dashboard rendern]
    
    Dashboard --> SelectSubject[Fach auswählen]
    SelectSubject --> InitSubject[Initialisiere Fach-Daten & Registry]
    InitSubject --> RenderSubject[Dashboard mit Kategorien anzeigen]
    
    RenderSubject --> StartSession[Kategorie oder Mixed Modus wählen]
    StartSession --> PickQuestion{Smart Mode aktiv?}
    
    PickQuestion -- Ja --> WeightedPick[Gewichtete Auswahl: <br/>Häufig falsche Fragen öfter]
    PickQuestion -- Nein --> RandomPick[Einfache Zufallsauswahl]
    
    WeightedPick --> Display[Antwortoptionen mischen und Frage anzeigen]
    RandomPick --> Display
    
    Display --> Answer[Nutzer antwortet]
    Answer --> Eval{Korrekt?}
    
    Eval -- Ja --> Success[Punkte + Streak erhöhen <br/> Konfetti auslösen]
    Eval -- Nein --> Fail[Streak zurücksetzen <br/> Korrekte Lösung zeigen]
    
    Success --> Save[State & Stats speichern]
    Fail --> Save
    
    Save --> Next{Weiter oder Beenden?}
    Next -- Weiter --> PickQuestion
    Next -- Beenden --> RenderSubject
```

Beim Rendern mischt `renderAnswerOptions()` eine Kopie der Antworten. Die richtige Antwort wird zuvor über den gespeicherten Index `correct` ermittelt; Fragen-IDs und Antwortlisten im Katalog bleiben unverändert. Bei Textaufgaben wird die jeweils für den Modus vorgesehene Liste gemischt.

Die Üben-Ansicht startet ein gemischtes Quiz über „Jetzt üben“ oder ein Themenquiz über die Themenkarte. Punkte, Quote, Streak und Level stehen unter „Dein Fortschritt“. Im Quiz bleiben die Aktionen im Kopf beim Scrollen erreichbar; „Weiter“ erscheint unter der Rückmeldung.

### Datenfluss beim Speichern
1.  **Ergebniserfassung:** Bei jeder Antwort wird das `questionStats`-Objekt im aktuellen `state` aktualisiert.
2.  **Zuordnung:** Der Fortschritt wird je Kategorie und stabiler Fragen-ID gespeichert. Die ursprünglichen Frageobjekte bleiben dabei unverändert.
3.  **Persistierung:** `saveState()` speichert den Zustand als JSON unter einem fachspezifischen Schlüssel im `localStorage` (z. B. `lernapp_math_8g`). Die Latein-Auffrischung nutzt `lernapp_lat_recap` unabhängig vom Fortschritt in den einzelnen Stufen.

## 4. Features im Detail
- **Smart Mode:** Dynamische Schwierigkeitsanpassung pro Frage basierend auf dem letzten Ergebnis:
  - `difficulty` wird nach jeder Antwort angepasst: richtig → −0.5, falsch → +0.5 (Bereich 0.0–2.0)
  - Gewichtung: sehr leicht (≤0.0)→1, leicht (≤0.5)→3, mittel (≤1.0)→6, schwer (≤1.5)→10, sehr schwer (>1.5)→15
  - **Anti-Demotivation:** Nach einer schweren Frage werden leichte Fragen 3× höher gewichtet, schwere nur halb so oft
  - Ermöglicht eine ausgewogene Abfrage: schwere Fragen öfter, leichte seltener aber regelmäßig zur Motivationserhaltung
- **Minecraft-Belohnung:** Der Zugang wird nach mindestens zehn beantworteten Fragen in einem Realschulfach freigeschaltet. Die Zahl der verfügbaren Bonusfragen richtet sich nach den beantworteten Fragen in Realschulfächern und dem Verhältnis der Fragenbestände.
- **Latein-Auffrischung:** Der gemischte Modus lädt alle Lateinkategorien. Die Themenkarten tragen die ursprüngliche Klassenstufe und laden jeweils nur die ausgewählte Kategorie.
- **Mathe-Grundwissen:** Der Bereich nutzt eigene Aufgaben aus `subjects/math_basics/`. Der gemischte Modus umfasst alle neun Themen und die Aufgaben aus Realschule und Gymnasium ohne Trennung nach Klassenstufe. Der Lernfortschritt liegt separat unter `lernapp_math_basics`. Der Karopapier-Hintergrund wird in `index.html` per CSS gezeichnet und benötigt keine externe Bilddatei.
- **Schulform-Menüs:** Realschule (6R, 7R, 8R) und Gymnasium (8G, 9G, 10G) gruppieren ihre Fächer nach Klassenstufe. Minecraft, Latein-Auffrischung, Mathe-Grundwissen und Allgemeinwissen stehen daneben in der Hauptauswahl.
- **Textaufgaben-Mastery:** Ein dediziertes System zur Förderung der Lesekompetenz in MINT-Fächern. Es nutzt spezialisierte Sub-Modi:
    - *Text Surgeon:* Filtert "Rauschen" (irrelevante Story-Infos) aus Aufgaben.
    - *Question Hunter:* Trainiert das Erkennen der Zielsetzung.
    - *Info Jigsaw:* Schult das logische Kombinieren von Fakten.
    - *Units Detective:* Verhindert typische Einheiten-Fehler.
    - *Question Clarity:* Übersetzt natürliche Sprache in mathematische Logik.

## 5. Fachdaten pflegen

- Fachindizes registrieren sich als `window.__subjectData_<fach>_index`, Fragenlisten als `window.__subjectData_<fach>_<kategorie>`. Die Kategorienamen in den Dateien, `categories` und `questionCounts` müssen übereinstimmen. Die Zählwerte entsprechen den tatsächlich enthaltenen Fragen.
- Bestehende Fragen-IDs beim Umsortieren beibehalten und gelöschte IDs nicht wiederverwenden. Neue Fragen samt Antwortoptionen auf eine eindeutige Lösung, fachliche Richtigkeit und Dubletten prüfen.
- Bei Änderungen an App-Dateien die Cache-Version in `sw.js` erhöhen. Neue App-Skripte aus `index.html` in die Liste der offline vorgehaltenen Dateien aufnehmen. Ein neues Service-Worker-Update aktiviert sich nach erfolgreichem Vorladen auch bei geöffneten Tabs; beim nächsten Neuladen wird die aktualisierte App verwendet.


---
*Erstellt von Gemini Code Assist*
