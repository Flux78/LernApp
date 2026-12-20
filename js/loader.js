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

async function loadCategoryQuestions(subject, category) {
    if (!subject.questionsCache[category]) {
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
        subject.grade === grade || (isMinecraft && isRealschule(subject.grade))
    );
    await Promise.all(subjectsToLoad.map(subject => {
        if (subject.data) return Promise.resolve();
        const scriptPath = `./subjects/${subject.path}/index.js`;
        const varName = `__subjectData_${subject.path}_index`;
        return loadScript(scriptPath)
            .then(() => { subject.data = window[varName]; })
            .catch(e => {
                console.warn(`[LernApp] Konnte Metadaten nicht laden: ${subject.path}`, e);
            });
    }));
}
