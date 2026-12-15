// Stable hit areas, animated child layers; nothing runs between pointer events.
const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');

for (const scene of document.querySelectorAll('[data-depth-scene]')) {
    let frame = 0;

    function reset() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        scene.classList.remove('is-tracking');
        scene.style.removeProperty('--depth-x');
        scene.style.removeProperty('--depth-y');
    }

    scene.addEventListener('pointermove', event => {
        if (!motion.matches || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) return;
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
            frame = 0;
            const bounds = scene.getBoundingClientRect();
            if (!bounds.width || !bounds.height) return;
            const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
            const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
            scene.classList.add('is-tracking');
            scene.style.setProperty('--depth-x', `${((.5 - y) * 14).toFixed(2)}deg`);
            scene.style.setProperty('--depth-y', `${((x - .5) * 18).toFixed(2)}deg`);
        });
    }, { passive: true });
    scene.addEventListener('pointerleave', reset);
    scene.addEventListener('pointercancel', reset);
    motion.addEventListener('change', reset);
}
