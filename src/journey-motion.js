// A shared scroll position controls both sides on phones and desktop.
// Content is never hidden, even when JavaScript or animation is unavailable.
export function journeyProgress(top, viewportHeight) {
    if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) return 1;
    const range = viewportHeight * .52;
    return Math.min(1, Math.max(0, (viewportHeight * .95 - top) / range));
}

if (typeof document !== 'undefined') {
    const rows = [...document.querySelectorAll('.journey-step')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function render() {
        frame = 0;
        if (reduced.matches) {
            for (const row of rows) {
                row.style.removeProperty('--journey-image-x');
                row.style.removeProperty('--journey-image-scale');
                row.style.removeProperty('--journey-copy-y');
            }
            return;
        }
        const height = window.innerHeight;
        const progress = rows.map(row => journeyProgress(row.getBoundingClientRect().top, height));
        rows.forEach((row, i) => {
            const rest = (1 - progress[i]) ** 2;
            row.style.setProperty('--journey-image-x', `${(-8 * rest).toFixed(2)}px`);
            row.style.setProperty('--journey-image-scale', (1 - .04 * rest).toFixed(4));
            row.style.setProperty('--journey-copy-y', `${(13 * rest).toFixed(2)}px`);
        });
    }

    function schedule() {
        if (!frame) frame = requestAnimationFrame(render);
    }

    if (rows.length) {
        window.addEventListener('scroll', schedule, {passive: true});
        window.addEventListener('resize', schedule, {passive: true});
        reduced.addEventListener('change', schedule);
        schedule();
    }
}
