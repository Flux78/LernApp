// ============================================
// LERNAPP - HAUPTANWENDUNG
// Alle Module (js/*.js) werden vorher geladen
// ============================================

// ======================= FACH-UMSCHALTUNG =======================

async function switchSubject(subjectKey, grade = subjectKey === MC_KEY ? state.grade : subjectRegistry[subjectKey]?.grade) {
    if (!Object.hasOwn(subjectRegistry, subjectKey) || !Object.hasOwn(gradeRegistry, grade)
        || (subjectKey === MC_KEY && !isRealschule(grade))) {
        console.error("Fach nicht in Registry:", subjectKey);
        return;
    }

    saveState();

    currentSubject = subjectKey;
    currentSubjectData = null;
    currentQuestion = null;
    clearTimeout(hintTimer);

    localStorage.setItem('lernapp_currentSubject', currentSubject);
    localStorage.setItem('lernapp_grade', grade);

    const loading = loadState();
    const activeState = state;
    await loading;
    if (activeState !== state) return;

    updateSubjectUI();
    updateSchoolSelector();
    updateTabVisibility();
    updateStatsBar();
    updateSettingsUI();
    showPanel('dashboard');
}

// ======================= DASHBOARD =======================

function renderDashboard() {
    const grid = document.getElementById('category-grid');
    if (!grid) return;

    grid.classList.remove('animate-fade-in');
    void grid.offsetWidth;
    grid.classList.add('animate-fade-in');

    const subjData = currentSubjectData;
    if (!subjData || !subjData.categories) {
        console.error('Keine Kategorien gefunden für:', currentSubject);
        grid.innerHTML = '<p style="text-align: center; color: var(--error);">Fehler: Keine Kategorien gefunden.</p>';
        return;
    }

    const subjectAbbr = subjectRegistry[currentSubject]?.abbr || '';
    grid.innerHTML = '';

    let unlockedPerCategory = {};
    if (currentSubject === MC_KEY) {
        state.unlockedQuestionIds.forEach(id => {
            const [cat] = id.split(':');
            unlockedPerCategory[cat] = (unlockedPerCategory[cat] || 0) + 1;
        });
    }

    if (currentSubject === MC_KEY) {
        const status = getMinecraftStatus();
        const progressCard = document.createElement('div');
        progressCard.style.cssText = "grid-column: 1 / -1; background: var(--card-bg); padding: 20px; border-radius: 12px; margin-bottom: 10px; border: 2px solid #4e7d1d; text-align: center;";
        progressCard.innerHTML = `
            <div style="font-weight: bold; color: #4e7d1d; margin-bottom: 10px; font-size: 1.1em;">⛏️ Minecraft Belohnungs-System</div>
            <div style="font-size: 1.3em; font-weight: bold; margin-bottom: 5px;">${status.unlockedCount} / ${status.totalPossible} Fragen freigeschaltet</div>
            <div class="progress-bar" style="height: 12px; background: #2c3e50;">
                <div class="progress-fill high" style="width: ${status.percent}%; background: #4e7d1d;"></div>
            </div>
            <div style="font-size: 0.85em; margin-top: 10px; opacity: 0.8;">
                ${Number.isFinite(status.questionsPerUnlock) && status.questionsPerUnlock > 0
                    ? `Du erhältst 1 neue Minecraft-Frage für je ${Math.floor(status.questionsPerUnlock)} beantwortete Fragen in den Schulfächern!<br>`
                    : 'Die benötigte Anzahl beantworteter Fragen wird berechnet, sobald die Schulfächer geladen sind.<br>'}
                (Aktueller Bonus: +${status.unlockedCount} Fragen)
            </div>
        `;
        grid.appendChild(progressCard);
    }

    // 1. Gemischter Modus Karte
    const mixedCard = document.createElement('div');
    mixedCard.className = 'tense-card prominent-card';
    mixedCard.style.borderLeft = '4px solid var(--primary-color)';
    mixedCard.style.background = 'rgba(var(--primary-rgb), 0.05)';
    const mixedDescription = currentSubject === LATIN_RECAP_KEY
        ? `Alle ${getSubjectQuestionCount(subjectRegistry[currentSubject])} Lateinfragen klassenübergreifend üben`
        : 'Alle Themen durcheinander üben';
    mixedCard.innerHTML = `
        <div class="vocab-icon">🎲</div>
        <h3>[${subjectAbbr}] Gemischt</h3>
        <div class="tense-desc">${mixedDescription}</div>
        <div class="progress-section">
            <div class="progress-header"><span>Bereit für alles?</span></div>
            <div class="progress-bar"><div class="progress-fill high" style="width: 100%"></div></div>
        </div>
    `;
    mixedCard.onclick = () => startMixedSession();
    grid.appendChild(mixedCard);

    // 2. Textaufgaben-Verstehen Karte
    if (subjData.categories.textaufgaben_verstehen) {
        const textAufgabenData = subjData.categories.textaufgaben_verstehen;
        const textStats = state.categories.textaufgaben_verstehen || { correct: 0, total: 0 };
        const textRate = textStats.total > 0 ? Math.round(textStats.correct / textStats.total * 100) : 0;

        const textTotalAvail = (subjData.questionCounts && subjData.questionCounts.textaufgaben_verstehen)
            ? subjData.questionCounts.textaufgaben_verstehen : 0;

        let textAccuracyClass = 'low';
        let textBadgeClass = 'neutral';
        let textBadgeText = 'Neu';

        if (textStats.total >= 5) {
            if (textRate >= 80) { textAccuracyClass = 'high'; textBadgeClass = 'mastered'; textBadgeText = 'Meister!'; }
            else if (textRate >= 60) { textAccuracyClass = 'mid'; textBadgeClass = 'neutral'; textBadgeText = 'OK'; }
            else { textAccuracyClass = 'low'; textBadgeClass = 'practice'; textBadgeText = 'Üben!'; }
        }

        const textCard = document.createElement('div');
        textCard.className = 'tense-card prominent-card';
        textCard.style.borderLeft = `4px solid ${textAufgabenData.color}`;
        textCard.innerHTML = `
            <div class="vocab-icon" style="font-size: 1.8em;">${textAufgabenData.icon}</div>
            <h3>[${subjectAbbr}] ${textAufgabenData.name}</h3>
            <div class="tense-desc">${textAufgabenData.desc}</div>
            <div class="progress-section">
                <div class="progress-header"><span>Genauigkeit</span><span>${textRate}%</span></div>
                <div class="progress-bar"><div class="progress-fill ${textAccuracyClass}" style="width: ${textRate}%"></div></div>
            </div>
            <div class="tense-stats" style="margin-top: 10px;">
                <div class="tense-accuracy ${textAccuracyClass}">${textStats.correct}/${textStats.total} (${textTotalAvail})</div>
                <div class="tense-badge ${textBadgeClass}">${textBadgeText}</div>
            </div>
        `;
        textCard.onclick = () => startCategorySession('textaufgaben_verstehen');
        grid.appendChild(textCard);
    }

    // 3. Kategorien
    Object.entries(subjData.categories).forEach(([key, category]) => {
        if (key === 'textaufgaben_verstehen') return;

        const stats = state.categories[key] || { correct: 0, total: 0 };
        const totalAvail = (subjData.questionCounts && subjData.questionCounts[key])
            ? subjData.questionCounts[key] : 0;
        const rate = stats.total > 0 ? Math.round(stats.correct / stats.total * 100) : 0;

        let accuracyClass = 'low';
        let badgeClass = 'neutral';
        let badgeText = 'Neu';

        if (stats.total >= 5) {
            if (rate >= 80) { accuracyClass = 'high'; badgeClass = 'mastered'; badgeText = 'Meister!'; }
            else if (rate >= 60) { accuracyClass = 'mid'; badgeClass = 'neutral'; badgeText = 'OK'; }
            else { accuracyClass = 'low'; badgeClass = 'practice'; badgeText = 'Üben!'; }
        }

        const unlockedInThisCat = unlockedPerCategory[key] || 0;
        const isCategoryLocked = currentSubject === MC_KEY && unlockedInThisCat === 0;

        const card = document.createElement('div');
        card.className = 'tense-card';
        if (isCategoryLocked) {
            card.style.opacity = '0.6';
            card.style.filter = 'grayscale(0.5)';
            card.title = "Noch keine Fragen in dieser Kategorie freigeschaltet.";
        }
        card.style.borderLeft = `4px solid ${category.color}`;

        let unlockedDisplay = "";
        if (currentSubject === MC_KEY) {
            const catQuestionCount = (subjData.questionCounts && subjData.questionCounts[key]) ? subjData.questionCounts[key] : 0;
            unlockedDisplay = `<div style="font-size: 0.85em; margin-bottom: 8px; font-weight: bold; color: ${isCategoryLocked ? 'var(--text-color)' : 'var(--success)'}">
                ${isCategoryLocked ? '🔒 Noch gesperrt' : `🔓 Freigeschaltet: ${unlockedInThisCat} / ${catQuestionCount}`}
            </div>`;
        }

        card.innerHTML = `
            <div class="vocab-icon">${category.icon}</div>
            <h3>[${subjectAbbr}] ${category.name}</h3>
            <div class="tense-desc">${category.desc}</div>
            ${unlockedDisplay}
            <div class="progress-section">
                <div class="progress-header"><span>Genauigkeit</span><span>${rate}%</span></div>
                <div class="progress-bar"><div class="progress-fill ${accuracyClass}" style="width: ${rate}%"></div></div>
            </div>
            <div class="tense-stats" style="margin-top: 10px;">
                <div class="tense-accuracy ${accuracyClass}">${stats.correct}/${stats.total} (${totalAvail})</div>
                <div class="tense-badge ${badgeClass}">${badgeText}</div>
            </div>
        `;
        card.onclick = () => {
            if (isCategoryLocked) {
                alert("Lerne erst in anderen Fächern weiter, um Fragen in dieser Minecraft-Kategorie freizuschalten!");
                return;
            }
            startCategorySession(key);
        };
        grid.appendChild(card);
    });

    updateStatsBar();
}

