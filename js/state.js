// ============================================
// LERNAPP - State-Management (zentraler Store)
// ============================================

function createDefaultState(grade) {
    return {
        grade: grade || '6r',
        points: 0, streak: 0, maxStreak: 0, total: 0, correct: 0,
        smartMode: true, confetti: true, darkMode: false,
        currentMode: 'categories', currentCategory: null, difficultyFilter: null,
        categories: {}, answers: [], questionStats: {}, subjectStats: {},
        sessionCount: 0, unlockedIndices: [], showSkipButton: true, lastDifficulty: 1.0
    };
}

let state = createDefaultState();

async function initializeState() {
    const registry = subjectRegistry[currentSubject];
    if (!registry) {
        console.error("[LernApp] Fach nicht in Registry:", currentSubject);
        return;
    }
    if (!registry.data) {
        try {
            const scriptPath = `./subjects/${registry.path}/index.js`;
            const varName = `__subjectData_${registry.path}_index`;
            await loadScript(scriptPath);
            registry.data = window[varName];
        } catch (e) {
            console.error(`[LernApp] FEHLER beim Laden der Metadaten für "${registry.name}":`, e);
            return;
        }
    }
    currentSubjectData = registry.data;
    if (!currentSubjectData) {
        console.error("Daten für Fach konnten nicht geladen werden:", currentSubject);
        return;
    }
    const validCategoryKeys = Object.keys(currentSubjectData.categories);
    const categoriesToRemove = Object.keys(state.categories || {}).filter(k => !validCategoryKeys.includes(k));
    categoriesToRemove.forEach(k => { delete state.categories[k]; delete state.questionStats[k]; });
    Object.keys(currentSubjectData.categories).forEach(catKey => {
        if (!state.categories[catKey]) state.categories[catKey] = { correct: 0, total: 0 };
        if (!state.questionStats[catKey]) state.questionStats[catKey] = {};
    });
}

function migrateLegacyKeys() {
    const MAP = { english: 'eng_6r', math: 'math_6r', german: 'de_6r', history: 'hist_6r', geography: 'geo_6r', allgemeinwissen: 'aw', minecraft: MC_KEY };
    const subj = localStorage.getItem('lernapp_currentSubject');
    if (subj && MAP[subj]) localStorage.setItem('lernapp_currentSubject', MAP[subj]);
    Object.entries(MAP).forEach(([oldK, newK]) => {
        const data = localStorage.getItem('lernapp_' + oldK);
        if (data) {
            if (!localStorage.getItem('lernapp_' + newK)) localStorage.setItem('lernapp_' + newK, data);
            localStorage.removeItem('lernapp_' + oldK);
        }
    });
}

function mergeSafeState(parsed) {
    const safeKeys = ['points', 'streak', 'maxStreak', 'total', 'correct',
        'smartMode', 'confetti', 'darkMode', 'categories', 'questionStats',
        'subjectStats', 'unlockedIndices', 'sessionCount', 'lastDifficulty', 'showSkipButton'];
    safeKeys.forEach(k => { if (k in parsed) state[k] = parsed[k]; });
}

async function loadState() {
    migrateLegacyKeys();

    const globalDarkMode = localStorage.getItem('lernapp_darkMode') === 'true';
    const globalConfetti = localStorage.getItem('lernapp_confetti') !== 'false';
    const globalSmartMode = localStorage.getItem('lernapp_smartMode') !== 'false';
    const globalSkipButton = localStorage.getItem('lernapp_showSkipButton') !== 'false';
    let globalGrade = localStorage.getItem('lernapp_grade') || '6r';

    // Bestimme das zu ladende Fach
    const lastSubject = localStorage.getItem('lernapp_currentSubject');
    if (lastSubject) {
        currentSubject = lastSubject;
        if (subjectRegistry[currentSubject] && subjectRegistry[currentSubject].grade === 'aw') {
            globalGrade = 'aw';
        }
    }

    // Falls das gemerkte Fach nicht zur aktuellen Klassenstufe passt → erstes Fach der Stufe nehmen
    if (!subjectRegistry[currentSubject] || subjectRegistry[currentSubject].grade !== globalGrade) {
        const firstMatch = Object.keys(subjectRegistry).find(k => subjectRegistry[k].grade === globalGrade);
        if (firstMatch) { currentSubject = firstMatch; currentSubjectData = null; }
    }

    // Neuen State anlegen
    state = createDefaultState(globalGrade);
    state.darkMode = globalDarkMode;
    state.confetti = globalConfetti;
    state.smartMode = globalSmartMode;
    state.showSkipButton = globalSkipButton;

    // Gespeicherten State für dieses Fach laden
    const saved = localStorage.getItem(`lernapp_${currentSubject}`);
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            mergeSafeState(parsed);
        } catch (e) { console.warn('[LernApp] Fehler beim Laden des State:', e); }
    }

    // Globale Einstellungen haben Priorität (Source of Truth)
    state.darkMode = localStorage.getItem('lernapp_darkMode') === 'true';
    state.confetti = localStorage.getItem('lernapp_confetti') !== 'false';
    state.smartMode = localStorage.getItem('lernapp_smartMode') !== 'false';
    state.showSkipButton = localStorage.getItem('lernapp_showSkipButton') !== 'false';
    state.grade = globalGrade;

    // Lade Fach-Metadaten und Index-Daten der Stufe
    await initializeState();
    await preloadGradeIndexData(state.grade);

    // Stats aus dem State in den Fragen-Cache synchronisieren
    syncStatsToData();
}

function saveState() {
    syncStatsFromData();
    localStorage.setItem('lernapp_darkMode', state.darkMode);
    localStorage.setItem('lernapp_confetti', state.confetti);
    localStorage.setItem('lernapp_smartMode', state.smartMode);
    localStorage.setItem('lernapp_showSkipButton', state.showSkipButton);
    localStorage.setItem('lernapp_grade', state.grade);
    localStorage.setItem('lernapp_currentSubject', currentSubject);
    localStorage.setItem(`lernapp_${currentSubject}`, JSON.stringify(state));
}

function syncStatsToData() {
    const registry = subjectRegistry[currentSubject];
    if (!registry) return;
    Object.entries(state.questionStats).forEach(([catKey, questions]) => {
        const categoryQuestions = registry.questionsCache[catKey];
        if (categoryQuestions) {
            Object.entries(questions).forEach(([index, stats]) => {
                const idx = parseInt(index);
                if (categoryQuestions[idx]) categoryQuestions[idx].stats = { ...stats };
            });
        }
    });
}

function syncStatsFromData() {
    const registry = subjectRegistry[currentSubject];
    if (!registry) return;
    state.questionStats = {};
    Object.entries(registry.questionsCache || {}).forEach(([catKey, questions]) => {
        state.questionStats[catKey] = {};
        questions.forEach((q, idx) => { state.questionStats[catKey][idx] = { ...q.stats }; });
    });
}

function resetProgress() {
    const resetRegistry = subjectRegistry[currentSubject];
    Object.values(resetRegistry.questionsCache || {}).forEach(questions => {
        questions.forEach(q => { q.stats = { correct: 0, total: 0, difficulty: 1.0 }; });
    });
    state = createDefaultState(state.grade);
    state.smartMode = localStorage.getItem('lernapp_smartMode') !== 'false';
    state.confetti = localStorage.getItem('lernapp_confetti') !== 'false';
    state.darkMode = localStorage.getItem('lernapp_darkMode') === 'true';
    state.showSkipButton = localStorage.getItem('lernapp_showSkipButton') !== 'false';
    saveState();
}
