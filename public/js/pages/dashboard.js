/**
 * FRONTEND CORE — Anggota 1
 *
 * File ini mengelola tampilan halaman Dashboard LabPinjam:
 * welcome banner, tombol aksi cepat, kartu statistik berdasarkan role,
 * dan tabel transaksi peminjaman terbaru.
 */
window.Pages = window.Pages || {};

window.Pages.dashboard = async function (container) {
    container.innerHTML = UI.renderLoading('Memuat ringkasan dashboard...');

    const icons = {
        box: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><line x1="12" y1="22" x2="12" y2="12"/></svg>',
        check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        clip: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>',
        alert: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        repeat: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    };

    function statCard(label, value, accent, icon) {
        return `
            <div class="stat-card ${accent}">
                <div>
                    <div class="stat-label">${label}</div>
                    <div class="stat-value">${value}</div>
                </div>
                <div class="stat-icon" aria-hidden="true">${icon}</div>
            </div>
        `;
    }

    try {
        // BACKEND INTEGRATION:
        // Data ringkasan diambil melalui endpoint GET /api/dashboard.
        // Struktur response: { role, summary, recent_loans }.
        const res = await Api.get('/dashboard');
        const { role, summary, recent_loans: recentLoans } = res.data;
        const isAdmin = role === 'admin';
        const userName = UI.escapeHtml(Auth.getUser()?.name || 'Pengguna');

        const bannerHtml = `
            <div class="welcome-banner">
                <div>
                    <h3>Halo, ${userName}!</h3>
                    <p>${isAdmin
                        ? 'Pantau inventaris laboratorium, setujui pengajuan peminjaman, dan verifikasi pengembalian.'
                        : 'Cek ketersediaan alat laboratorium secara real-time dan ajukan peminjaman dengan mudah.'
                    }</p>
                </div>
                <div class="welcome-actions">
                    <a href="#/items" class="btn btn-banner-ghost">Lihat Katalog Alat</a>
                    <a href="#/loans" class="btn btn-banner-light">${isAdmin ? 'Kelola Peminjaman' : '+ Ajukan Peminjaman'}</a>
                </div>
            </div>
        `;

        const statsHtml = isAdmin
            ? [
                statCard('Total Jenis Alat', summary.total_items, 'accent-primary', icons.box),
                statCard('Alat Siap Dipinjam', summary.available_items, 'accent-success', icons.check),
                statCard('Menunggu Persetujuan', summary.pending_loans, 'accent-warning', icons.clock),
                statCard('Sedang Dipinjam', summary.active_loans, 'accent-info', icons.clip),
                statCard('Terlambat Kembali', summary.overdue_loans, 'accent-danger', icons.alert),
                statCard('Sudah Dikembalikan', summary.returned_loans, 'accent-success', icons.repeat),
            ].join('')
            : [
                statCard('Alat Siap Dipinjam', summary.available_items, 'accent-success', icons.box),
                statCard('Total Pengajuan Saya', summary.total_loans, 'accent-primary', icons.clip),
                statCard('Menunggu Persetujuan', summary.pending_loans, 'accent-warning', icons.clock),
                statCard('Sedang Dipinjam', `${summary.active_loans}${summary.overdue_loans ? ` (${summary.overdue_loans} telat)` : ''}`, summary.overdue_loans ? 'accent-danger' : 'accent-info', icons.repeat),
            ].join('');

        const rowsHtml = recentLoans.length
            ? recentLoans.map((loan) => `
                <tr>
                    <td class="fw-600">${UI.escapeHtml(loan.loan_code)}</td>
                    ${isAdmin ? `<td>${UI.escapeHtml(loan.user?.name || '-')}</td>` : ''}
                    <td>${UI.escapeHtml(loan.purpose)}</td>
                    <td>${UI.formatDate(loan.borrow_date)} &rarr; ${UI.formatDate(loan.due_date)}</td>
                    <td>${UI.loanStatusBadge(loan.status, loan.is_overdue)}</td>
                </tr>
            `).join('')
            : '';

        container.innerHTML = `
            ${bannerHtml}
            <div class="stats-grid">${statsHtml}</div>
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Transaksi Peminjaman Terbaru</h3>
                    <a href="#/loans" class="btn btn-outline btn-sm">Lihat Semua</a>
                </div>
                ${recentLoans.length
                    ? `<div class="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Kode</th>
                                    ${isAdmin ? '<th>Peminjam</th>' : ''}
                                    <th>Keperluan</th>
                                    <th>Periode</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>${rowsHtml}</tbody>
                        </table>
                    </div>`
                    : UI.renderEmpty('Belum ada transaksi', 'Pengajuan peminjaman yang dibuat akan tampil di sini.')
                }
            </div>
        `;
    } catch (err) {
        container.innerHTML = UI.renderError(err.message);
    }
};
