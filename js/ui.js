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
                alert('Beantworte zuerst mindestens 10 Fragen in einem Realschulfach, um Minecraft freizuschalten.');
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
        Object.entries(gradeRegistry).filter(([, grade]) => grade.school === school).forEach(([grade, info]) => {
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

function updateSubjectUI() {
    if (!currentSubjectData) return;

    document.body.classList.toggle('minecraft-mode', currentSubject === MC_KEY);

    const cleanName = currentSubjectData.name.replace(/\s*\(\d+[a-zA-Z]\)/, '');
    const gradeLabel = gradeRegistry[state.grade].shortLabel;
    document.getElementById('app-title').textContent = currentSubject === LATIN_RECAP_KEY
        ? `${currentSubjectData.icon} ${cleanName}`
        : `🎓 ${cleanName} ${gradeLabel} Master`;
    document.title = `${cleanName} (${gradeLabel}) - LernApp`;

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
