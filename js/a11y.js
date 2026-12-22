// ============================================
// LERNAPP - Accessibility (A11y)
// ============================================

// Screenreader-Announcer injizieren (einmalig)
(function initA11yAnnouncer() {
    if (document.getElementById('a11y-announcer')) return;
    const div = document.createElement('div');
    div.id = 'a11y-announcer';
    div.setAttribute('aria-live', 'polite');
    div.setAttribute('aria-atomic', 'true');
    div.setAttribute('role', 'status');
    div.style.cssText = 'position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0;';
    document.body.appendChild(div);
})();

function announceToScreenReader(message) {
    const announcer = document.getElementById('a11y-announcer');
    if (!announcer) return;
    announcer.textContent = '';
    setTimeout(() => { announcer.textContent = message; }, 50);
}

function setupA11yKeyboardNav() {
    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.ctrlKey || e.altKey || e.metaKey) {
            return;
        }

        const quizActive = document.body.classList.contains('quiz-active');
        if (quizActive) {
            // 1-4: Antwortoptionen wählen
            if (['1', '2', '3', '4'].includes(e.key)) {
                const idx = Number(e.key) - 1;
                const options = document.querySelectorAll('#options-grid .option-btn:not(:disabled)');
                if (options[idx]) {
                    e.preventDefault();
                    options[idx].click();
                    return;
                }
            }
            // H: Hinweis öffnen/schließen
            if (e.key === 'h' || e.key === 'H') {
                const hint = document.getElementById('question-context');
                if (hint && !hint.hidden) {
                    e.preventDefault();
                    hint.open = !hint.open;
                    return;
                }
            }
            // S: Frage überspringen
            if (e.key === 's' || e.key === 'S') {
                const skipBtn = document.getElementById('skip-btn');
                if (skipBtn && !skipBtn.classList.contains('hidden')) {
                    e.preventDefault();
                    skipBtn.click();
                    return;
                }
            }
            // Enter: Weiter, falls #next-btn sichtbar ist und kein anderer Button fokussiert
            if (e.key === 'Enter') {
                const nextBtn = document.getElementById('next-btn');
                const focused = document.activeElement;
                if (nextBtn && !nextBtn.classList.contains('hidden') && (!focused || focused.tagName !== 'BUTTON')) {
                    e.preventDefault();
                    nextBtn.click();
                    return;
                }
            }
        }

        // Enter/Space auf fokussierten Buttons als Klick behandeln
        if (e.key === 'Enter' || e.key === ' ') {
            const focused = document.activeElement;
            if (focused && focused.tagName === 'BUTTON' && focused.onclick) {
                e.preventDefault();
                focused.click();
            }
        }
    });
}

function setFocusSafe(element) {
    if (element && typeof element.focus === 'function') {
        element.focus();
    }
}
