// ============================================
// LERNAPP - Minecraft Belohnungssystem
// ============================================

function getMinecraftStatus() {
    if (!isRealschule(state.grade)) return { unlocked: true, unlockedCount: 999, percent: 100 };

    let totalOtherAnswers = 0;
    let anySubjectReachedTen = false;
    let totalPossibleMinecraft = 0;
    let totalPossibleOtherQuestions = 0;

    Object.entries(subjectRegistry).forEach(([key, subject]) => {
        if (!isRealschule(subject.grade) || key === MC_KEY || subject.excludeFromMinecraft) return;

        let sTotal = 0;
        if (key === currentSubject) {
            sTotal = state.total;
        } else {
            const saved = localStorage.getItem(`lernapp_${key}`);
            if (saved) {
                try { const parsed = JSON.parse(saved); sTotal = parsed.total || 0; } catch(e) {}
            }
        }

        const subjectQuestionCount = getSubjectQuestionCount(subject);

        if (key === MC_KEY) {
            totalPossibleMinecraft = subjectQuestionCount;
        } else {
            totalPossibleOtherQuestions += subjectQuestionCount;
            totalOtherAnswers += sTotal;
            if (sTotal >= 10) anySubjectReachedTen = true;
        }
    });

    const questionsPerUnlock = (totalPossibleMinecraft > 0 && totalPossibleOtherQuestions > 0)
        ? (totalPossibleOtherQuestions / totalPossibleMinecraft)
        : Infinity;
    let unlockedCount = 0;
    if (Number.isFinite(questionsPerUnlock) && questionsPerUnlock > 0) {
        unlockedCount = Math.floor(totalOtherAnswers / questionsPerUnlock);
    }
    unlockedCount = Math.min(unlockedCount, totalPossibleMinecraft);

    if (currentSubject === MC_KEY) {
        if (!state.unlockedIndices) state.unlockedIndices = [];

        if (state.unlockedIndices.length < unlockedCount) {
            let allPossibleKeys = [];
            const mcRegistry = subjectRegistry[MC_KEY];
            Object.entries(mcRegistry.questionsCache).forEach(([cat, list]) => {
                list.forEach((_, idx) => allPossibleKeys.push(`${cat}:${idx}`));
            });

            let lockedKeys = allPossibleKeys.filter(k => !state.unlockedIndices.includes(k));

            while (state.unlockedIndices.length < unlockedCount && lockedKeys.length > 0) {
                const randIdx = Math.floor(Math.random() * lockedKeys.length);
                const pickedKey = lockedKeys.splice(randIdx, 1)[0];
                state.unlockedIndices.push(pickedKey);
            }
            saveState();
        }
    }

    return {
        unlocked: anySubjectReachedTen,
        unlockedCount: unlockedCount,
        totalPossible: totalPossibleMinecraft,
        percent: totalPossibleMinecraft > 0 ? Math.min(100, Math.round((unlockedCount / totalPossibleMinecraft) * 100)) : 0,
        questionsPerUnlock: questionsPerUnlock
    };
}
