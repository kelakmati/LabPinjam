/**
 * FRONTEND CORE — Anggota 1
 *
 * File ini mengelola tampilan dan interaksi autentikasi pada sisi frontend:
 * perpindahan tab login/register, toggle tampilkan password, pengelolaan sesi
 * pengguna, dan penyesuaian tampilan profil berdasarkan peran (role).
 * Komunikasi autentikasi dilakukan melalui API client pada public/js/api.js.
 */
window.Auth = (function () {
    let currentUser = null;

    const authScreen = document.getElementById('auth-screen');
    const appShell = document.getElementById('app-shell');
    const authAlert = document.getElementById('auth-alert');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    function getUser() {
        return currentUser;
    }

    function isAdmin() {
        return currentUser?.role === 'admin';
    }

    function showAuthAlert(message) {
        if (!message) {
            authAlert.classList.add('hidden');
            authAlert.textContent = '';
            return;
        }
        authAlert.textContent = message;
        authAlert.classList.remove('hidden');
    }

    function updateUserUI() {
        if (!currentUser) return;
        const nameEl = document.getElementById('sidebar-user-name');
        const roleEl = document.getElementById('sidebar-user-role');
        const avatarEl = document.getElementById('sidebar-user-avatar');
        const badgeEl = document.getElementById('topbar-role-badge');

        nameEl.textContent = currentUser.name;
        roleEl.textContent = currentUser.role === 'admin' ? 'Admin / Asisten Lab' : 'Mahasiswa';
        avatarEl.textContent = (currentUser.name || 'U').charAt(0).toUpperCase();
        badgeEl.textContent = currentUser.role === 'admin' ? 'Admin Lab' : 'Mahasiswa';
        badgeEl.className = `badge ${currentUser.role === 'admin' ? 'badge-success' : 'badge-info'}`;
    }

    function showAuthScreen() {
        appShell.classList.add('hidden');
        authScreen.classList.remove('hidden');
    }

    function showAppShell() {
        updateUserUI();
        authScreen.classList.add('hidden');
        appShell.classList.remove('hidden');
    }

    function handleUnauthorized() {
        currentUser = null;
        showAuthScreen();
        showAuthAlert('Sesi Anda telah berakhir. Silakan masuk kembali.');
    }

    async function checkSession() {
        if (!Api.getToken()) {
            showAuthScreen();
            return false;
        }
        try {
            // BACKEND INTEGRATION:
            // Endpoint GET /api/auth/me membutuhkan autentikasi Bearer Token.
            // Token diperoleh dari hasil login pengguna dan disimpan di localStorage.
            const res = await Api.get('/auth/me');
            currentUser = res.data;
            showAppShell();
            return true;
        } catch {
            Api.setToken(null);
            currentUser = null;
            showAuthScreen();
            return false;
        }
    }

    function initListeners(onAuthenticated) {
        // Toggle show/hide password pada form Login dan Register
        document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const input = document.getElementById(btn.dataset.togglePassword);
                if (!input) return;
                const showing = input.type === 'text';
                input.type = showing ? 'password' : 'text';
                btn.textContent = showing ? 'Lihat' : 'Tutup';
                btn.setAttribute('aria-label', showing ? 'Tampilkan password' : 'Sembunyikan password');
            });
        });

        // Tab switch Login / Register
        document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('[data-auth-tab]').forEach((t) => t.classList.remove('active'));
                tab.classList.add('active');
                showAuthAlert('');
                UI.clearFormErrors(loginForm);
                UI.clearFormErrors(registerForm);
                if (tab.dataset.authTab === 'login') {
                    loginForm.classList.remove('hidden');
                    registerForm.classList.add('hidden');
                } else {
                    loginForm.classList.add('hidden');
                    registerForm.classList.remove('hidden');
                }
            });
        });

        // Submit Login
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            showAuthAlert('');
            UI.clearFormErrors(loginForm);
            const btn = document.getElementById('login-submit');
            btn.disabled = true;
            btn.textContent = 'Memproses...';

            try {
                const payload = {
                    email: loginForm.email.value.trim(),
                    password: loginForm.password.value,
                };
                // BACKEND INTEGRATION:
                // Mengirim kredensial melalui POST /api/auth/login.
                // Response yang diharapkan berisi data.token dan data.user.
                const res = await Api.post('/auth/login', payload);
                Api.setToken(res.data.token);
                currentUser = res.data.user;
                loginForm.reset();
                showAppShell();
                UI.toast(`Selamat datang, ${currentUser.name}!`, 'success');
                onAuthenticated();
            } catch (err) {
                if (err.status === 422 && err.errors) {
                    UI.showFormErrors(loginForm, err.errors);
                } else {
                    showAuthAlert(err.message);
                }
            } finally {
                btn.disabled = false;
                btn.textContent = 'Masuk ke Dashboard';
            }
        });

        // Submit Register
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            showAuthAlert('');
            UI.clearFormErrors(registerForm);
            const btn = document.getElementById('register-submit');
            btn.disabled = true;
            btn.textContent = 'Mendaftarkan...';

            try {
                const payload = {
                    name: registerForm.name.value.trim(),
                    nim_nip: registerForm.nim_nip.value.trim() || null,
                    phone: registerForm.phone.value.trim() || null,
                    email: registerForm.email.value.trim(),
                    password: registerForm.password.value,
                    password_confirmation: registerForm.password_confirmation.value,
                };
                // BACKEND INTEGRATION:
                // Mengirim registrasi mahasiswa melalui POST /api/auth/register.
                // Response yang diharapkan mengembalikan token dan objek user.
                const res = await Api.post('/auth/register', payload);
                Api.setToken(res.data.token);
                currentUser = res.data.user;
                registerForm.reset();
                showAppShell();
                UI.toast('Registrasi berhasil! Selamat datang di LabPinjam.', 'success');
                onAuthenticated();
            } catch (err) {
                if (err.status === 422 && err.errors) {
                    UI.showFormErrors(registerForm, err.errors);
                } else {
                    showAuthAlert(err.message);
                }
            } finally {
                btn.disabled = false;
                btn.textContent = 'Daftar & Masuk';
            }
        });

        // Logout
        document.getElementById('logout-btn').addEventListener('click', async () => {
            try {
                await Api.post('/auth/logout');
            } catch {
                // Abaikan error saat logout agar token lokal tetap dibersihkan
            }
            Api.setToken(null);
            currentUser = null;
            showAuthScreen();
            UI.toast('Anda telah keluar.', 'info');
        });
    }

    return {
        getUser,
        isAdmin,
        checkSession,
        initListeners,
        handleUnauthorized,
    };
})();
