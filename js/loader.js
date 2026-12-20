// ============================================
// LERNAPP - Dynamischer Script-Loader
// ============================================

const scriptLoads = new Map();

function loadScript(src) {
    if (scriptLoads.has(src)) return scriptLoads.get(src);

    const pending = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => resolve();
        script.onerror = () => {
            script.remove();
            scriptLoads.delete(src);
            reject(new Error(`Script ${src} konnte nicht geladen werden`));
        };
        document.head.appendChild(script);
    });
    scriptLoads.set(src, pending);
    return pending;
}

async function loadSubjectIndex(subject) {
    if (subject.data) return subject.data;
    if (subject.key === LATIN_RECAP_KEY) return loadLatinRecapIndex(subject);

    const src = `./subjects/${subject.path}/index.js`;
    await loadScript(src);
    const data = window[`__subjectData_${subject.path}_index`];
    if (!data?.categories) {
        scriptLoads.delete(src);
        throw new Error(`Keine Metadaten für ${subject.path}`);
    }
    subject.data = data;
    return data;
}

async function loadLatinRecapIndex(subject) {
    const sources = Object.values(subjectRegistry)
        .filter(source => source.path && source.abbr === subject.abbr)
        .sort((a, b) => parseInt(a.grade, 10) - parseInt(b.grade, 10));
    const indexes = await Promise.all(sources.map(loadSubjectIndex));
    const categories = {};
    const questionCounts = {};
    indexes.forEach((index, i) => {
        const source = sources[i];
        const label = gradeRegistry[source.grade].shortLabel;
        Object.entries(index.categories).forEach(([category, info]) => {
            const key = `${source.key}:${category}`;
            categories[key] = {
                ...info,
                name: `${label} · ${info.name}`,
                source: { subjectKey: source.key, category }
            };
            questionCounts[key] = index.questionCounts[category];
        });
    });
    subject.data = { name: subject.name, icon: subject.icon, color: subject.color, categories, questionCounts };
    return subject.data;
}

async function loadCategoryQuestions(subject, category) {
    if (!subject.questionsCache[category]) {
        const source = subject.data?.categories[category]?.source;
        if (source) {
            const questions = await loadCategoryQuestions(subjectRegistry[source.subjectKey], source.category);
            subject.questionsCache[category] = questions;
            return questions;
        }
        const src = `./subjects/${subject.path}/${category}.js`;
        await loadScript(src);
        const questions = window[`__subjectData_${subject.path}_${category}`];
        if (!Array.isArray(questions)) {
            scriptLoads.delete(src);
            throw new Error(`Keine Fragen für ${subject.path}/${category}`);
        }
        // Older service-worker caches can still supply the original, unnumbered files offline.
        if (questions.every(question => !question.id)) {
            questions.forEach((question, index) => { question.id = `q${index + 1}`; });
        }
        subject.questionsCache[category] = questions;
    }
    return subject.questionsCache[category];
}

async function preloadGradeIndexData(grade) {
    const isMinecraft = currentSubject === MC_KEY;
    const subjectsToLoad = Object.values(subjectRegistry).filter(subject =>
        subject.path && (subject.grade === grade || (isMinecraft && isRealschule(subject.grade)))
    );
    await Promise.all(subjectsToLoad.map(subject => loadSubjectIndex(subject).catch(e => {
        console.warn(`[LernApp] Konnte Metadaten nicht laden: ${subject.path}`, e);
    })));
}
