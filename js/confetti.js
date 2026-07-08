// ============================================
// LERNAPP - Konfetti-Animation
// ============================================

function createConfetti() {
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#f43f5e', '#14b8a6'];
    const shapes = ['square', 'circle', 'rect-tall', 'rect-wide'];

    for (let i = 0; i < 50; i++) {
        const c = document.createElement('div');
        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        const size = 8 + Math.random() * 12;
        const duration = 3.5 + Math.random() * 1.5;
        const delay = Math.random() * 0.3;
        const tx = (Math.random() - 0.5) * 200;

        c.className = 'confetti confetti-' + shape;
        c.style.left = Math.random() * 100 + 'vw';
        c.style.background = colors[Math.floor(Math.random() * colors.length)];
        c.style.setProperty('--size', size + 'px');
        c.style.setProperty('--duration', duration + 's');
        c.style.setProperty('--delay', delay + 's');
        c.style.setProperty('--tx', tx + 'px');

        document.body.appendChild(c);
        setTimeout(() => c.remove(), (duration + delay + 0.5) * 1000);
    }
}
