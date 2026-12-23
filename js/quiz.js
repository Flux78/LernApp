// ============================================
// LERNAPP - Quiz-Logik
// ============================================

let currentQuestion = null;
let answered = false;

async function startCategorySession(categoryKey) {
    await startQuizSession(categoryKey, null);
}

async function startMixedSession() {
    await startQuizSession(null, null);
}

async function startQuizSession(category, difficulty) {
    const activeState = state;
    const registry = subjectRegistry[currentSubject];
    const categories = category && currentSubject !== MC_KEY ? [category] : Object.keys(registry.data.categories);
    if (categories.some(key => !registry.questionsCache[key])) {
        showQuestionLoading();
        try {
            await Promise.all(categories.map(key => loadCategoryQuestions(registry, key)));
        } catch (e) {
            console.error('Fehler beim Laden von Quizfragen:', e);
            if (state === activeState) showToast('Die Quizfragen konnten nicht geladen werden.', 'error', 5000);
            return;
        }
    }

    if (state !== activeState) return;
    if (currentSubject === MC_KEY) getMinecraftStatus();
    state.currentCategory = category;
    state.difficultyFilter = difficulty;
    state.sessionCount = 0;
    showPanel('learn');
    nextQuestion();
}

function endSession() {
    state.currentCategory = null;
    state.difficultyFilter = null;
    state.sessionCount = 0;
    showPanel('dashboard');
    document.getElementById('mixed-start-button').focus();
    saveState();
}

async function startDifficultySession(diff) {
    await startQuizSession(null, diff);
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
            questions.forEach(q => {
                pool.push({ category: state.currentCategory, data: q });
            });
        }
    } else {
        Object.entries(registry.questionsCache || {}).forEach(([catKey, questions]) => {
            questions.forEach(q => {
                pool.push({ category: catKey, data: q });
            });
        });
    }

    if (currentSubject === MC_KEY) {
        const unlockedIDs = new Set(state.unlockedQuestionIds);
        pool = pool.filter(q => unlockedIDs.has(`${q.category}:${q.data.id}`));

        if (pool.length === 0) {
            showToast('Du hast noch keine Fragen für Minecraft freigeschaltet. Lerne erst in den anderen Fächern weiter!', 'warning');
            endSession();
            return;
        }
    }

    if (pool.length === 0) return;

    if (state.difficultyFilter) {
        const filteredPool = pool.filter(q => {
            const stats = getQuestionStats(q.category, q.data);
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

    let questionObj = null;
    if (state.smartMode) {
        let totalWeight = 0;
        const weights = pool.map(q => {
            const stats = getQuestionStats(q.category, q.data);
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
            totalWeight += weight;
            return weight;
        });
        if (totalWeight > 0) {
            let pick = Math.random() * totalWeight;
            for (let i = 0; i < pool.length; i++) {
                pick -= weights[i];
                if (pick <= 0) {
                    questionObj = pool[i];
                    break;
                }
            }
            questionObj ??= pool[pool.length - 1];
        }
    } else {
        questionObj = pool[Math.floor(Math.random() * pool.length)];
    }

    if (!questionObj) {
        console.error('Keine Frage gefunden!');
        return;
    }

    currentQuestion = questionObj;
    renderQuestion();
    document.getElementById('learn').scrollIntoView({ block: 'start' });
}

function renderQuestion() {
    const data = currentQuestion.data;
    const subjData = currentSubjectData;
    const category = subjData.categories[currentQuestion.category];
    const subjectAbbr = subjectRegistry[currentSubject]?.abbr || '';

    let tagText = `[${subjectAbbr}] ${category.name}`;
    if (state.difficultyFilter) tagText += ` (Filter: ${state.difficultyFilter})`;

    document.getElementById('question-tag').textContent = tagText;

    const progressFill = document.getElementById('session-progress-fill');
    const percent = Math.min(state.sessionCount * 10, 100);
    progressFill.style.width = `${percent}%`;
    progressFill.parentElement.setAttribute('aria-valuenow', percent);
    const progressText = document.getElementById('session-progress-text');
    if (progressText) {
        progressText.textContent = `Frage ${state.sessionCount}`;
    }

    const hint = document.getElementById('question-context');
    hint.open = false;
    hint.hidden = !data.hint;
    const hintText = document.getElementById('hint-text');
    if (currentSubject === MATH_BASICS_KEY) {
        renderMathText(hintText, data.hint || '');
    } else {
        hintText.textContent = data.hint || '';
    }

    if (data.mode) {
        renderQuestionByMode(data, data.mode);
    } else {
        const questionText = document.getElementById('question-text');
        const prompt = data.question || data.de || 'Frage';
        if (currentSubject === MATH_BASICS_KEY) {
            renderMathText(questionText, prompt);
        } else {
            questionText.textContent = prompt;
        }

        renderAnswerOptions(data.answers || [data.en], data.correct ?? 0);
    }

    document.getElementById('question-text').focus({ preventScroll: true });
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

    const questionElement = document.getElementById('question-text');
    const formatted = questionText.replace(/ \| /g, '\n');
    if (currentSubject === MATH_BASICS_KEY) {
        renderMathText(questionElement, formatted);
    } else {
        questionElement.textContent = formatted;
    }

    renderAnswerOptions(answerOptions, data.correct ?? 0);
}

function renderMathText(container, text) {
    const mathNamespace = 'http://www.w3.org/1998/Math/MathML';
    const mathNode = (tag, content = '') => {
        const node = document.createElementNS(mathNamespace, tag);
        node.textContent = content;
        return node;
    };
    // Match numeric fractions and mixed numbers, keeping a leading sign outside the fraction.
    const fractions = /(?<![\p{L}\d/])([−-]?)(?:(\d+)[ \u00a0]+)?(\d+)\/(\d+)(?![\p{L}\d/])/gu;
    const fragment = document.createDocumentFragment();
    let end = 0;
    for (const { 0: source, 1: sign, 2: whole, 3: numerator, 4: denominator, index } of text.matchAll(fractions)) {
        fragment.append(text.slice(end, index));
        const math = mathNode('math');
        const row = mathNode('mrow');
        if (sign) row.append(mathNode('mo', '−'));
        if (whole) {
            const space = mathNode('mspace');
            space.setAttribute('width', '0.15em');
            row.append(mathNode('mn', whole), space);
        }
        const fraction = mathNode('mfrac');
        fraction.append(mathNode('mn', numerator), mathNode('mn', denominator));
        row.append(fraction);
        math.append(row);
        fragment.append(math);
        end = index + source.length;
    }
    fragment.append(text.slice(end));
    container.replaceChildren(fragment);
}

function renderAnswerOptions(options, correctIndex) {
    // Older questions can refer to the original positions, e.g. “Beide (A und B)”.
    const shuffled = options.map(option => option.replace(/^Beide \(([A-D]) und ([A-D])\)$/,
        (_, first, second) => `Beide: ${options['ABCD'.indexOf(first)]} und ${options['ABCD'.indexOf(second)]}`));
    const correct = shuffled[correctIndex];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const grid = document.getElementById('options-grid');
    grid.innerHTML = '';
    const useTwoColumns = shuffled.length === 4 && shuffled.every(opt => opt.length <= 55);
    grid.classList.toggle('two-col', useTwoColumns);

    shuffled.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.dataset.answer = opt;

        if (index < 4) {
            const keyHint = document.createElement('span');
            keyHint.className = 'kb-hint option-kb-hint';
            keyHint.setAttribute('aria-hidden', 'true');
            keyHint.textContent = `${index + 1}`;
            btn.appendChild(keyHint);
        }

        const label = document.createElement('span');
        label.className = 'option-label';
        if (currentSubject === MATH_BASICS_KEY) {
            renderMathText(label, opt);
        } else {
            label.textContent = opt;
        }
        btn.appendChild(label);
        btn.onclick = () => checkAnswer(btn, opt, correct);
        grid.appendChild(btn);
    });
}

