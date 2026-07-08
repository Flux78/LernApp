// ============================================
// LERNAPP - Quiz-Logik
// ============================================

let currentQuestion = null;
let answered = false;
let hintTimer = null;

async function startCategorySession(categoryKey) {
    const registry = subjectRegistry[currentSubject];

    if (!registry.questionsCache[categoryKey]) {
        showQuestionLoading();
        try {
            const scriptPath = `./subjects/${registry.path}/${categoryKey}.js`;
            const varName = `__subjectData_${registry.path}_${categoryKey}`;
            await loadScript(scriptPath);
            registry.questionsCache[categoryKey] = window[varName];
        } catch (e) {
            console.error(`Fehler beim Laden der Kategorie "${categoryKey}":`, e);
            alert('Diese Kategorie konnte nicht geladen werden.');
            return;
        }
    }

    state.currentCategory = categoryKey;
    state.sessionCount = 0;
    showPanel('learn');
    nextQuestion();
}

async function startMixedSession() {
    const registry = subjectRegistry[currentSubject];
    const categoryKeys = Object.keys(registry.data.categories);

    const missingCategories = categoryKeys.filter(k => !registry.questionsCache[k]);

    if (missingCategories.length > 0) {
        showQuestionLoading();
        try {
            await Promise.all(missingCategories.map(catKey => {
                const varName = `__subjectData_${registry.path}_${catKey}`;
                return loadScript(`./subjects/${registry.path}/${catKey}.js`)
                    .then(() => { registry.questionsCache[catKey] = window[varName]; });
            }));
        } catch (e) {
            console.error('Fehler beim Laden der Kategorien für gemischten Modus:', e);
            alert('Einige Kategorien konnten nicht geladen werden.');
            return;
        }
    }

    state.currentCategory = null;
    state.sessionCount = 0;
    showPanel('learn');
    nextQuestion();
}

function endSession() {
    clearTimeout(hintTimer);
    state.currentCategory = null;
    state.difficultyFilter = null;
    state.sessionCount = 0;
    showPanel('dashboard');
    saveState();
}

function startDifficultySession(diff) {
    state.currentCategory = null;
    state.difficultyFilter = diff;
    state.sessionCount = 0;
    showPanel('learn');
    nextQuestion();
}

function skipQuestion() {
    nextQuestion();
}

function nextQuestion() {
    answered = false;
    document.getElementById('feedback-area').classList.remove('show');
    document.getElementById('next-btn').classList.add('hidden');

    const skipBtn = document.getElementById('skip-btn');
    if (skipBtn) {
        skipBtn.classList.toggle('hidden', !state.showSkipButton);
    }

    clearTimeout(hintTimer);

    state.sessionCount++;

    const registry = subjectRegistry[currentSubject];
    const subjData = currentSubjectData;

    if (!subjData || !registry.questionsCache || Object.keys(registry.questionsCache).length === 0) {
        console.error('Keine Fragen gefunden für:', currentSubject);
        document.getElementById('question-text').textContent = 'Fehler: Keine Fragen gefunden.';
        return;
    }

    let pool = [];

    if (state.currentCategory) {
        const questions = registry.questionsCache[state.currentCategory];
        if (questions && questions.length > 0) {
            questions.forEach((q, idx) => {
                pool.push({ category: state.currentCategory, index: idx, data: q });
            });
        }
    } else {
        Object.entries(registry.questionsCache || {}).forEach(([catKey, questions]) => {
            questions.forEach((q, idx) => {
                pool.push({ category: catKey, index: idx, data: q });
            });
        });
    }

    if (currentSubject === MC_KEY) {
        const unlockedIDs = state.unlockedIndices || [];
        pool = pool.filter(q => unlockedIDs.includes(`${q.category}:${q.index}`));

        if (pool.length === 0) {
            alert("Du hast noch keine Fragen für Minecraft freigeschaltet. Lerne erst in den anderen Fächern weiter!");
            endSession();
            return;
        }
    }

    if (pool.length === 0) return;

    if (state.difficultyFilter) {
        const filteredPool = pool.filter(q => {
            const stats = state.questionStats[q.category]?.[q.index] || { correct: 0, total: 0 };
            const diff = stats.difficulty ?? 1.0;

            switch (state.difficultyFilter) {
                case 'easy': return diff <= 0.5;
                case 'medium': return diff > 0.5 && diff < 1.5;
                case 'hard': return diff >= 1.5;
                case 'unplayed': return stats.total === 0;
                default: return true;
            }
        });

        if (filteredPool.length > 0) {
            pool = filteredPool;
        } else {
            console.warn(`Keine Fragen für Filter ${state.difficultyFilter} gefunden; verwende gesamten Pool.`);
        }
    }

    let questionObj;
    if (state.smartMode) {
        let weightedPool = [];
        pool.forEach(q => {
            const stats = state.questionStats[q.category]?.[q.index] || { correct: 0, total: 0 };
            const diff = stats.difficulty ?? 1.0;

            let weight = diff <= 0.0 ? 1
                      : diff <= 0.5 ? 3
                      : diff <= 1.0 ? 6
                      : diff <= 1.5 ? 10
                      : 15;

            if (state.lastDifficulty >= 1.5) {
                if (diff <= 0.5) weight *= 3;
                else if (diff >= 1.5) weight *= 0.5;
            }

            for (let i = 0; i < weight; i++) {
                weightedPool.push(q);
            }
        });
        questionObj = weightedPool.length > 0 ? weightedPool[Math.floor(Math.random() * weightedPool.length)] : null;
    } else {
        questionObj = pool[Math.floor(Math.random() * pool.length)];
    }

    if (!questionObj) {
        console.error('Keine Frage gefunden!');
        return;
    }

    currentQuestion = questionObj;
    renderQuestion();
}

