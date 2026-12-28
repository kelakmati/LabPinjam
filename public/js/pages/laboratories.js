/**
 * FRONTEND FEATURES — Anggota 2
 *
 * File ini mengelola tampilan dan interaksi halaman Laboratorium:
 * daftar laboratorium, pencarian, pagination, serta operasi CRUD untuk admin.
 * Komunikasi data dilakukan melalui API client pada public/js/api.js.
 */
window.Pages = window.Pages || {};

window.Pages.laboratories = async function (container) {
    const state = { page: 1, search: '' };
    const isAdmin = Auth.isAdmin();

    container.innerHTML = `
        <div class="toolbar">
            <div class="toolbar-filters">
                <input type="search" id="lab-search" placeholder="Cari nama, kode, atau lokasi...">
            </div>
            ${isAdmin ? '<button type="button" class="btn btn-primary" id="btn-add-lab">+ Tambah Laboratorium</button>' : ''}
        </div>
        <div class="card" id="lab-card">${UI.renderLoading('Memuat data laboratorium...')}</div>
    `;

    async function loadLabs() {
        const card = document.getElementById('lab-card');
        if (!card) return;
        card.innerHTML = UI.renderLoading('Memuat data laboratorium...');

        try {
            // BACKEND INTEGRATION:
            // Data laboratorium diambil melalui GET /api/laboratories (search, page, per_page).
            const res = await Api.get('/laboratories', { ...state, per_page: 10 });
            const rows = res.data || [];

            if (!rows.length) {
                card.innerHTML = UI.renderEmpty('Laboratorium kosong', 'Belum ada laboratorium yang sesuai.');
                return;
            }

            card.innerHTML = `
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Kode</th>
                                <th>Nama Laboratorium</th>
                                <th>Lokasi</th>
                                <th>Jumlah Alat</th>
                                ${isAdmin ? '<th>Aksi</th>' : ''}
                            </tr>
                        </thead>
                        <tbody>
                            ${rows.map((lab) => `
                                <tr>
                                    <td class="fw-600">${UI.escapeHtml(lab.code)}</td>
                                    <td>${UI.escapeHtml(lab.name)}</td>
                                    <td>${UI.escapeHtml(lab.location)}</td>
                                    <td><span class="badge badge-info">${lab.items_count ?? 0} alat</span></td>
                                    ${isAdmin ? `
                                        <td>
                                            <div class="table-actions">
                                                <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${lab.id}">Edit</button>
                                                <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${lab.id}" data-name="${UI.escapeHtml(lab.name)}">Hapus</button>
                                            </div>
                                        </td>
                                    ` : ''}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;

            const pagination = UI.renderPagination(res.meta, (p) => {
                state.page = p;
                loadLabs();
            });
            if (pagination) card.appendChild(pagination);

            card.querySelectorAll('[data-action]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.dataset.id);
                    const lab = rows.find((r) => r.id === id);
                    if (btn.dataset.action === 'edit') openFormModal(lab);
                    if (btn.dataset.action === 'delete') {
                        UI.confirmAction({
                            title: 'Hapus Laboratorium',
                            message: `Yakin ingin menghapus "${btn.dataset.name}"?`,
                            confirmLabel: 'Hapus',
                            onConfirm: async () => {
                                await Api.delete(`/laboratories/${id}`);
                                UI.toast('Laboratorium berhasil dihapus.', 'success');
                                loadLabs();
                            },
                        });
                    }
                });
            });
        } catch (err) {
            card.innerHTML = UI.renderError(err.message);
        }
    }

    function openFormModal(lab = null) {
        const isEdit = Boolean(lab);
        UI.openModal({
            title: isEdit ? 'Edit Laboratorium' : 'Tambah Laboratorium',
            bodyHtml: `
                <form id="lab-form" novalidate>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Kode Lab</label>
                            <input type="text" name="code" value="${UI.escapeHtml(lab?.code || '')}" placeholder="LAB-AI">
                            <span class="field-error" data-error-for="code"></span>
                        </div>
                        <div class="form-group">
                            <label>Nama Laboratorium</label>
                            <input type="text" name="name" value="${UI.escapeHtml(lab?.name || '')}" placeholder="Lab Kecerdasan Buatan">
                            <span class="field-error" data-error-for="name"></span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Lokasi</label>
                        <input type="text" name="location" value="${UI.escapeHtml(lab?.location || '')}" placeholder="Gedung Teknik Lantai 3, Ruang 305">
                        <span class="field-error" data-error-for="location"></span>
                    </div>
                </form>
            `,
            footerHtml: `
                <button type="button" class="btn btn-outline" onclick="UI.closeModal()">Batal</button>
                <button type="button" class="btn btn-primary" id="save-lab-btn">Simpan</button>
            `,
        });

        document.getElementById('save-lab-btn').addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            const form = document.getElementById('lab-form');
            UI.clearFormErrors(form);
            btn.disabled = true;

            const payload = {
                code: form.code.value.trim(),
                name: form.name.value.trim(),
                location: form.location.value.trim(),
            };

            try {
                const res = isEdit
                    ? await Api.put(`/laboratories/${lab.id}`, payload)
                    : await Api.post('/laboratories', payload);
                UI.toast(res.message, 'success');
                UI.closeModal();
                loadLabs();
            } catch (err) {
                if (err.status === 422 && err.errors) UI.showFormErrors(form, err.errors);
                else UI.toast(err.message, 'error');
                btn.disabled = false;
            }
        });
    }

    document.getElementById('lab-search').addEventListener('input', UI.debounce((e) => {
        state.search = e.target.value.trim();
        state.page = 1;
        loadLabs();
    }));

    const addBtn = document.getElementById('btn-add-lab');
    if (addBtn) addBtn.addEventListener('click', () => openFormModal(null));

    loadLabs();
};
