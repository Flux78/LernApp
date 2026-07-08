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
