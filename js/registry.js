// ============================================
// LERNAPP - Fächer-Registry
// ============================================

const MC_KEY = 'mc';
const LATIN_RECAP_KEY = 'lat_recap';
const MATH_BASICS_KEY = 'math_basics';

const schoolRegistry = {
    realschule: 'Realschule',
    gymnasium: 'Gymnasium'
};

const gradeRegistry = {
    '6r': { label: '6. Klasse Realschule', shortLabel: '6R', school: 'realschule' },
    '7r': { label: '7. Klasse Realschule', shortLabel: '7R', school: 'realschule' },
    '8r': { label: '8. Klasse Realschule', shortLabel: '8R', school: 'realschule' },
    '8g': { label: '8. Klasse Gymnasium', shortLabel: '8G', school: 'gymnasium' },
    '9g': { label: '9. Klasse Gymnasium', shortLabel: '9G', school: 'gymnasium' },
    '10g': { label: '10. Klasse Gymnasium', shortLabel: '10G', school: 'gymnasium' },
    aw: { label: 'Allgemeinbildung', shortLabel: 'AW' },
    [LATIN_RECAP_KEY]: { label: 'Latein klassenübergreifend', shortLabel: 'Klassenübergreifend' },
    [MATH_BASICS_KEY]: { label: 'Mathe-Grundwissen', shortLabel: 'Klassenübergreifend' }
};
const DEFAULT_GRADE = '6r';

function isRealschule(grade) {
    return gradeRegistry[grade]?.school === 'realschule';
}

let currentSubject = 'eng_6r';
let currentSubjectData = null;

