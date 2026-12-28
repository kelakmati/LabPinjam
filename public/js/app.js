/**
 * FRONTEND CORE — Anggota 1
 *
 * File ini mengatur navigasi utama aplikasi LabPinjam berbasis hash routing.
 * Bertanggung jawab terhadap perpindahan halaman, status aktif sidebar,
 * menu mobile responsif, dan pemanggilan modul halaman sesuai route.
 */
(function () {
    const ROUTES = {
        dashboard: { title: 'Dashboard', render: () => window.Pages.dashboard },
        items: { title: 'Katalog Alat', render: () => window.Pages.items },
        loans: { title: 'Peminjaman & Pengembalian', render: () => window.Pages.loans },
        categories: { title: 'Kategori Alat', render: () => window.Pages.categories },
        laboratories: { title: 'Laboratorium', render: () => window.Pages.laboratories },
    };

    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const pageTitle = document.getElementById('page-title');
    const pageContent = document.getElementById('page-content');

    function closeMobileSidebar() {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('open');
    }

    document.getElementById('sidebar-toggle').addEventListener('click', () => {
        sidebar.classList.toggle('open');
        sidebarOverlay.classList.toggle('open');
    });

    sidebarOverlay.addEventListener('click', closeMobileSidebar);

    function getCurrentRoute() {
        const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
        return ROUTES[hash] ? hash : 'dashboard';
    }

    function navigate() {
        if (!Auth.getUser()) return;
        const routeKey = getCurrentRoute();
        const route = ROUTES[routeKey];

        pageTitle.textContent = route.title;
        document.querySelectorAll('.nav-link').forEach((link) => {
            link.classList.toggle('active', link.dataset.route === routeKey);
        });

        closeMobileSidebar();
        const renderFn = route.render();
        if (typeof renderFn === 'function') {
            renderFn(pageContent);
        }
    }

    window.addEventListener('hashchange', navigate);

    Auth.initListeners(() => {
        if (!window.location.hash) {
            window.location.hash = '#/dashboard';
        }
        navigate();
    });

    Auth.checkSession().then((authenticated) => {
        if (authenticated) {
            if (!window.location.hash) {
                window.location.hash = '#/dashboard';
            }
            navigate();
        }
    });
})();
