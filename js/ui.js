// ============================================
// LERNAPP - UI-Funktionen
// ============================================

function showPanel(id) {
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    const target = document.getElementById(id);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-tab[role="tab"]').forEach(tab => {
        const isActive = tab.dataset.panel === id;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive);
    });

    if (id === 'dashboard') renderDashboard();
    if (id === 'stats') renderStats();
}

function toggleSettingsDropdown(event) {
    if (event) event.stopPropagation();
    const dropdown = document.getElementById('settings-dropdown');
    const gearBtn = document.querySelector('.dropdown-wrapper .theme-toggle');
    const isOpen = dropdown.classList.toggle('show');
    gearBtn.classList.toggle('active', isOpen);
}

document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('settings-dropdown');
    const gearBtn = document.querySelector('.dropdown-wrapper .theme-toggle');
    if (dropdown && dropdown.classList.contains('show') && !dropdown.contains(e.target) && e.target !== gearBtn) {
        dropdown.classList.remove('show');
        gearBtn.classList.remove('active');
    }
});

function toggleTheme() {
    state.darkMode = !state.darkMode;
    applyTheme();
    saveState();
}

function applyTheme() {
    const html = document.documentElement;
    const btn = document.getElementById('theme-btn');
    html.setAttribute('data-theme', state.darkMode ? 'dark' : 'light');
    if (btn) btn.textContent = state.darkMode ? '☀️' : '🌙';
}

function renderGradeSelector() {
    const container = document.getElementById('grade-selector');
    Object.entries(gradeRegistry).forEach(([key, grade]) => {
        const button = document.createElement('button');
        button.id = `grade-${key}`;
        button.className = 'subject-btn';
        button.setAttribute('role', 'radio');
        button.textContent = grade.label;
        button.onclick = () => changeGrade(key);
        container.appendChild(button);
    });
}

function updateGradeUI() {
    document.querySelectorAll('#grade-selector button').forEach(btn => {
        const isActive = btn.id === `grade-${state.grade}`;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-checked', isActive);
    });
    updateTabVisibility();
}

function updateTabVisibility() {
    const statsTab = document.getElementById('tab-stats');
    if (!statsTab) return;
    const showStats = state.grade !== 'aw';
    statsTab.style.display = showStats ? '' : 'none';
    if (!showStats) {
        const statsPanel = document.getElementById('stats');
        if (statsPanel && statsPanel.classList.contains('active')) {
            showPanel('dashboard');
        }
    }
}

function renderSubjectSelector() {
    const container = document.getElementById('subject-selector');
    if (!container) return;

    container.innerHTML = '';
    Object.entries(subjectRegistry).forEach(([key, subject]) => {
        const isMC = key === MC_KEY;
        const isAW = subject.grade === 'aw';
        const isCrossGrade = (isMC && isRealschule(state.grade)) || isAW;
        if (subject.grade !== state.grade && !isCrossGrade) return;

        const isLocked = isMC && !getMinecraftStatus().unlocked;

        const btn = document.createElement('button');
        btn.className = isMC ? 'subject-btn minecraft-btn-style' : 'subject-btn';

        if (isLocked) {
            btn.style.opacity = '0.5';
            btn.style.filter = 'grayscale(1)';
            btn.innerHTML = '🔒 Minecraft';
            btn.title = "Beantworte erst 10 Fragen in einem anderen Fach!";
            btn.onclick = () => alert("Lerne erst fleißig in den anderen Fächern! Sobald du 10 Fragen in einem Fach beantwortet hast, wird Minecraft freigeschaltet.");
            container.appendChild(btn);
            return;
        }

        btn.dataset.subject = key;
        if (key === currentSubject) {
            btn.classList.add('active');
            if (!isMC) btn.style.backgroundColor = subject.color;
            btn.style.color = 'white';
        }

        btn.innerHTML = `${subject.icon} ${subject.name}`;
        btn.style.borderColor = subject.color;
        btn.onclick = () => switchSubject(key);
        btn.setAttribute('aria-label', `Fach wechseln zu ${subject.name}`);
        container.appendChild(btn);
    });
}

