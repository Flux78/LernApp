// ============================================
// LERNAPP - UI-Funktionen
// ============================================

function escapeHtml(text) {
    return String(text ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) {
        alert(message);
        return;
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, duration);
}

function initDesktopProgress() {
    // Keep progress summary collapsed by default so topic cards remain visible above the fold.
}

function showPanel(id) {
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    const target = document.getElementById(id);
    if (target) target.classList.add('active');

    document.body.classList.toggle('quiz-active', id === 'learn');

    document.querySelectorAll('.nav-tab[role="tab"]').forEach(tab => {
        const isActive = tab.dataset.panel === id;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive);
    });

    if (id === 'dashboard') renderDashboard();
    if (id === 'stats') renderStats();
}

function setSettingsOpen(isOpen) {
    const dropdown = document.getElementById('settings-dropdown');
    dropdown.hidden = !isOpen;
    document.getElementById('settings-button').setAttribute('aria-expanded', isOpen);
}

function toggleSettingsDropdown() {
    setSettingsOpen(document.getElementById('settings-dropdown').hidden);
}

document.addEventListener('click', event => {
    const dropdown = document.getElementById('settings-dropdown');
    const trigger = document.getElementById('settings-button');
    if (!dropdown.hidden && !dropdown.contains(event.target) && !trigger.contains(event.target)) {
        setSettingsOpen(false);
    }
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.getElementById('settings-dropdown').hidden) {
        setSettingsOpen(false);
        document.getElementById('settings-button').focus();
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
    btn.textContent = state.darkMode ? '☀️' : '🌙';
    btn.setAttribute('aria-label', state.darkMode ? 'Helles Design aktivieren' : 'Dunkles Design aktivieren');
}

function renderSchoolSelector() {
    const container = document.getElementById('school-selector');
    const createSubjectButton = (key, subject, grade, menu) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'subject-btn';
        button.dataset.subject = key;
        button.dataset.grade = grade;
        button.textContent = `${subject.icon} ${subject.name}`;
        if (menu) button.setAttribute('aria-label', `${button.textContent}, ${gradeRegistry[grade].label}`);
        button.onclick = () => {
            if (key === MC_KEY && !getMinecraftStatus({ unlockQuestions: false }).unlocked) {
                showToast('Beantworte zuerst mindestens 10 Fragen in einem Realschulfach, um Minecraft freizuschalten.', 'warning');
                return;
            }
            if (menu) {
                menu.open = false;
                menu.querySelector('summary').focus();
            }
            const targetGrade = key === MC_KEY && isRealschule(state.grade) ? state.grade : grade;
            switchSubject(key, targetGrade);
        };
        return button;
    };

    Object.entries(schoolRegistry).forEach(([school, label]) => {
        const menu = document.createElement('details');
        menu.className = 'school-menu';
        menu.name = 'school-selector';
        menu.dataset.school = school;

        const toggle = document.createElement('summary');
        toggle.className = 'subject-btn';
        toggle.textContent = label;
        menu.appendChild(toggle);

        const choices = document.createElement('div');
        choices.className = 'school-choices';
        Object.entries(gradeRegistry)
            .filter(([, grade]) => grade.school === school)
            .sort(([a], [b]) => parseInt(b, 10) - parseInt(a, 10))
            .forEach(([grade, info]) => {
            const group = document.createElement('fieldset');
            const title = document.createElement('legend');
            title.textContent = info.label;
            group.appendChild(title);
            Object.entries(subjectRegistry).filter(([, subject]) => subject.grade === grade).forEach(([key, subject]) => {
                group.appendChild(createSubjectButton(key, subject, grade, menu));
            });
            choices.appendChild(group);
        });

        menu.appendChild(choices);
        menu.addEventListener('toggle', () => {
            if (menu.open) updateSchoolSelector();
        });
        menu.addEventListener('keydown', event => {
            if (event.key === 'Escape' && menu.open) {
                menu.open = false;
                toggle.focus();
            }
        });
        menu.addEventListener('focusout', event => {
            if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
        });
        container.appendChild(menu);
    });

    const firstRealschuleGrade = Object.keys(gradeRegistry).find(isRealschule);
    if (firstRealschuleGrade) {
        container.appendChild(createSubjectButton(MC_KEY, subjectRegistry[MC_KEY], firstRealschuleGrade));
    }
    container.appendChild(createSubjectButton(LATIN_RECAP_KEY, subjectRegistry[LATIN_RECAP_KEY], LATIN_RECAP_KEY));
    container.appendChild(createSubjectButton(MATH_BASICS_KEY, subjectRegistry[MATH_BASICS_KEY], MATH_BASICS_KEY));
    container.appendChild(createSubjectButton('aw', subjectRegistry.aw, 'aw'));
    document.addEventListener('click', event => {
        const openMenu = container.querySelector('details[open]');
        if (openMenu && !openMenu.contains(event.target)) openMenu.open = false;
    });
}