function checkAnswer(el, selected, correct) {
    if (answered || !currentQuestion) return;
    answered = true;

    const isCorrect = selected === correct;
    const fb = document.getElementById('feedback-area');
    const title = document.getElementById('feedback-title');
    const text = document.getElementById('feedback-text');

    const catStats = state.categories[currentQuestion.category] || { correct: 0, total: 0 };
    catStats.total = (catStats.total || 0) + 1;
    state.categories[currentQuestion.category] = catStats;

    state.total++;

    const { category, data: question } = currentQuestion;
    const qStats = { ...getQuestionStats(category, question) };
    qStats.total++;
    if (isCorrect) qStats.correct++;
    const difficulty = qStats.difficulty ?? 1.0;
    qStats.difficulty = isCorrect ? Math.max(0, difficulty - 0.5) : Math.min(2, difficulty + 0.5);
    state.questionStats[category] ??= {};
    state.questionStats[category][question.id] = qStats;
    state.lastDifficulty = qStats.difficulty;

    let a11yMsg;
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
        a11yMsg = `Richtig! ${points} Punkte.`;

        if (state.confetti) createConfetti();
    } else {
        el.classList.add('wrong');
        state.streak = 0;

        document.querySelectorAll('.option-btn').forEach(btn => {
            if (btn.dataset.answer === correct) btn.classList.add('correct');
        });

        fb.className = 'feedback-area show wrong';
        title.textContent = '❌ Fast!';
        const solution = document.createElement('strong');
        if (currentSubject === MATH_BASICS_KEY) {
            renderMathText(solution, correct);
        } else {
            solution.textContent = correct;
        }
        text.replaceChildren('Richtig: ', solution);
        a11yMsg = `Falsch. Die richtige Antwort ist: ${correct}.`;
    }

    document.querySelectorAll('.option-btn').forEach(button => { button.disabled = true; });
    const nextBtn = document.getElementById('next-btn');
    nextBtn.classList.remove('hidden');
    const skipBtn = document.getElementById('skip-btn');
    if (skipBtn) skipBtn.classList.add('hidden');

    // A11y: Screenreader-Ansage, Feedback sichtbar machen und Fokus auf Weiter-Button
    if (typeof announceToScreenReader === 'function') announceToScreenReader(a11yMsg);
    if (fb && typeof fb.scrollIntoView === 'function') {
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    nextBtn.focus({ preventScroll: true });

    updateStatsBar();
    saveState();
}

function showQuestionLoading() {
    const questionText = document.getElementById('question-text');
    if (questionText) {
        questionText.innerHTML = '<div class="loading-spinner"></div><p class="question-loading-text">Lade Fragen...</p>';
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
