/**
 * FRONTEND FEATURES — Anggota 2
 *
 * File ini mengelola halaman Transaksi Peminjaman & Pengembalian:
 * pengajuan multi-alat, riwayat transaksi, pencarian, filter status/keterlambatan,
 * pagination, edit/batal pengajuan, persetujuan/penolakan/pengembalian admin,
 * serta bukti QR Code dengan fallback teks jika layanan eksternal tidak terjangkau.
 * Komunikasi data dilakukan melalui API client pada public/js/api.js.
 */
window.Pages = window.Pages || {};

window.Pages.loans = async function (container) {
    const state = {
        page: 1,
        search: '',
        status: '',
        overdue: '',
    };

    const isAdmin = Auth.isAdmin();

    container.innerHTML = `
        <div class="toolbar">
            <div class="toolbar-filters">
                <input type="search" id="loan-search" placeholder="Cari kode, keperluan, peminjam...">
                <select id="loan-status-filter">
                    <option value="">Semua Status</option>
                    <option value="pending">Menunggu</option>
                    <option value="approved">Dipinjam</option>
                    <option value="returned">Dikembalikan</option>
                    <option value="rejected">Ditolak</option>
                    <option value="cancelled">Dibatalkan</option>
                </select>
                <select id="loan-overdue-filter">
                    <option value="">Semua Waktu</option>
                    <option value="1">Hanya Terlambat</option>
                </select>
            </div>
            <button type="button" class="btn btn-primary" id="btn-add-loan">+ Ajukan Peminjaman</button>
        </div>
        <div class="card" id="loans-card">${UI.renderLoading('Memuat data peminjaman...')}</div>
    `;

    async function loadLoans() {
        const card = document.getElementById('loans-card');
        if (!card) return;
        card.innerHTML = UI.renderLoading('Memuat data peminjaman...');

        try {
            // BACKEND INTEGRATION:
            // Daftar transaksi diambil melalui GET /api/loans dengan parameter
            // search, status, overdue, page, dan per_page.
            const res = await Api.get('/loans', { ...state, per_page: 10 });
            const loans = res.data || [];

            if (!loans.length) {
                card.innerHTML = UI.renderEmpty('Belum ada peminjaman', 'Klik "+ Ajukan Peminjaman" untuk membuat pengajuan baru.');
                return;
            }

            const rows = loans.map((loan) => {
                const isOwner = loan.user_id === Auth.getUser()?.id;
                const itemCount = loan.total_quantity ?? (loan.items?.reduce((s, i) => s + i.quantity, 0) || 0);

                let actions = `<button type="button" class="btn btn-outline btn-sm" data-action="detail" data-id="${loan.id}">Detail</button>`;

                if (isAdmin && loan.status === 'pending') {
                    actions += `<button type="button" class="btn btn-success btn-sm" data-action="approve" data-id="${loan.id}">Setujui</button>`;
                    actions += `<button type="button" class="btn btn-danger btn-sm" data-action="reject" data-id="${loan.id}">Tolak</button>`;
                }
                if (isAdmin && loan.status === 'approved') {
                    actions += `<button type="button" class="btn btn-warning btn-sm" data-action="return" data-id="${loan.id}">Kembalikan</button>`;
                }
                if (isOwner && loan.status === 'pending') {
                    actions += `<button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${loan.id}">Edit</button>`;
                    actions += `<button type="button" class="btn btn-danger btn-sm" data-action="cancel" data-id="${loan.id}">Batal</button>`;
                }
                if ((isAdmin || isOwner) && loan.status !== 'approved') {
                    actions += `<button type="button" class="btn btn-outline btn-sm" data-action="delete" data-id="${loan.id}">Hapus</button>`;
                }

                return `
                    <tr>
                        <td class="fw-600">${UI.escapeHtml(loan.loan_code)}</td>
                        ${isAdmin ? `<td>${UI.escapeHtml(loan.user?.name || '-')}</td>` : ''}
                        <td>
                            <div class="fw-600">${itemCount} unit</div>
                            <div class="text-muted text-sm">${UI.escapeHtml(loan.purpose)}</div>
                        </td>
                        <td>${UI.formatDate(loan.borrow_date)} &rarr; ${UI.formatDate(loan.due_date)}</td>
                        <td>${UI.loanStatusBadge(loan.status, loan.is_overdue)}</td>
                        <td><div class="table-actions">${actions}</div></td>
                    </tr>
                `;
            }).join('');

            card.innerHTML = `
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Kode</th>
                                ${isAdmin ? '<th>Peminjam</th>' : ''}
                                <th>Alat &amp; Keperluan</th>
                                <th>Periode</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            `;

            const pagination = UI.renderPagination(res.meta, (p) => {
                state.page = p;
                loadLoans();
            });
            if (pagination) card.appendChild(pagination);

            card.querySelectorAll('[data-action]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.dataset.id);
                    const loan = loans.find((l) => l.id === id);
                    const action = btn.dataset.action;
                    if (action === 'detail') openDetailModal(loan);
                    if (action === 'edit') openEditModal(loan);
                    if (action === 'approve') confirmApprove(loan);
                    if (action === 'reject') openRejectModal(loan);
                    if (action === 'return') openReturnModal(loan);
                    if (action === 'cancel') confirmCancel(loan);
                    if (action === 'delete') confirmDelete(loan);
                });
            });
        } catch (err) {
            card.innerHTML = UI.renderError(err.message);
        }
    }

    function openDetailModal(loan) {
        const itemsHtml = (loan.items || []).map((li) => `
            <tr>
                <td>${UI.escapeHtml(li.item?.item_code || '-')}</td>
                <td>${UI.escapeHtml(li.item?.name || '-')}</td>
                <td>${li.quantity} unit</td>
                <td>${UI.escapeHtml(li.return_condition || '-')}</td>
            </tr>
        `).join('');

        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(loan.loan_code)}`;

        UI.openModal({
            title: `Detail Peminjaman — ${loan.loan_code}`,
            bodyHtml: `
                <div class="detail-grid">
                    <div class="detail-label">Peminjam</div><div>${UI.escapeHtml(loan.user?.name || '-')}</div>
                    <div class="detail-label">Status</div><div>${UI.loanStatusBadge(loan.status, loan.is_overdue)}</div>
                    <div class="detail-label">Tgl Pinjam</div><div>${UI.formatDate(loan.borrow_date)}</div>
                    <div class="detail-label">Batas Kembali</div><div>${UI.formatDate(loan.due_date)}</div>
                    <div class="detail-label">Tgl Kembali</div><div>${UI.formatDate(loan.return_date)}</div>
                    <div class="detail-label">Keperluan</div><div>${UI.escapeHtml(loan.purpose)}</div>
                    <div class="detail-label">Diproses Oleh</div><div>${UI.escapeHtml(loan.approver?.name || '-')}</div>
                    <div class="detail-label">Catatan Admin</div><div>${UI.escapeHtml(loan.admin_note || '-')}</div>
                </div>
                <div class="table-wrap" style="border:1px solid var(--color-border);border-radius:var(--radius-sm);">
                    <table>
                        <thead>
                            <tr><th>Kode</th><th>Nama Alat</th><th>Jumlah</th><th>Kondisi Kembali</th></tr>
                        </thead>
                        <tbody>${itemsHtml}</tbody>
                    </table>
                </div>
                <div class="qr-box">
                    <div class="text-sm text-muted mb-2">QR Code Bukti Peminjaman</div>
                    <img id="loan-qr-img" src="${qrUrl}" alt="QR Code ${UI.escapeHtml(loan.loan_code)}">
                    <div id="loan-qr-fallback" class="qr-fallback hidden">${UI.escapeHtml(loan.loan_code)}</div>
                    <div class="text-sm text-muted mt-2">${UI.escapeHtml(loan.loan_code)}</div>
                </div>
            `,
            footerHtml: '<button type="button" class="btn btn-outline" onclick="UI.closeModal()">Tutup</button>',
        });

        const qrImg = document.getElementById('loan-qr-img');
        const qrFallback = document.getElementById('loan-qr-fallback');
        if (qrImg && qrFallback) {
            qrImg.addEventListener('error', () => {
                qrImg.classList.add('hidden');
                qrFallback.classList.remove('hidden');
            });
        }
    }

    async function openCreateModal() {
        let availableItems = [];
        try {
            const res = await Api.get('/items', { available_only: 1, all: 1 });
            availableItems = res.data || [];
        } catch (err) {
            UI.toast('Gagal memuat daftar alat tersedia.', 'error');
            return;
        }

        if (!availableItems.length) {
            UI.toast('Saat ini tidak ada alat yang tersedia untuk dipinjam.', 'error');
            return;
        }

        const today = new Date().toISOString().slice(0, 10);
        const defaultDue = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
        const optionsHtml = availableItems.map((i) =>
            `<option value="${i.id}">${UI.escapeHtml(i.item_code)} — ${UI.escapeHtml(i.name)} (Stok: ${i.available_stock})</option>`
        ).join('');

        UI.openModal({
            title: 'Ajukan Peminjaman Alat',
            bodyHtml: `
                <form id="loan-form" novalidate>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Tanggal Pinjam</label>
                            <input type="date" name="borrow_date" value="${today}">
                            <span class="field-error" data-error-for="borrow_date"></span>
                        </div>
                        <div class="form-group">
                            <label>Rencana Kembali</label>
                            <input type="date" name="due_date" value="${defaultDue}">
                            <span class="field-error" data-error-for="due_date"></span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Keperluan Peminjaman</label>
                        <textarea name="purpose" rows="2" placeholder="Contoh: Praktikum mandiri / presentasi tugas besar"></textarea>
                        <span class="field-error" data-error-for="purpose"></span>
                    </div>
                    <div class="form-group">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                            <label style="margin:0;">Daftar Alat</label>
                            <button type="button" class="btn btn-outline btn-sm" id="add-item-row-btn">+ Tambah Baris</button>
                        </div>
                        <div id="loan-items-container"></div>
                        <span class="field-error" data-error-for="items"></span>
                    </div>
                </form>
            `,
            footerHtml: `
                <button type="button" class="btn btn-outline" onclick="UI.closeModal()">Batal</button>
                <button type="button" class="btn btn-primary" id="submit-loan-btn">Kirim Pengajuan</button>
            `,
        });

        const rowsContainer = document.getElementById('loan-items-container');

        function addRow() {
            const row = document.createElement('div');
            row.className = 'loan-item-row';
            row.innerHTML = `
                <select class="loan-item-select">${optionsHtml}</select>
                <input type="number" class="loan-item-qty" min="1" value="1">
                <button type="button" class="btn btn-danger btn-sm remove-row-btn" title="Hapus baris">&times;</button>
            `;
            row.querySelector('.remove-row-btn').addEventListener('click', () => {
                if (rowsContainer.children.length > 1) row.remove();
            });
            rowsContainer.appendChild(row);
        }

        addRow();
        document.getElementById('add-item-row-btn').addEventListener('click', addRow);

        document.getElementById('submit-loan-btn').addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            const form = document.getElementById('loan-form');
            UI.clearFormErrors(form);
            btn.disabled = true;
            btn.textContent = 'Mengirim...';

            const items = Array.from(rowsContainer.querySelectorAll('.loan-item-row')).map((row) => ({
                item_id: Number(row.querySelector('.loan-item-select').value),
                quantity: Number(row.querySelector('.loan-item-qty').value),
            }));

            const payload = {
                borrow_date: form.borrow_date.value,
                due_date: form.due_date.value,
                purpose: form.purpose.value.trim(),
                items,
            };

            try {
                // BACKEND INTEGRATION:
                // Mengirim pengajuan peminjaman multi-alat melalui POST /api/loans.
                // Payload mengikuti kontrak: { borrow_date, due_date, purpose, items: [{ item_id, quantity }] }.
                const res = await Api.post('/loans', payload);
                UI.toast(res.message, 'success');
                UI.closeModal();
                loadLoans();
            } catch (err) {
                if (err.status === 422 && err.errors && Object.keys(err.errors).length) {
                    UI.showFormErrors(form, err.errors);
                } else {
                    UI.toast(err.message, 'error');
                }
                btn.disabled = false;
                btn.textContent = 'Kirim Pengajuan';
            }
        });
    }

    function openEditModal(loan) {
        UI.openModal({
            title: `Edit Pengajuan — ${loan.loan_code}`,
            bodyHtml: `
                <form id="edit-loan-form" novalidate>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Tanggal Pinjam</label>
                            <input type="date" name="borrow_date" value="${loan.borrow_date}">
                            <span class="field-error" data-error-for="borrow_date"></span>
                        </div>
                        <div class="form-group">
                            <label>Rencana Kembali</label>
                            <input type="date" name="due_date" value="${loan.due_date}">
                            <span class="field-error" data-error-for="due_date"></span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Keperluan</label>
                        <textarea name="purpose" rows="3">${UI.escapeHtml(loan.purpose)}</textarea>
                        <span class="field-error" data-error-for="purpose"></span>
                    </div>
                </form>
            `,
            footerHtml: `
                <button type="button" class="btn btn-outline" onclick="UI.closeModal()">Batal</button>
                <button type="button" class="btn btn-primary" id="save-edit-loan-btn">Simpan</button>
            `,
        });

        document.getElementById('save-edit-loan-btn').addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            const form = document.getElementById('edit-loan-form');
            UI.clearFormErrors(form);
            btn.disabled = true;

            try {
                const res = await Api.patch(`/loans/${loan.id}`, {
                    borrow_date: form.borrow_date.value,
                    due_date: form.due_date.value,
                    purpose: form.purpose.value.trim(),
                });
                UI.toast(res.message, 'success');
                UI.closeModal();
                loadLoans();
            } catch (err) {
                if (err.status === 422 && err.errors) UI.showFormErrors(form, err.errors);
                else UI.toast(err.message, 'error');
                btn.disabled = false;
            }
        });
    }

    function confirmApprove(loan) {
        UI.confirmAction({
            title: 'Setujui Peminjaman',
            message: `Setujui pengajuan ${loan.loan_code}? Stok alat akan berkurang otomatis.`,
            confirmLabel: 'Setujui',
            confirmClass: 'btn-success',
            onConfirm: async () => {
                const res = await Api.patch(`/loans/${loan.id}/approve`);
                UI.toast(res.message, 'success');
                loadLoans();
            },
        });
    }

    function openRejectModal(loan) {
        UI.openModal({
            title: `Tolak Pengajuan — ${loan.loan_code}`,
            bodyHtml: `
                <form id="reject-form" novalidate>
                    <div class="form-group">
                        <label>Alasan Penolakan</label>
                        <textarea name="admin_note" rows="3" placeholder="Tuliskan alasan penolakan..."></textarea>
                        <span class="field-error" data-error-for="admin_note"></span>
                    </div>
                </form>
            `,
            footerHtml: `
                <button type="button" class="btn btn-outline" onclick="UI.closeModal()">Batal</button>
                <button type="button" class="btn btn-danger" id="confirm-reject-btn">Tolak Pengajuan</button>
            `,
        });

        document.getElementById('confirm-reject-btn').addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            const form = document.getElementById('reject-form');
            UI.clearFormErrors(form);
            btn.disabled = true;

            try {
                const res = await Api.patch(`/loans/${loan.id}/reject`, {
                    admin_note: form.admin_note.value.trim(),
                });
                UI.toast(res.message, 'success');
                UI.closeModal();
                loadLoans();
            } catch (err) {
                if (err.status === 422 && err.errors) UI.showFormErrors(form, err.errors);
                else UI.toast(err.message, 'error');
                btn.disabled = false;
            }
        });
    }

    function openReturnModal(loan) {
        const today = new Date().toISOString().slice(0, 10);
        const itemInputs = (loan.items || []).map((li) => `
            <div class="form-group">
                <label>${UI.escapeHtml(li.item?.name || '-')} (${li.quantity} unit) — Kondisi Saat Kembali</label>
                <input type="text" class="return-condition-input" data-item-id="${li.item_id}" value="Baik dan lengkap">
            </div>
        `).join('');

        UI.openModal({
            title: `Catat Pengembalian — ${loan.loan_code}`,
            bodyHtml: `
                <form id="return-form" novalidate>
                    <div class="form-group">
                        <label>Tanggal Pengembalian</label>
                        <input type="date" name="return_date" value="${today}">
                    </div>
                    ${itemInputs}
                    <div class="form-group">
                        <label>Catatan Admin</label>
                        <textarea name="admin_note" rows="2" placeholder="Catatan tambahan pengembalian (opsional)"></textarea>
                    </div>
                </form>
            `,
            footerHtml: `
                <button type="button" class="btn btn-outline" onclick="UI.closeModal()">Batal</button>
                <button type="button" class="btn btn-success" id="confirm-return-btn">Konfirmasi Kembali</button>
            `,
        });

        document.getElementById('confirm-return-btn').addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            const form = document.getElementById('return-form');
            btn.disabled = true;

            const items = Array.from(form.querySelectorAll('.return-condition-input')).map((input) => ({
                item_id: Number(input.dataset.itemId),
                return_condition: input.value.trim() || 'Baik dan lengkap',
            }));

            try {
                const res = await Api.patch(`/loans/${loan.id}/return`, {
                    return_date: form.return_date.value,
                    admin_note: form.admin_note.value.trim() || null,
                    items,
                });
                UI.toast(res.message, 'success');
                UI.closeModal();
                loadLoans();
            } catch (err) {
                UI.toast(err.message, 'error');
                btn.disabled = false;
            }
        });
    }

    function confirmCancel(loan) {
        UI.confirmAction({
            title: 'Batalkan Pengajuan',
            message: `Yakin ingin membatalkan pengajuan ${loan.loan_code}?`,
            confirmLabel: 'Batalkan',
            onConfirm: async () => {
                const res = await Api.patch(`/loans/${loan.id}/cancel`);
                UI.toast(res.message, 'success');
                loadLoans();
            },
        });
    }

    function confirmDelete(loan) {
        UI.confirmAction({
            title: 'Hapus Peminjaman',
            message: `Hapus data peminjaman ${loan.loan_code} secara permanen?`,
            confirmLabel: 'Hapus',
            onConfirm: async () => {
                await Api.delete(`/loans/${loan.id}`);
                UI.toast('Data peminjaman dihapus.', 'success');
                loadLoans();
            },
        });
    }

    document.getElementById('loan-search').addEventListener('input', UI.debounce((e) => {
        state.search = e.target.value.trim();
        state.page = 1;
        loadLoans();
    }));

    document.getElementById('loan-status-filter').addEventListener('change', (e) => {
        state.status = e.target.value;
        state.page = 1;
        loadLoans();
    });

    document.getElementById('loan-overdue-filter').addEventListener('change', (e) => {
        state.overdue = e.target.value;
        state.page = 1;
        loadLoans();
    });

    document.getElementById('btn-add-loan').addEventListener('click', openCreateModal);

    loadLoans();
};