function renderQuestion() {
    const data = currentQuestion.data;
    const subjData = currentSubjectData;
    const category = subjData.categories[currentQuestion.category];
    const subjectAbbr = subjectRegistry[currentSubject]?.abbr || '';

    let tagText = `[${subjectAbbr}] ${category.name}`;
    if (state.difficultyFilter) tagText += ` (Filter: ${state.difficultyFilter})`;

    document.getElementById('question-tag').textContent = tagText;
    document.getElementById('question-tag').style.background = category.color + '20';
    document.getElementById('question-tag').style.color = category.color;

    const progressFill = document.getElementById('session-progress-fill');
    if (progressFill) {
        const percent = Math.min((state.sessionCount / 10) * 100, 100);
        progressFill.style.width = `${percent}%`;
    }

    if (data.mode) {
        renderQuestionByMode(data, data.mode);
    } else {
        document.getElementById('question-text').textContent = data.question || data.de || 'Frage';

        const contextEl = document.getElementById('question-context');
        if (data.hint) {
            contextEl.innerHTML = `<div class="hint-icon" title="Hinweis anzeigen">💡</div><div class="hint-text">${data.hint}</div>`;
            contextEl.classList.remove('hidden');

            hintTimer = setTimeout(() => {
                const icon = contextEl.querySelector('.hint-icon');
                if (icon) icon.classList.add('wobble');
            }, 10000);
        } else {
            contextEl.classList.add('hidden');
        }

        const options = data.answers || [data.en];
        const correct = data.correct !== undefined ? data.answers[data.correct] : data.en;

        const grid = document.getElementById('options-grid');
        grid.innerHTML = '';

        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = opt;
            btn.onclick = () => checkAnswer(btn, opt, correct);
            grid.appendChild(btn);
        });
    }

    // A11y: Fokus auf erste Antwort-Option setzen
    const firstOption = document.getElementById('options-grid').querySelector('button');
    if (firstOption) firstOption.focus();
}

function renderQuestionByMode(data, mode) {
    let questionText = '';
    let answerOptions = data.answers || [];

    switch(mode) {
        case 'text_surgeon':
            questionText = `${data.question}\n\n📝 ${data.fullText}`;
            if (data.secondaryQuestion) questionText += `\n\n❓ ${data.secondaryQuestion}`;
            break;
        case 'question_hunter':
            questionText = `${data.question}\n\n📝 ${data.fullText || data.text}\n\nWelche Frage ergibt Sinn?`;
            answerOptions = data.possibleQuestions || data.answers;
            break;
        case 'info_jigsaw':
            questionText = `${data.question}\n\n📝 ${data.fullText}`;
            answerOptions = data.possibleAnswers || data.answers;
            break;
        case 'units_detective':
            questionText = `${data.question}\n\n📝 ${data.fullText}\n\n📏 ${data.unitInfo || ''}`;
            break;
        case 'question_clarity':
            questionText = `${data.question}\n\n📝 ${data.fullText}\n\nWelche Vereinfachung ist am besten?`;
            answerOptions = data.simplifiedVersions || data.answers;
            break;
        default:
            questionText = data.question;
    }

    const formattedQuestion = questionText
        .replace(/\n\n/g, '<div style="margin-bottom: 8px;"></div>')
        .replace(/ \| /g, '<div style="margin-bottom: 4px;"></div>');
    document.getElementById('question-text').innerHTML = formattedQuestion;

    const contextEl = document.getElementById('question-context');
    if (data.hint) {
        contextEl.innerHTML = `<div class="hint-icon" title="Hinweis anzeigen">💡</div><div class="hint-text">${data.hint}</div>`;
        contextEl.classList.remove('hidden');

        hintTimer = setTimeout(() => {
            const icon = contextEl.querySelector('.hint-icon');
            if (icon) icon.classList.add('wobble');
        }, 10000);
    } else {
        contextEl.classList.add('hidden');
    }

    const correct = data.correct !== undefined ? answerOptions[data.correct] : answerOptions[0];

    const grid = document.getElementById('options-grid');
    grid.innerHTML = '';

    answerOptions.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.onclick = () => checkAnswer(btn, opt, correct);
        grid.appendChild(btn);
    });

    // A11y: Fokus auf erste Antwort-Option
    const firstOption = grid.querySelector('button');
    if (firstOption) firstOption.focus();
}

