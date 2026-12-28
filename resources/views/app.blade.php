<!DOCTYPE html>
<!--
    FRONTEND CORE — Struktur Utama Aplikasi LabPinjam (Anggota 1)

    File ini mendefinisikan struktur HTML utama untuk halaman autentikasi,
    sidebar navigasi, topbar, kontainer halaman, modal, dan toast notification.
    Seluruh pemuatan aset CSS dan modul JavaScript frontend dilakukan di sini.
-->
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="LabPinjam - Sistem Informasi Inventaris & Peminjaman Alat Laboratorium Kampus">
    <title>LabPinjam — Inventaris & Peminjaman Lab</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/css/variables.css">
    <link rel="stylesheet" href="/css/layout.css">
    <link rel="stylesheet" href="/css/components.css">
</head>
<body>
    <!-- Auth Screen (Modern Split Layout) -->
    <div id="auth-screen" class="auth-screen hidden">
        <div class="auth-layout">
            <!-- Hero Showcase Panel -->
            <div class="auth-hero">
                <div class="auth-hero-bg"></div>
                <div class="auth-hero-content">
                    <div class="hero-brand">
                        <div class="brand-logo brand-logo-glow" aria-hidden="true">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                                <line x1="12" y1="22.08" x2="12" y2="12"/>
                            </svg>
                        </div>
                        <span>LabPinjam</span>
                    </div>

                    <div class="hero-copy">
                        <span class="hero-pill">Platform Laboratorium Kampus</span>
                        <h2>Kelola inventaris &amp; peminjaman alat lab tanpa ribet.</h2>
                        <p>Pantau ketersediaan stok secara real-time, ajukan peminjaman multi-alat dalam hitungan detik, dan verifikasi pengembalian dengan QR Code.</p>
                    </div>

                    <div class="hero-features">
                        <div class="hero-feature-item">
                            <span class="hero-feature-dot dot-emerald"></span>
                            <div>
                                <strong>Stok Real-Time</strong>
                                <span>Otomatis sinkron saat disetujui &amp; dikembalikan</span>
                            </div>
                        </div>
                        <div class="hero-feature-item">
                            <span class="hero-feature-dot dot-sky"></span>
                            <div>
                                <strong>Multi-Alat Sekaligus</strong>
                                <span>Satu formulir untuk berbagai kebutuhan praktikum</span>
                            </div>
                        </div>
                        <div class="hero-feature-item">
                            <span class="hero-feature-dot dot-amber"></span>
                            <div>
                                <strong>Bukti QR Code</strong>
                                <span>Verifikasi cepat oleh asisten laboratorium</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Auth Form Panel -->
            <div class="auth-panel">
                <div class="auth-card">
                    <div class="auth-card-header">
                        <h1 class="brand-title">Selamat Datang</h1>
                        <p class="brand-subtitle">Masuk atau daftar akun mahasiswa untuk melanjutkan</p>
                    </div>

                    <div class="auth-tabs" role="tablist">
                        <button type="button" class="auth-tab active" data-auth-tab="login">Masuk</button>
                        <button type="button" class="auth-tab" data-auth-tab="register">Daftar Mahasiswa</button>
                    </div>

                    <div id="auth-alert" class="alert alert-danger hidden" role="alert"></div>

                    <!-- Form Login -->
                    <form id="login-form" class="auth-form" novalidate>
                        <div class="form-group">
                            <label for="login-email">Email Kampus</label>
                            <input type="email" id="login-email" name="email" placeholder="nama@kampus.test" required autocomplete="email">
                            <span class="field-error" data-error-for="email"></span>
                        </div>
                        <div class="form-group">
                            <label for="login-password">Password</label>
                            <div class="password-field">
                                <input type="password" id="login-password" name="password" placeholder="Masukkan password" required autocomplete="current-password">
                                <button type="button" class="password-toggle" data-toggle-password="login-password" aria-label="Tampilkan password">Lihat</button>
                            </div>
                            <span class="field-error" data-error-for="password"></span>
                        </div>
                        <button type="submit" class="btn btn-primary btn-lg btn-block" id="login-submit">
                            Masuk ke Dashboard
                        </button>
                        <div class="demo-hint">
                            <div class="demo-hint-title">Akun Demo Pengujian</div>
                            <div class="demo-hint-row">
                                <span>Admin</span>
                                <code>admin@labpinjam.test</code>
                            </div>
                            <div class="demo-hint-row">
                                <span>Mahasiswa</span>
                                <code>budi@mahasiswa.test</code>
                            </div>
                            <div class="demo-hint-row">
                                <span>Password</span>
                                <code>password</code>
                            </div>
                        </div>
                    </form>

                    <!-- Form Register -->
                    <form id="register-form" class="auth-form hidden" novalidate>
                        <div class="form-group">
                            <label for="reg-name">Nama Lengkap</label>
                            <input type="text" id="reg-name" name="name" placeholder="Nama lengkap mahasiswa" required>
                            <span class="field-error" data-error-for="name"></span>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="reg-nim">NIM</label>
                                <input type="text" id="reg-nim" name="nim_nip" placeholder="2410511099">
                                <span class="field-error" data-error-for="nim_nip"></span>
                            </div>
                            <div class="form-group">
                                <label for="reg-phone">No. HP</label>
                                <input type="text" id="reg-phone" name="phone" placeholder="0812xxxxxxxx">
                                <span class="field-error" data-error-for="phone"></span>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="reg-email">Email</label>
                            <input type="email" id="reg-email" name="email" placeholder="nama@mahasiswa.test" required>
                            <span class="field-error" data-error-for="email"></span>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="reg-password">Password</label>
                                <div class="password-field">
                                    <input type="password" id="reg-password" name="password" placeholder="Min. 8 karakter" required autocomplete="new-password">
                                    <button type="button" class="password-toggle" data-toggle-password="reg-password" aria-label="Tampilkan password">Lihat</button>
                                </div>
                                <span class="field-error" data-error-for="password"></span>
                            </div>
                            <div class="form-group">
                                <label for="reg-password-confirm">Konfirmasi Password</label>
                                <div class="password-field">
                                    <input type="password" id="reg-password-confirm" name="password_confirmation" placeholder="Ulangi password" required autocomplete="new-password">
                                    <button type="button" class="password-toggle" data-toggle-password="reg-password-confirm" aria-label="Tampilkan konfirmasi password">Lihat</button>
                                </div>
                                <span class="field-error" data-error-for="password_confirmation"></span>
                            </div>
                        </div>
                        <button type="submit" class="btn btn-primary btn-lg btn-block" id="register-submit">
                            Daftar &amp; Masuk
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <!-- Main App Shell -->
    <div id="app-shell" class="app-shell hidden">
        <div id="sidebar-overlay" class="sidebar-overlay"></div>

        <aside id="sidebar" class="sidebar" aria-label="Navigasi Utama">
            <div class="sidebar-header">
                <div class="brand-logo brand-logo-glow" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                        <line x1="12" y1="22.08" x2="12" y2="12"/>
                    </svg>
                </div>
                <div>
                    <div class="brand-title-light">LabPinjam</div>
                    <div class="brand-subtitle-light">Manajemen Lab</div>
                </div>
            </div>

            <nav class="sidebar-nav">
                <div class="nav-section-label">Menu Utama</div>
                <a href="#/dashboard" class="nav-link" data-route="dashboard">
                    <span class="nav-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="3" width="7" height="7" rx="1.5"/>
                            <rect x="14" y="3" width="7" height="7" rx="1.5"/>
                            <rect x="14" y="14" width="7" height="7" rx="1.5"/>
                            <rect x="3" y="14" width="7" height="7" rx="1.5"/>
                        </svg>
                    </span>
                    <span>Dashboard</span>
                </a>
                <a href="#/items" class="nav-link" data-route="items">
                    <span class="nav-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                            <line x1="12" y1="22" x2="12" y2="12"/>
                        </svg>
                    </span>
                    <span>Katalog Alat</span>
                </a>
                <a href="#/loans" class="nav-link" data-route="loans">
                    <span class="nav-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
                            <rect x="9" y="3" width="6" height="4" rx="1"/>
                            <path d="m9 14 2 2 4-4"/>
                        </svg>
                    </span>
                    <span>Peminjaman</span>
                </a>

                <div class="nav-section-label">Data Master</div>
                <a href="#/categories" class="nav-link" data-route="categories">
                    <span class="nav-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
                            <line x1="7" y1="7" x2="7.01" y2="7"/>
                        </svg>
                    </span>
                    <span>Kategori</span>
                </a>
                <a href="#/laboratories" class="nav-link" data-route="laboratories">
                    <span class="nav-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 21h18"/>
                            <path d="M5 21V7l7-4 7 4v14"/>
                            <path d="M9 21v-4h6v4"/>
                        </svg>
                    </span>
                    <span>Laboratorium</span>
                </a>
            </nav>

            <div class="sidebar-footer">
                <div class="user-card">
                    <div id="sidebar-user-avatar" class="user-avatar">U</div>
                    <div class="user-info">
                        <div id="sidebar-user-name" class="user-name">Pengguna</div>
                        <div id="sidebar-user-role" class="user-role">mahasiswa</div>
                    </div>
                </div>
                <button type="button" id="logout-btn" class="btn btn-sidebar-logout btn-sm btn-block">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                        <polyline points="16 17 21 12 16 7"/>
                        <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    <span>Keluar</span>
                </button>
            </div>
        </aside>

        <div class="main-wrapper">
            <header class="topbar">
                <div class="topbar-left">
                    <button type="button" id="sidebar-toggle" class="icon-btn" aria-label="Buka menu navigasi">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                            <line x1="3" y1="6" x2="21" y2="6"/>
                            <line x1="3" y1="12" x2="21" y2="12"/>
                            <line x1="3" y1="18" x2="21" y2="18"/>
                        </svg>
                    </button>
                    <div>
                        <h2 id="page-title" class="page-title">Dashboard</h2>
                    </div>
                </div>
                <div class="topbar-right">
                    <span id="topbar-role-badge" class="badge badge-info">mahasiswa</span>
                </div>
            </header>

            <main id="page-content" class="page-content">
                <div class="loading-box"><div class="spinner"></div><div>Memuat aplikasi...</div></div>
            </main>
        </div>
    </div>

    <!-- Modal Container -->
    <div id="modal-backdrop" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-dialog" id="modal-dialog">
            <div class="modal-header">
                <h3 id="modal-title" class="modal-title">Judul</h3>
                <button type="button" id="modal-close" class="icon-btn icon-btn-ghost" aria-label="Tutup modal">&times;</button>
            </div>
            <div id="modal-body" class="modal-body"></div>
            <div id="modal-footer" class="modal-footer hidden"></div>
        </div>
    </div>

    <!-- Toast Notifications -->
    <div id="toast-container" class="toast-container" aria-live="polite"></div>

    <script src="/js/api.js"></script>
    <script src="/js/ui.js"></script>
    <script src="/js/auth.js"></script>
    <script src="/js/pages/dashboard.js"></script>
    <script src="/js/pages/items.js"></script>
    <script src="/js/pages/categories.js"></script>
    <script src="/js/pages/laboratories.js"></script>
    <script src="/js/pages/loans.js"></script>
    <script src="/js/app.js"></script>
</body>
</html>