function updateSubjectUI() {
    if (!currentSubjectData) return;

    document.body.classList.toggle('minecraft-mode', currentSubject === MC_KEY);

    const cleanName = currentSubjectData.name.replace(/\s*\(\d+[a-zA-Z]\)/, '');
    const gradeLabel = gradeRegistry[state.grade].shortLabel;
    document.getElementById('app-title').textContent = `🎓 ${cleanName} ${gradeLabel} Master`;
    document.title = `${cleanName} (${gradeLabel}) - LernApp`;

    document.querySelectorAll('#subject-selector .subject-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.style.backgroundColor = '';
        btn.style.color = '';
        if (btn.dataset.subject === currentSubject) {
            btn.classList.add('active');
            btn.style.backgroundColor = currentSubjectData.color;
            btn.style.color = 'white';
        }
    });

    document.documentElement.style.setProperty('--primary-color', currentSubjectData.color);
    const bg = subjectRegistry[currentSubject]?.bg || 'none';
    document.documentElement.style.setProperty('--subject-bg', bg);
}

function toggleSmart() {
    state.smartMode = !state.smartMode;
    document.querySelectorAll('#toggle-smart, #toggle-smart2').forEach(t => {
        t.classList.toggle('active', state.smartMode);
    });
    updateSettingsUI();
    saveState();
}

function toggleConfetti() {
    state.confetti = !state.confetti;
    document.getElementById('toggle-confetti').classList.toggle('active', state.confetti);
    updateSettingsUI();
    saveState();
}

function toggleSkipButton() {
    state.showSkipButton = !state.showSkipButton;
    document.getElementById('toggle-skip').classList.toggle('active', state.showSkipButton);
    updateSettingsUI();
    saveState();
}

function updateSettingsUI() {
    const smartBtns = document.querySelectorAll('#toggle-smart, #toggle-smart2');
    smartBtns.forEach(btn => btn?.classList.toggle('active', state.smartMode));
    const confBtn = document.getElementById('toggle-confetti');
    if (confBtn) confBtn.classList.toggle('active', state.confetti);
    const skipTgl = document.getElementById('toggle-skip');
    if (skipTgl) skipTgl.classList.toggle('active', state.showSkipButton);
    const quizSkipBtn = document.getElementById('skip-btn');
    if (quizSkipBtn && typeof answered !== 'undefined' && !answered) {
        quizSkipBtn.classList.toggle('hidden', !state.showSkipButton);
    }
}

function injectMobileStyles() {
    if (!document.querySelector('meta[name="viewport"]')) {
        const meta = document.createElement('meta');
        meta.name = "viewport";
        meta.content = "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no";
        document.head.appendChild(meta);
    }
    const style = document.createElement('style');
    style.textContent = `
        @media (max-width: 600px) {
            :root { --font-size-base: 14px; }
            .tense-card { padding: 15px !important; }
            .option-btn { padding: 16px 12px !important; font-size: 1rem !important; min-height: 55px; margin-bottom: 4px; display: flex; align-items: center; justify-content: center; }
            #options-grid { grid-template-columns: 1fr !important; gap: 14px !important; }
            #question-text { font-size: 1.2rem !important; line-height: 1.4 !important; }
            #subject-selector { display: flex !important; overflow-x: auto !important; -webkit-overflow-scrolling: touch; gap: 8px !important; padding: 5px 0 10px 0 !important; justify-content: flex-start !important; scrollbar-width: none; }
            #subject-selector::-webkit-scrollbar { display: none; }
            .subject-btn { flex: 0 0 auto !important; white-space: nowrap !important; font-size: 0.9rem !important; }
            .stat-card { padding: 12px !important; }
            .feedback-area { padding: 15px !important; }
        }
    `;
    document.head.appendChild(style);
}

function updateStatsBar() {
    document.getElementById('stat-points').textContent = state.points;
    document.getElementById('stat-streak').textContent = state.streak;
    const rate = state.total > 0 ? Math.round(state.correct / state.total * 100) : 0;
    document.getElementById('stat-accuracy').textContent = rate + '%';
    const level = Math.floor(state.points / 200) + 1;
    document.getElementById('stat-level').textContent = level;
    renderSubjectPointsLegend();
}

function renderSubjectPointsLegend() {
    const container = document.getElementById('subject-points-legend');
    if (!container) return;
    container.innerHTML = '';
    Object.entries(subjectRegistry).forEach(([key, subject]) => {
        if (subject.grade !== state.grade) return;
        let pts = 0;
        if (key === currentSubject) {
            pts = state.points;
        } else {
            const saved = localStorage.getItem(`lernapp_${key}`);
            if (saved) {
                try { const parsed = JSON.parse(saved); pts = parsed.points || 0; } catch(e) {}
            }
        }
        const div = document.createElement('div');
        div.className = 'subject-point-item';
        div.title = `${subject.name}: ${pts} Punkte`;
        div.innerHTML = `<span>${subject.icon}</span> <strong>${pts}</strong>`;
        container.appendChild(div);
    });
}
