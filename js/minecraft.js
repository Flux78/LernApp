// ============================================
// LERNAPP - Minecraft Belohnungssystem
// ============================================

function getMinecraftStatus() {
    if (!isRealschule(state.grade)) return { unlocked: true, unlockedCount: 999, percent: 100 };

    let totalOtherAnswers = 0;
    let anySubjectReachedTen = false;
    const totalPossibleMinecraft = getSubjectQuestionCount(subjectRegistry[MC_KEY]);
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

        totalPossibleOtherQuestions += subjectQuestionCount;
        totalOtherAnswers += sTotal;
        if (sTotal >= 10) anySubjectReachedTen = true;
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
        if (state.unlockedQuestionIds.length < unlockedCount) {
            let allPossibleKeys = [];
            const mcRegistry = subjectRegistry[MC_KEY];
            Object.entries(mcRegistry.questionsCache).forEach(([cat, list]) => {
                list.forEach(question => allPossibleKeys.push(`${cat}:${question.id}`));
            });

            let lockedKeys = allPossibleKeys.filter(k => !state.unlockedQuestionIds.includes(k));

            while (state.unlockedQuestionIds.length < unlockedCount && lockedKeys.length > 0) {
                const randIdx = Math.floor(Math.random() * lockedKeys.length);
                const pickedKey = lockedKeys.splice(randIdx, 1)[0];
                state.unlockedQuestionIds.push(pickedKey);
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
