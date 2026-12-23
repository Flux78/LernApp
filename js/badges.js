// ============================================
// LERNAPP - Badges
// ============================================

function renderBadges() {
    const grid = document.getElementById('badges-grid');
    if (!grid) return;

    let globalStats = { points: 0, correct: 0, total: 0, maxStreak: state.maxStreak };
    Object.entries(subjectRegistry).forEach(([key, subject]) => {
        if (subject.excludeFromStats) return;
        let data = null;
        if (key === currentSubject) {
            data = state;
        } else {
            const saved = localStorage.getItem(`lernapp_${key}`);
            if (saved) {
                try { data = JSON.parse(saved); } catch(e) {}
            }
        }
        if (data) {
            globalStats.points += data.points || 0;
            globalStats.correct += data.correct || 0;
            globalStats.total += data.total || 0;
            globalStats.maxStreak = Math.max(globalStats.maxStreak, data.maxStreak || 0);
        }
    });

    const badges = [
        { id: 'first_correct', name: 'Erster Erfolg', emoji: '🎯', desc: 'Erste richtige Antwort (gesamt)', req: () => globalStats.correct >= 1 },
        { id: 'streak_5', name: 'Hot Streak', emoji: '🔥', desc: 'Bestleistung von 5 richtigen in Folge', req: () => globalStats.maxStreak >= 5 },
        { id: 'streak_10', name: 'Unaufhaltsam', emoji: '⚡', desc: 'Bestleistung von 10 richtigen in Folge', req: () => globalStats.maxStreak >= 10 },
        { id: 'points_100', name: 'Punktesammler', emoji: '💯', desc: '100 Punkte insgesamt erreicht', req: () => globalStats.points >= 100 },
        { id: 'points_1000', name: 'Lern-Profi', emoji: '🏆', desc: '1.000 Punkte insgesamt erreicht', req: () => globalStats.points >= 1000 },
        { id: 'master_subject', name: 'Fach-Experte', emoji: '📚', desc: '50 richtige Antworten im aktuellen Fach', req: (s) => s.correct >= 50 },
        { id: 'grade_6_master', name: '6. Klasse Champion', emoji: '🎖️', desc: 'Alle Fächer der 6. Klasse > 80%', req: () => getGradeSummary('6r').isMastered },
        { id: 'grade_8_master', name: '8. Klasse Champion', emoji: '🎓', desc: 'Alle Fächer der 8. Klasse > 80%', req: () => getGradeSummary('8g').isMastered }
    ];

    grid.innerHTML = '';
    badges.forEach(badge => {
        const unlocked = badge.req(state);
        const div = document.createElement('div');
        div.className = `badge-item ${unlocked ? 'unlocked' : ''}`;
        div.innerHTML = `
            <div class="badge-emoji">${badge.emoji}</div>
            <div class="badge-name">${escapeHtml(badge.name)}</div>
            <div style="font-size: 0.75em; color: var(--text-light); margin-top: 5px;">${escapeHtml(badge.desc)}</div>
        `;
        grid.appendChild(div);
    });
}
