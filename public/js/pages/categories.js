/**
 * FRONTEND FEATURES — Anggota 2
 *
 * File ini mengelola tampilan dan interaksi halaman Kategori Alat:
 * daftar kategori, pencarian, pagination, serta operasi CRUD untuk admin.
 * Komunikasi data dilakukan melalui API client pada public/js/api.js.
 */
window.Pages = window.Pages || {};

window.Pages.categories = async function (container) {
    const state = { page: 1, search: '' };
    const isAdmin = Auth.isAdmin();

    container.innerHTML = `
        <div class="toolbar">
            <div class="toolbar-filters">
                <input type="search" id="cat-search" placeholder="Cari kategori...">
            </div>
            ${isAdmin ? '<button type="button" class="btn btn-primary" id="btn-add-cat">+ Tambah Kategori</button>' : ''}
        </div>
        <div class="card" id="cat-card">${UI.renderLoading('Memuat kategori...')}</div>
    `;

    async function loadCategories() {
        const card = document.getElementById('cat-card');
        if (!card) return;
        card.innerHTML = UI.renderLoading('Memuat kategori...');

        try {
            // BACKEND INTEGRATION:
            // Data kategori diambil melalui GET /api/categories (search, page, per_page).
            const res = await Api.get('/categories', { ...state, per_page: 10 });
            const rows = res.data || [];

            if (!rows.length) {
                card.innerHTML = UI.renderEmpty('Kategori kosong', 'Belum ada kategori yang cocok dengan pencarian.');
                return;
            }

            card.innerHTML = `
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Nama Kategori</th>
                                <th>Deskripsi</th>
                                <th>Jumlah Alat</th>
                                ${isAdmin ? '<th>Aksi</th>' : ''}
                            </tr>
                        </thead>
                        <tbody>
                            ${rows.map((cat) => `
                                <tr>
                                    <td class="fw-600">${UI.escapeHtml(cat.name)}</td>
                                    <td>${UI.escapeHtml(cat.description || '-')}</td>
                                    <td><span class="badge badge-info">${cat.items_count ?? 0} alat</span></td>
                                    ${isAdmin ? `
                                        <td>
                                            <div class="table-actions">
                                                <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${cat.id}">Edit</button>
                                                <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${cat.id}" data-name="${UI.escapeHtml(cat.name)}">Hapus</button>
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
                loadCategories();
            });
            if (pagination) card.appendChild(pagination);

            card.querySelectorAll('[data-action]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.dataset.id);
                    const cat = rows.find((r) => r.id === id);
                    if (btn.dataset.action === 'edit') openFormModal(cat);
                    if (btn.dataset.action === 'delete') {
                        UI.confirmAction({
                            title: 'Hapus Kategori',
                            message: `Yakin ingin menghapus kategori "${btn.dataset.name}"?`,
                            confirmLabel: 'Hapus',
                            onConfirm: async () => {
                                await Api.delete(`/categories/${id}`);
                                UI.toast('Kategori berhasil dihapus.', 'success');
                                loadCategories();
                            },
                        });
                    }
                });
            });
        } catch (err) {
            card.innerHTML = UI.renderError(err.message);
        }
    }

    function openFormModal(cat = null) {
        const isEdit = Boolean(cat);
        UI.openModal({
            title: isEdit ? 'Edit Kategori' : 'Tambah Kategori',
            bodyHtml: `
                <form id="cat-form" novalidate>
                    <div class="form-group">
                        <label>Nama Kategori</label>
                        <input type="text" name="name" value="${UI.escapeHtml(cat?.name || '')}" placeholder="Contoh: Sensor & Modul">
                        <span class="field-error" data-error-for="name"></span>
                    </div>
                    <div class="form-group">
                        <label>Deskripsi</label>
                        <textarea name="description" rows="3" placeholder="Keterangan singkat kategori">${UI.escapeHtml(cat?.description || '')}</textarea>
                        <span class="field-error" data-error-for="description"></span>
                    </div>
                </form>
            `,
            footerHtml: `
                <button type="button" class="btn btn-outline" onclick="UI.closeModal()">Batal</button>
                <button type="button" class="btn btn-primary" id="save-cat-btn">Simpan</button>
            `,
        });

        document.getElementById('save-cat-btn').addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            const form = document.getElementById('cat-form');
            UI.clearFormErrors(form);
            btn.disabled = true;

            const payload = {
                name: form.name.value.trim(),
                description: form.description.value.trim() || null,
            };

            try {
                const res = isEdit
                    ? await Api.put(`/categories/${cat.id}`, payload)
                    : await Api.post('/categories', payload);
                UI.toast(res.message, 'success');
                UI.closeModal();
                loadCategories();
            } catch (err) {
                if (err.status === 422 && err.errors) UI.showFormErrors(form, err.errors);
                else UI.toast(err.message, 'error');
                btn.disabled = false;
            }
        });
    }

    document.getElementById('cat-search').addEventListener('input', UI.debounce((e) => {
        state.search = e.target.value.trim();
        state.page = 1;
        loadCategories();
    }));

    const addBtn = document.getElementById('btn-add-cat');
    if (addBtn) addBtn.addEventListener('click', () => openFormModal(null));

    loadCategories();
};
