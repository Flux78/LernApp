// ============================================
// LERNAPP - Dynamischer Script-Loader
// ============================================

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Script ${src} konnte nicht geladen werden`));
        document.head.appendChild(script);
    });
}

async function preloadGradeIndexData(grade) {
    const subjectsToLoad = Object.entries(subjectRegistry).filter(([, subject]) => subject.grade === grade);
    await Promise.all(subjectsToLoad.map(([key, subject]) => {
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