function checkAnswer(el, selected, correct) {
    if (answered) return;
    answered = true;
    clearTimeout(hintTimer);

    const isCorrect = selected === correct;
    const fb = document.getElementById('feedback-area');
    const title = document.getElementById('feedback-title');
    const text = document.getElementById('feedback-text');

    const catStats = state.categories[currentQuestion.category] || { correct: 0, total: 0 };
    catStats.total = (catStats.total || 0) + 1;
    state.categories[currentQuestion.category] = catStats;

    state.total++;

    const registry = subjectRegistry[currentSubject];
    const qStats = registry.questionsCache[currentQuestion.category][currentQuestion.index].stats;
    if (qStats) {
        qStats.total++;
        if (isCorrect) qStats.correct++;
        if (isCorrect) {
            qStats.difficulty = Math.max(0, (qStats.difficulty ?? 1.0) - 0.5);
        } else {
            qStats.difficulty = Math.min(2, (qStats.difficulty ?? 1.0) + 0.5);
        }
    }
    state.lastDifficulty = qStats?.difficulty ?? 1.0;

    if (isCorrect) {
        catStats.correct = (catStats.correct || 0) + 1;
        state.correct++;
        state.streak++;

        const basePoints = 10;
        const streakBonus = Math.min(state.streak, 10);
        const points = basePoints + streakBonus;
        state.points += points;

        if (state.streak > state.maxStreak) state.maxStreak = state.streak;

        el.classList.add('correct');

        fb.className = 'feedback-area show correct';
        title.textContent = '✅ Richtig!';
        text.textContent = `+${points} Punkte (${basePoints} + ${streakBonus} Streak-Bonus)`;

        if (state.confetti) createConfetti();
    } else {
        el.classList.add('wrong');
        state.streak = 0;

        document.querySelectorAll('.option-btn').forEach(btn => {
            if (btn.textContent === correct) btn.classList.add('correct');
        });

        fb.className = 'feedback-area show wrong';
        title.textContent = '❌ Fast!';
        text.innerHTML = `Richtig: <strong>${correct}</strong>`;
    }

    document.querySelectorAll('.option-btn').forEach(b => b.classList.add('disabled'));
    document.getElementById('next-btn').classList.remove('hidden');
    const skipBtn = document.getElementById('skip-btn');
    if (skipBtn) skipBtn.classList.add('hidden');

    // A11y: Screenreader-Ansage und Fokus auf Weiter-Button
    let a11yMsg;
    if (isCorrect) {
        a11yMsg = `Richtig! ${points} Punkte.`;
    } else {
        a11yMsg = `Falsch. Die richtige Antwort ist: ${correct}.`;
    }
    if (typeof announceToScreenReader === 'function') announceToScreenReader(a11yMsg);
    setTimeout(() => {
        const nextBtn = document.getElementById('next-btn');
        if (nextBtn) nextBtn.focus();
    }, 100);

    updateStatsBar();
    saveState();
}

function showQuestionLoading() {
    const questionText = document.getElementById('question-text');
    if (questionText) {
        questionText.innerHTML = '<div class="loading-spinner"></div><p style="text-align:center;margin-top:10px;">Lade Fragen...</p>';
    }
    const grid = document.getElementById('options-grid');
    if (grid) {
        grid.innerHTML = '';
        for (let i = 0; i < 4; i++) {
            const btn = document.createElement('button');
            btn.className = 'option-btn skeleton';
            btn.textContent = '………';
            grid.appendChild(btn);
        }
    }
}