function updateSchoolSelector() {
    const school = currentSubject === MC_KEY ? null : gradeRegistry[state.grade].school;
    document.querySelectorAll('#school-selector details').forEach(menu => {
        menu.querySelector('summary').classList.toggle('active', menu.dataset.school === school);
    });
    const minecraftUnlocked = getMinecraftStatus({ unlockQuestions: false }).unlocked;
    document.querySelectorAll('#school-selector button').forEach(button => {
        const active = button.dataset.subject === currentSubject;
        button.classList.toggle('active', active);
        if (active) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');

        if (button.dataset.subject === MC_KEY) {
            button.textContent = minecraftUnlocked ? '⛏️ Minecraft' : '🔒 Minecraft (gesperrt)';
        }
    });
}

function updateTabVisibility() {
    const statsTab = document.getElementById('tab-stats');
    const awInfo = document.getElementById('aw-info-footer');
    const showStats = state.grade !== 'aw';
    if (statsTab) statsTab.style.display = showStats ? '' : 'none';
    if (awInfo) awInfo.hidden = showStats;
    if (!showStats) {
        const statsPanel = document.getElementById('stats');
        if (statsPanel && statsPanel.classList.contains('active')) {
            showPanel('dashboard');
        }
    }
}

function updateSubjectUI() {
    if (!currentSubjectData) return;

    document.body.classList.toggle('minecraft-mode', currentSubject === MC_KEY);
    document.body.classList.toggle('math-basics', currentSubject === MATH_BASICS_KEY);

    const cleanName = currentSubjectData.name.replace(/\s*\(\d+[a-zA-Z]\)/, '');
    const gradeLabel = gradeRegistry[state.grade].shortLabel;
    document.getElementById('app-title').textContent = currentSubject === LATIN_RECAP_KEY || currentSubject === MATH_BASICS_KEY
        ? `${currentSubjectData.icon} ${cleanName}`
        : `🎓 ${cleanName}${state.grade === 'aw' ? '' : ` · ${gradeLabel}`}`;
    document.title = `${cleanName} (${gradeLabel}) - LernApp`;

    document.documentElement.style.setProperty('--primary-color', currentSubjectData.color);
    const bg = subjectRegistry[currentSubject]?.bg || 'none';
    document.documentElement.style.setProperty('--subject-bg', bg);
}

function toggleSmart() {
    state.smartMode = !state.smartMode;
    updateSettingsUI();
    saveState();
}

function toggleConfetti() {
    state.confetti = !state.confetti;
    updateSettingsUI();
    saveState();
}

function toggleSkipButton() {
    state.showSkipButton = !state.showSkipButton;
    updateSettingsUI();
    saveState();
}

function updateSettingsUI() {
    document.getElementById('toggle-smart').setAttribute('aria-pressed', state.smartMode);
    document.getElementById('toggle-confetti').setAttribute('aria-pressed', state.confetti);
    document.getElementById('toggle-skip').setAttribute('aria-pressed', state.showSkipButton);
    const quizSkipBtn = document.getElementById('skip-btn');
    if (quizSkipBtn && typeof answered !== 'undefined' && !answered) {
        quizSkipBtn.classList.toggle('hidden', !state.showSkipButton);
    }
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