const subjectRegistry = {
    eng_6r: { grade: '6r', key: 'eng_6r', name: 'Englisch', abbr: 'EN', path: 'eng_6r', icon: '🇬🇧', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1526129318478-62ed807ebdf9?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    math_6r: { grade: '6r', key: 'math_6r', name: 'Mathematik', abbr: 'MA', path: 'math_6r', icon: '🔢', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    de_6r: { grade: '6r', key: 'de_6r', name: 'Deutsch', abbr: 'DE', path: 'de_6r', icon: '📚', color: '#ec4899',
        bg: 'url("https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    hist_6r: { grade: '6r', key: 'hist_6r', name: 'Geschichte', abbr: 'GS', path: 'hist_6r', icon: '🏺', color: '#f59e0b',
        bg: 'url("https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    geo_6r: { grade: '6r', key: 'geo_6r', name: 'Geographie', abbr: 'GE', path: 'geo_6r', icon: '🌍', color: '#22c55e',
        bg: 'url("https://images.unsplash.com/photo-1521295121783-8a321d551ad2?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    aw: { grade: 'aw', key: 'aw', name: 'Allgemeinwissen', abbr: 'AW', path: 'aw', icon: '🧠', color: '#8b5cf6',
        bg: 'url("https://images.unsplash.com/photo-1516321497487-e288fb19713f?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {}, excludeFromStats: true, excludeFromMinecraft: true },
    mc: { grade: 'r', key: MC_KEY, name: 'Minecraft', abbr: 'MC', path: 'mc', icon: '⛏️', color: '#4e7d1d',
        bg: 'url("https://images.unsplash.com/photo-1622015663319-e97e697503ee?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    eng_7r: { grade: '7r', key: 'eng_7r', name: 'Englisch', abbr: 'EN', path: 'eng_7r', icon: '🇬🇧', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1526129318478-62ed807ebdf9?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    math_7r: { grade: '7r', key: 'math_7r', name: 'Mathematik', abbr: 'MA', path: 'math_7r', icon: '🔢', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    de_7r: { grade: '7r', key: 'de_7r', name: 'Deutsch', abbr: 'DE', path: 'de_7r', icon: '📚', color: '#ec4899',
        bg: 'url("https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    hist_7r: { grade: '7r', key: 'hist_7r', name: 'Geschichte', abbr: 'GS', path: 'hist_7r', icon: '🏺', color: '#f59e0b',
        bg: 'url("https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    geo_7r: { grade: '7r', key: 'geo_7r', name: 'Geographie', abbr: 'GE', path: 'geo_7r', icon: '🌍', color: '#22c55e',
        bg: 'url("https://images.unsplash.com/photo-1521295121783-8a321d551ad2?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    phys_7r: { grade: '7r', key: 'phys_7r', name: 'Physik', abbr: 'PH', path: 'phys_7r', icon: '⚛️', color: '#6366f1',
        bg: 'url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    bio_7r: { grade: '7r', key: 'bio_7r', name: 'Biologie', abbr: 'BI', path: 'bio_7r', icon: '🧬', color: '#10b981',
        bg: 'url("https://images.unsplash.com/photo-1530026405186-ed1f139313f8?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    eng_9g: { grade: '9g', key: 'eng_9g', name: 'Englisch', abbr: 'EN', path: 'eng_9g', icon: '🇬🇧', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1526129318478-62ed807ebdf9?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    math_9g: { grade: '9g', key: 'math_9g', name: 'Mathematik', abbr: 'MA', path: 'math_9g', icon: '🔢', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    de_9g: { grade: '9g', key: 'de_9g', name: 'Deutsch', abbr: 'DE', path: 'de_9g', icon: '📚', color: '#ec4899',
        bg: 'url("https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    phys_9g: { grade: '9g', key: 'phys_9g', name: 'Physik', abbr: 'PH', path: 'phys_9g', icon: '⚛️', color: '#6366f1',
        bg: 'url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    bio_9g: { grade: '9g', key: 'bio_9g', name: 'Biologie', abbr: 'BI', path: 'bio_9g', icon: '🧬', color: '#10b981',
        bg: 'url("https://images.unsplash.com/photo-1530026405186-ed1f139313f8?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    chem_9g: { grade: '9g', key: 'chem_9g', name: 'Chemie', abbr: 'CH', path: 'chem_9g', icon: '🧪', color: '#8b5cf6',
        bg: 'url("https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    hist_9g: { grade: '9g', key: 'hist_9g', name: 'Geschichte', abbr: 'GS', path: 'hist_9g', icon: '🏺', color: '#f59e0b',
        bg: 'url("https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    geo_9g: { grade: '9g', key: 'geo_9g', name: 'Geographie', abbr: 'GE', path: 'geo_9g', icon: '🌍', color: '#22c55e',
        bg: 'url("https://images.unsplash.com/photo-1521295121783-8a321d551ad2?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    lat_9g: { grade: '9g', key: 'lat_9g', name: 'Latein', abbr: 'LA', path: 'lat_9g', icon: '🏛️', color: '#f59e0b',
        bg: 'url("https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    phys_8g: { grade: '8g', key: 'phys_8g', name: 'Physik', abbr: 'PH', path: 'phys_8g', icon: '⚛️', color: '#6366f1',
        bg: 'url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    eng_8g: { grade: '8g', key: 'eng_8g', name: 'Englisch', abbr: 'EN', path: 'eng_8g', icon: '🇬🇧', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1526129318478-62ed807ebdf9?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    math_8g: { grade: '8g', key: 'math_8g', name: 'Mathematik', abbr: 'MA', path: 'math_8g', icon: '🔢', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    bio_8g: { grade: '8g', key: 'bio_8g', name: 'Biologie', abbr: 'BI', path: 'bio_8g', icon: '🧬', color: '#10b981',
        bg: 'url("https://images.unsplash.com/photo-1530026405186-ed1f139313f8?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    de_8r: { grade: '8r', key: 'de_8r', name: 'Deutsch', abbr: 'DE', path: 'de_8r', icon: '📚', color: '#ec4899',
        bg: 'url("https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    eng_8r: { grade: '8r', key: 'eng_8r', name: 'Englisch', abbr: 'EN', path: 'eng_8r', icon: '🇬🇧', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1526129318478-62ed807ebdf9?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    math_8r: { grade: '8r', key: 'math_8r', name: 'Mathematik', abbr: 'MA', path: 'math_8r', icon: '🔢', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    hist_8r: { grade: '8r', key: 'hist_8r', name: 'Geschichte', abbr: 'GS', path: 'hist_8r', icon: '🏺', color: '#f59e0b',
        bg: 'url("https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    geo_8r: { grade: '8r', key: 'geo_8r', name: 'Geographie', abbr: 'GE', path: 'geo_8r', icon: '🌍', color: '#22c55e',
        bg: 'url("https://images.unsplash.com/photo-1521295121783-8a321d551ad2?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    phys_8r: { grade: '8r', key: 'phys_8r', name: 'Physik', abbr: 'PH', path: 'phys_8r', icon: '⚛️', color: '#6366f1',
        bg: 'url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    bio_8r: { grade: '8r', key: 'bio_8r', name: 'Biologie', abbr: 'BI', path: 'bio_8r', icon: '🧬', color: '#10b981',
        bg: 'url("https://images.unsplash.com/photo-1530026405186-ed1f139313f8?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    de_10g: { grade: '10g', key: 'de_10g', name: 'Deutsch', abbr: 'DE', path: 'de_10g', icon: '📚', color: '#ec4899',
        bg: 'url("https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    eng_10g: { grade: '10g', key: 'eng_10g', name: 'Englisch', abbr: 'EN', path: 'eng_10g', icon: '🇬🇧', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1526129318478-62ed807ebdf9?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    math_10g: { grade: '10g', key: 'math_10g', name: 'Mathematik', abbr: 'MA', path: 'math_10g', icon: '🔢', color: '#3b82f6',
        bg: 'url("https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    bio_10g: { grade: '10g', key: 'bio_10g', name: 'Biologie', abbr: 'BI', path: 'bio_10g', icon: '🧬', color: '#10b981',
        bg: 'url("https://images.unsplash.com/photo-1530026405186-ed1f139313f8?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    chem_10g: { grade: '10g', key: 'chem_10g', name: 'Chemie', abbr: 'CH', path: 'chem_10g', icon: '🧪', color: '#8b5cf6',
        bg: 'url("https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    hist_10g: { grade: '10g', key: 'hist_10g', name: 'Geschichte', abbr: 'GS', path: 'hist_10g', icon: '🏺', color: '#f59e0b',
        bg: 'url("https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    geo_10g: { grade: '10g', key: 'geo_10g', name: 'Geographie', abbr: 'GE', path: 'geo_10g', icon: '🌍', color: '#22c55e',
        bg: 'url("https://images.unsplash.com/photo-1521295121783-8a321d551ad2?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    lat_10g: { grade: '10g', key: 'lat_10g', name: 'Latein', abbr: 'LA', path: 'lat_10g', icon: '🏛️', color: '#f59e0b',
        bg: 'url("https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    [LATIN_RECAP_KEY]: { grade: LATIN_RECAP_KEY, key: LATIN_RECAP_KEY, name: 'Latein-Auffrischung', abbr: 'LA', icon: '🏛️', color: '#f59e0b',
        bg: 'url("https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    [MATH_BASICS_KEY]: { grade: MATH_BASICS_KEY, key: MATH_BASICS_KEY, name: 'Mathe-Grundwissen', abbr: 'MA', path: 'math_basics', icon: '🔢', color: '#2563eb',
        data: null, questionsCache: {} },
    phys_10g: { grade: '10g', key: 'phys_10g', name: 'Physik', abbr: 'PH', path: 'phys_10g', icon: '⚛️', color: '#6366f1',
        bg: 'url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    werk_7r: { grade: '7r', key: 'werk_7r', name: 'Werken', abbr: 'WE', path: 'werk_7r', icon: '🛠️', color: '#a16207',
        // HENG YIN – https://unsplash.com/photos/KKY0GrQPqVo
        bg: 'url("https://images.unsplash.com/photo-1788296817269-8df0458ab799?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    werk_8r: { grade: '8r', key: 'werk_8r', name: 'Werken', abbr: 'WE', path: 'werk_8r', icon: '🛠️', color: '#a16207',
        // Barn Images – https://unsplash.com/photos/t5YUoHW6zRo
        bg: 'url("https://images.unsplash.com/photo-1426927308491-6380b6a9936f?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} },
    lat_8g: { grade: '8g', key: 'lat_8g', name: 'Latein', abbr: 'LA', path: 'lat_8g', icon: '🏛️', color: '#f59e0b',
        bg: 'url("https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1000&auto=format&fit=crop")',
        data: null, questionsCache: {} }
};

function getSubjectQuestionCount(subject) {
    let count = 0;
    const indexData = subject.data || (subject.path ? window['__subjectData_' + subject.path + '_index'] : null);
    if (indexData && indexData.questionCounts) {
        Object.values(indexData.questionCounts).forEach(num => {
            if (typeof num === 'number' && num > 0) count += num;
        });
    }
    if (count === 0 && subject.questionsCache) {
        Object.values(subject.questionsCache).forEach(list => {
            if (Array.isArray(list)) count += list.length;
        });
    }
    return count;
}
