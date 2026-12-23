// ============================================
// LERNAPP - State-Management (zentraler Store)
// ============================================

const DEFAULT_QUESTION_STATS = { correct: 0, total: 0, difficulty: 1.0 };

function createDefaultState(grade = DEFAULT_GRADE) {
    return {
        grade,
        points: 0, streak: 0, maxStreak: 0, total: 0, correct: 0,
        smartMode: true, confetti: true, darkMode: false,
        currentMode: 'categories', currentCategory: null, difficultyFilter: null,
        categories: {}, answers: [], questionStats: {}, subjectStats: {},
        sessionCount: 0, unlockedQuestionIds: [], showSkipButton: true, lastDifficulty: 1.0
    };
}

let state = createDefaultState();

async function initializeState() {
    const activeState = state;
    const subject = currentSubject;
    const registry = subjectRegistry[subject];
    if (!registry) {
        console.error("[LernApp] Fach nicht in Registry:", currentSubject);
        return;
    }
    try {
        await loadSubjectIndex(registry);
    } catch (e) {
        console.error(`[LernApp] FEHLER beim Laden der Metadaten für "${registry.name}":`, e);
        return;
    }
    if (activeState !== state || subject !== currentSubject) return;
    currentSubjectData = registry.data;
    if (!currentSubjectData) {
        console.error("Daten für Fach konnten nicht geladen werden:", currentSubject);
        return;
    }
    const validCategoryKeys = Object.keys(currentSubjectData.categories);
    Object.keys(state.categories).filter(k => !validCategoryKeys.includes(k))
        .forEach(k => delete state.categories[k]);
    validCategoryKeys.forEach(catKey => {
        if (!state.categories[catKey]) state.categories[catKey] = { correct: 0, total: 0 };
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
    if (!parsed || typeof parsed !== 'object') return;
    const numericKeys = ['points', 'streak', 'maxStreak', 'total', 'correct', 'sessionCount', 'lastDifficulty'];
    numericKeys.forEach(k => {
        if (k in parsed && typeof parsed[k] === 'number' && Number.isFinite(parsed[k])) {
            state[k] = parsed[k];
        }
    });
    const boolKeys = ['smartMode', 'confetti', 'darkMode', 'showSkipButton'];
    boolKeys.forEach(k => {
        if (k in parsed && typeof parsed[k] === 'boolean') state[k] = parsed[k];
    });
    if (parsed.categories && typeof parsed.categories === 'object' && !Array.isArray(parsed.categories)) {
        const cleanCategories = {};
        Object.entries(parsed.categories).forEach(([key, val]) => {
            if (val && typeof val === 'object') {
                cleanCategories[key] = {
                    correct: Number.isFinite(val.correct) ? val.correct : 0,
                    total: Number.isFinite(val.total) ? val.total : 0
                };
            }
        });
        state.categories = cleanCategories;
    }
    if (parsed.subjectStats && typeof parsed.subjectStats === 'object' && !Array.isArray(parsed.subjectStats)) {
        state.subjectStats = parsed.subjectStats;
    }
    migrateQuestionProgress(parsed);
}

function migrateQuestionProgress(parsed) {
    // q1, q2, ... are the permanent IDs assigned in the original category order.
    // Translate without loading the category, including progress from old exports.
    const toQuestionId = key => /^\d+$/.test(key) ? `q${Number(key) + 1}` : key;
    state.questionStats = Object.fromEntries(Object.entries(parsed.questionStats || {}).map(([category, stats]) => [
        category, Object.fromEntries(Object.entries(stats || {}).map(([key, value]) => [toQuestionId(key), value]))
    ]));

    if (Array.isArray(parsed.unlockedQuestionIds)) {
        state.unlockedQuestionIds = parsed.unlockedQuestionIds;
    } else if (Array.isArray(parsed.unlockedIndices)) {
        state.unlockedQuestionIds = parsed.unlockedIndices.map(key => {
            const [category, index] = key.split(':');
            return `${category}:${toQuestionId(index)}`;
        });
    }
}

function getQuestionStats(category, question) {
    return state.questionStats[category]?.[question.id] || question.stats || DEFAULT_QUESTION_STATS;
}

async function loadState() {
    migrateLegacyKeys();

    const savedGrade = localStorage.getItem('lernapp_grade');
    let globalGrade = Object.hasOwn(gradeRegistry, savedGrade) ? savedGrade : DEFAULT_GRADE;

    // Bestimme das zu ladende Fach
    const lastSubject = localStorage.getItem('lernapp_currentSubject');
    if (Object.hasOwn(subjectRegistry, lastSubject)) {
        currentSubject = lastSubject;
        if (subjectRegistry[currentSubject].grade === 'aw') {
            globalGrade = 'aw';
        }
    }

    // Falls das gemerkte Fach nicht zur aktuellen Klassenstufe passt → erstes Fach der Stufe nehmen
    const isMinecraft = currentSubject === MC_KEY && isRealschule(globalGrade);
    if (!isMinecraft && subjectRegistry[currentSubject]?.grade !== globalGrade) {
        const firstMatch = Object.keys(subjectRegistry).find(k => subjectRegistry[k].grade === globalGrade);
        currentSubject = firstMatch || Object.keys(subjectRegistry).find(k => subjectRegistry[k].grade === DEFAULT_GRADE);
        globalGrade = subjectRegistry[currentSubject].grade;
        currentSubjectData = null;
    }

    // Neuen State anlegen
    state = createDefaultState(globalGrade);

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
    // Lade Fach-Metadaten und Index-Daten der Stufe
    await Promise.all([initializeState(), preloadGradeIndexData(globalGrade)]);
}

function saveState() {
    localStorage.setItem('lernapp_darkMode', state.darkMode);
    localStorage.setItem('lernapp_confetti', state.confetti);
    localStorage.setItem('lernapp_smartMode', state.smartMode);
    localStorage.setItem('lernapp_showSkipButton', state.showSkipButton);
    localStorage.setItem('lernapp_grade', state.grade);
    localStorage.setItem('lernapp_currentSubject', currentSubject);
    localStorage.setItem(`lernapp_${currentSubject}`, JSON.stringify(state));
}

function resetProgress() {
    state = createDefaultState(state.grade);
    state.smartMode = localStorage.getItem('lernapp_smartMode') !== 'false';
    state.confetti = localStorage.getItem('lernapp_confetti') !== 'false';
    state.darkMode = localStorage.getItem('lernapp_darkMode') === 'true';
    state.showSkipButton = localStorage.getItem('lernapp_showSkipButton') !== 'false';
    saveState();
}
