
        // --- Theme Toggle ---
        const themeToggleBtn = document.getElementById('theme-toggle');

        // Setup initial theme
        let savedTheme = document.documentElement.dataset.theme;
        try {
            const preference = localStorage.getItem('theme');
            if (preference === 'light' || preference === 'dark') savedTheme = preference;
        } catch {
            // The theme button still works if storage is blocked.
        }
        document.documentElement.setAttribute('data-theme', savedTheme);
        updateThemeLabel(savedTheme);

        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);
            try { localStorage.setItem('theme', newTheme); } catch { /* Storage unavailable. */ }
            updateThemeLabel(newTheme);
        });

        function updateThemeLabel(theme) {
            themeToggleBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        }

        // Reveal once, without hiding content when JavaScript is disabled.
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(entries => {
                for (const { target, isIntersecting } of entries) {
                    if (!isIntersecting) continue;
                    target.classList.add('active');
                    observer.unobserve(target);
                }
            }, { threshold: 0.08 });
            document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
        }