// ======================= STATS =======================

function getGradeSummary(grade) {
    let summary = { points: 0, correct: 0, total: 0, subjectsPlayed: 0, subjectsMastered: 0, totalSubjects: 0 };
    Object.entries(subjectRegistry).forEach(([key, subject]) => {
        if (subject.grade === grade) {
            if (subject.excludeFromStats) return;
            summary.totalSubjects++;
            let data = null;

            if (key === currentSubject) {
                data = state;
            } else {
                const saved = localStorage.getItem(`lernapp_${key}`);
                if (saved) {
                    try { data = JSON.parse(saved); } catch(e) {}
                }
            }

            if (data && data.total > 0) {
                summary.points += data.points || 0;
                summary.correct += data.correct || 0;
                summary.total += data.total || 0;
                summary.subjectsPlayed++;

                const rate = data.correct / data.total;
                if (rate >= 0.8 && data.total >= 10) {
                    summary.subjectsMastered++;
                }
            }
        }
    });
    summary.isMastered = summary.subjectsMastered === summary.totalSubjects && summary.totalSubjects > 0;
    return summary;
}

async function renderStats() {
    const container = document.getElementById('stats-content');
    if (!container) return;

    const subjData = currentSubjectData;
    if (!subjData || !subjData.categories) {
        container.innerHTML = '<p style="text-align: center; color: var(--error);">Fehler: Keine Daten gefunden.</p>';
        return;
    }

    const activeState = state;
    const statsRegistry = subjectRegistry[currentSubject];
    const attemptedCategories = Object.keys(subjData.categories).filter(key =>
        Object.values(state.questionStats[key] || {}).some(stats => stats.total > 0)
    );
    await Promise.allSettled(attemptedCategories.map(key => loadCategoryQuestions(statsRegistry, key)));
    if (state !== activeState || !document.getElementById('stats').classList.contains('active')) return;

    const rate = state.total > 0 ? Math.round(state.correct / state.total * 100) : 0;
    const currentGradeSummary = getGradeSummary(state.grade);

    let dist = { easy: 0, medium: 0, hard: 0, unplayed: 0, totalCount: 0 };

    Object.keys(subjData.categories).forEach(catKey => {
        const questions = statsRegistry.questionsCache[catKey];
        const count = questions?.length ?? subjData.questionCounts?.[catKey] ?? 0;
        const stats = questions ? questions.map(q => getQuestionStats(catKey, q)) : Object.values(state.questionStats[catKey] || {});
        dist.totalCount += count;
        let attempted = 0;
        stats.forEach(qStats => {
            if (qStats.total === 0) return;
            const diff = qStats.difficulty ?? 1.0;

            attempted++;
            if (diff <= 0.5) {
                dist.easy++;
            } else if (diff < 1.5) {
                dist.medium++;
            } else {
                dist.hard++;
            }
        });
        dist.unplayed += Math.max(0, count - attempted);
    });

    let allAttemptedQuestions = [];
    Object.entries(statsRegistry.questionsCache).forEach(([catKey, questions]) => {
        questions.forEach(q => {
            const qStat = getQuestionStats(catKey, q);
            if (qStat.total > 0) {
                allAttemptedQuestions.push({
                    text: q.question || q.de || 'Frage',
                    catName: subjData.categories[catKey].name,
                    correct: qStat.correct,
                    total: qStat.total,
                    rate: (qStat.correct / qStat.total) * 100
                });
            }
        });
    });

    const problemQuestions = allAttemptedQuestions
        .sort((a, b) => a.rate - b.rate || b.total - a.total)
        .slice(0, 5);

    const getPerc = (val) => dist.totalCount ? (val / dist.totalCount * 100).toFixed(1) : 0;
    const grade = gradeRegistry[state.grade];
    const isRealschuleGrade = isRealschule(state.grade);
    const gradeColor = isRealschuleGrade ? 'var(--success)' : 'var(--secondary-color)';

    let html = `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 25px;">
            <div class="stat-card ${currentGradeSummary.isMastered ? 'mastery-glow' : ''}" style="border-top: 4px solid ${gradeColor}; text-align: left; padding: 15px; position: relative;">
                ${currentGradeSummary.isMastered ? '<div style="position: absolute; top: -10px; right: -10px; font-size: 1.5em;">👑</div>' : ''}
                <div style="font-weight: bold; margin-bottom: 5px; opacity: 0.7; font-size: 0.85em;">
                    ${isRealschuleGrade ? '📚' : '🎓'} ${grade.label} ${currentGradeSummary.isMastered ? `<span style="color: ${gradeColor}">- GEMEISTERT!</span>` : ''}
                </div>
                <div style="font-size: 1.5em; color: var(--primary-color); font-weight: bold;">${currentGradeSummary.points} <span style="font-size: 0.6em; opacity: 0.6; font-weight: normal;">Punkte</span></div>
                <div style="font-size: 0.85em; margin-top: 5px;">Richtig: <strong>${currentGradeSummary.correct}</strong> / ${currentGradeSummary.total}</div>
                <div style="font-size: 0.75em; opacity: 0.6;">Meister-Fächer: ${currentGradeSummary.subjectsMastered} / ${currentGradeSummary.totalSubjects}</div>
            </div>
        </div>

        <h3 style="margin: 25px 0 15px;">🏆 Erfolge</h3>
        <div id="badges-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; margin-bottom: 30px;"></div>

        <h3 style="margin-bottom: 15px; border-bottom: 1px solid var(--border-color); padding-bottom: 5px;">Details: ${subjData.name}</h3>

        <div class="stat-card" style="margin-bottom: 20px;">
            <div style="font-size: 1.2em; margin-bottom: 10px;">📊 Gesamtbilanz - ${subjData.name}</div>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px;">
                <div><div style="font-size: 1.5em; font-weight: bold; color: var(--primary-color)">${state.total}</div><div style="font-size: 0.85em; color: var(--text-light)">Antworten</div></div>
                <div><div style="font-size: 1.5em; font-weight: bold; color: var(--success)">${state.correct}</div><div style="font-size: 0.85em; color: var(--text-light)">Richtig</div></div>
                <div><div style="font-size: 1.5em; font-weight: bold; color: var(--warning)">${rate}%</div><div style="font-size: 0.85em; color: var(--text-light)">Quote</div></div>
            </div>

            <div class="dist-container">
                <div style="font-size: 0.9em; margin-bottom: 10px; font-weight: bold;">Fragen-Verteilung</div>
                <div class="dist-bar">
                    <div class="dist-segment hard" style="width: ${getPerc(dist.hard)}%" title="Schwer üben" onclick="startDifficultySession('hard')"></div>
                    <div class="dist-segment medium" style="width: ${getPerc(dist.medium)}%" title="Mittel üben" onclick="startDifficultySession('medium')"></div>
                    <div class="dist-segment easy" style="width: ${getPerc(dist.easy)}%" title="Leicht üben" onclick="startDifficultySession('easy')"></div>
                    <div class="dist-segment unplayed" style="width: ${getPerc(dist.unplayed)}%" title="Neue Fragen üben" onclick="startDifficultySession('unplayed')"></div>
                </div>
                <div class="dist-legend">
                    <div class="dist-legend-item"><span class="dot" style="background: var(--error)"></span><span>Schwer (≥ 1.5): ${dist.hard}</span></div>
                    <div class="dist-legend-item"><span class="dot" style="background: var(--warning)"></span><span>Mittel (0.5–1.5): ${dist.medium}</span></div>
                    <div class="dist-legend-item"><span class="dot" style="background: var(--success)"></span><span>Leicht (≤ 0.5): ${dist.easy}</span></div>
                    <div class="dist-legend-item"><span class="dot" style="background: #94a3b8"></span><span>Neu (0 Versuche): ${dist.unplayed}</span></div>
                </div>
            </div>
        </div>`;

    if (problemQuestions.length > 0) {
        html += `
            <h3 style="margin: 25px 0 15px;">⚠️ Top 5 Problemfragen</h3>
            <div class="stat-card" style="padding: 10px; margin-bottom: 20px;">
                <div style="display: flex; flex-direction: column; gap: 8px;">
                    ${problemQuestions.map(q => `
                        <div style="padding: 10px; background: rgba(var(--error-rgb), 0.05); border-radius: 8px; border-left: 3px solid var(--error); display: flex; justify-content: space-between; align-items: center; gap: 10px;">
                            <div style="flex: 1; text-align: left;">
                                <div style="font-size: 0.9em; font-weight: bold;">${q.text}</div>
                                <div style="font-size: 0.75em; opacity: 0.7;">Kategorie: ${q.catName}</div>
                            </div>
                            <div style="text-align: right; min-width: 80px;">
                                <div style="font-weight: bold; color: var(--error);">${Math.round(q.rate)}%</div>
                                <div style="font-size: 0.7em; opacity: 0.6;">(${q.correct}/${q.total} richtig)</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>`;
    }

    html += '<h3 style="margin: 25px 0 15px;">Nach Kategorie</h3>';

    Object.entries(subjData.categories).forEach(([key, category]) => {
        const stats = state.categories[key] || { correct: 0, total: 0 };
        const cRate = stats.total > 0 ? Math.round(stats.correct / stats.total * 100) : 0;
        const categoryTotalQuestions = statsRegistry.questionsCache[key]?.length ?? subjData.questionCounts?.[key] ?? 0;

        html += `
            <div style="background: var(--card-hover); padding: 15px; border-radius: 12px; margin-bottom: 12px; border-left: 4px solid ${category.color}">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <div><strong>${category.name}</strong></div>
                    <span style="color: ${category.color}; font-weight: bold;">${cRate}%</span>
                </div>
                <div style="font-size: 0.85em; color: var(--text-light);">${stats.correct}/${stats.total} von ${categoryTotalQuestions} verfügbar</div>
            </div>`;
    });

    html += `
        <div style="margin-top: 40px; padding: 20px; border-top: 1px solid var(--border-color); font-size: 0.85em; text-align: left; line-height: 1.6; opacity: 0.9;">
            <h3 style="margin-bottom: 10px;">📩 Kontakt & Datenschutz</h3>
            <p><strong>Kontakt</strong><br>Bei Fragen oder Anregungen wende dich an:<br>Alias: Flux78<br>E-Mail: <a href="mailto:flux78.ferry499@silomails.com" style="color: var(--primary-color);">flux78.ferry499@silomails.com</a></p>
            <p style="margin-top: 15px;"><strong>Datenschutzerklärung</strong><br>Diese Anwendung ist eine rein clientseitige Web-App. Es werden <strong>keine personenbezogenen Daten auf einem Server gespeichert oder erhoben</strong>. Sämtliche Lernfortschritte, Statistiken und Einstellungen werden ausschließlich lokal in deinem Browser (Web Storage) gespeichert.</p>
            <p><strong>Zweck der Datenspeicherung</strong><br>Die lokale Speicherung dient einzig dem Zweck, deinen Lernstand (Punkte, Badges, beantwortete Fragen) über verschiedene Sitzungen hinweg zu erhalten und das adaptive Lernen ("Smart Mode") zu ermöglichen.</p>
            <p><strong>Zustimmung</strong><br>Durch die Nutzung dieser App erklärst du dich mit der lokalen Speicherung deiner Lernfortschritte einverstanden. Du kannst diese Daten jederzeit in den Einstellungen über "Fortschritt zurücksetzen" löschen.</p>
            <div style="margin-top: 20px; font-size: 0.8em; opacity: 0.7; text-align: center;">
                <p>Schulische Inhalte orientieren sich am bayerischen <a href="https://www.lehrplanplus.bayern.de/" style="color: var(--primary-color);">LehrplanPLUS</a>.<br>Hintergrundbilder von <a href="https://unsplash.com" target="_blank" style="color: var(--primary-color);">Unsplash</a>.<br>Keine Gewähr für die Richtigkeit der Inhalte.</p>
            </div>
        </div>`;

    container.innerHTML = html;
    renderBadges();
}

// ======================= RESET =======================

function resetProgressUI() {
    if (confirm('Wirklich alle Fortschritte in diesem Fach löschen? Das kann nicht rückgängig gemacht werden.')) {
        resetProgress();
        updateStatsBar();
        renderDashboard();
        alert('Fortschritt zurückgesetzt!');
    }
}

// ======================= INIT =======================

async function init() {
    try {
        await loadState();
    } catch(e) {
        console.error('[LernApp] Fehler in loadState():', e);
    }
    injectMobileStyles();

    renderSchoolSelector();
    updateSubjectUI();
    updateSchoolSelector();
    updateTabVisibility();
    updateStatsBar();
    renderDashboard();

    document.querySelectorAll('#toggle-smart, #toggle-smart2').forEach(t => {
        t.classList.toggle('active', state.smartMode);
    });
    const confBtn = document.getElementById('toggle-confetti');
    if (confBtn) confBtn.classList.toggle('active', state.confetti);
    const skipTgl = document.getElementById('toggle-skip');
    if (skipTgl) skipTgl.classList.toggle('active', state.showSkipButton);
    updateSettingsUI();

    applyTheme();

    if (typeof setupA11yKeyboardNav === 'function') setupA11yKeyboardNav();
}

// ======================= START =======================

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
