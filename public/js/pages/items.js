/**
 * FRONTEND FEATURES — Anggota 2
 *
 * File ini mengelola tampilan dan interaksi halaman katalog alat:
 * daftar alat, detail modal, pencarian, filter kategori/lab/kondisi/stok,
 * pagination, indikator ketersediaan stok, dan form CRUD admin.
 * Pengambilan serta pengiriman data dilakukan melalui public/js/api.js.
 */
window.Pages = window.Pages || {};

window.Pages.items = async function (container) {
    const state = {
        page: 1,
        search: '',
        category_id: '',
        laboratory_id: '',
        condition: '',
        available_only: '',
    };

    let categories = [];
    let laboratories = [];

    container.innerHTML = `
        <div class="toolbar">
            <div class="toolbar-filters">
                <input type="search" id="item-search" placeholder="Cari kode atau nama alat...">
                <select id="item-category-filter"><option value="">Semua Kategori</option></select>
                <select id="item-lab-filter"><option value="">Semua Lab</option></select>
                <select id="item-condition-filter">
                    <option value="">Semua Kondisi</option>
                    <option value="baik">Baik</option>
                    <option value="rusak_ringan">Rusak Ringan</option>
                    <option value="maintenance">Maintenance</option>
                </select>
                <select id="item-available-filter">
                    <option value="">Semua Status Stok</option>
                    <option value="1">Hanya Tersedia</option>
                </select>
            </div>
            ${Auth.isAdmin() ? '<button type="button" class="btn btn-primary" id="btn-add-item">+ Tambah Alat</button>' : ''}
        </div>
        <div class="card" id="items-card">
            ${UI.renderLoading('Memuat katalog alat...')}
        </div>
    `;

    try {
        const [catRes, labRes] = await Promise.all([
            Api.get('/categories', { all: 1 }),
            Api.get('/laboratories', { all: 1 }),
        ]);
        categories = catRes.data || [];
        laboratories = labRes.data || [];

        const catSel = document.getElementById('item-category-filter');
        categories.forEach((c) => {
            catSel.insertAdjacentHTML('beforeend', `<option value="${c.id}">${UI.escapeHtml(c.name)}</option>`);
        });

        const labSel = document.getElementById('item-lab-filter');
        laboratories.forEach((l) => {
            labSel.insertAdjacentHTML('beforeend', `<option value="${l.id}">${UI.escapeHtml(l.name)}</option>`);
        });
    } catch (err) {
        UI.toast('Gagal memuat opsi filter kategori/lab.', 'error');
    }

    async function loadItems() {
        const card = document.getElementById('items-card');
        if (!card) return;
        card.innerHTML = UI.renderLoading('Memuat data alat...');

        try {
            // BACKEND INTEGRATION:
            // Data diambil melalui endpoint GET /api/items dengan query parameter
            // search, category_id, laboratory_id, condition, available_only, page, dan per_page.
            const res = await Api.get('/items', { ...state, per_page: 10 });
            const items = res.data || [];

            if (!items.length) {
                card.innerHTML = UI.renderEmpty('Alat tidak ditemukan', 'Coba ubah kata kunci pencarian atau filter.');
                return;
            }

            const isAdmin = Auth.isAdmin();
            const rows = items.map((item) => {
                const ratio = item.total_stock > 0 ? Math.round((item.available_stock / item.total_stock) * 100) : 0;
                const barCls = ratio >= 60 ? 'stock-high' : (ratio >= 25 ? 'stock-mid' : 'stock-low');
                return `
                <tr>
                    <td class="fw-600">${UI.escapeHtml(item.item_code)}</td>
                    <td>
                        <div class="fw-600">${UI.escapeHtml(item.name)}</div>
                        <div class="text-muted text-sm">${UI.escapeHtml(item.description || '')}</div>
                    </td>
                    <td>${UI.escapeHtml(item.category?.name || '-')}</td>
                    <td>${UI.escapeHtml(item.laboratory?.name || '-')}</td>
                    <td>
                        <div class="stock-meter">
                            <div class="stock-meter-text"><strong>${item.available_stock}</strong> / ${item.total_stock} unit</div>
                            <div class="stock-bar"><div class="stock-bar-fill ${barCls}" style="width:${ratio}%"></div></div>
                        </div>
                    </td>
                    <td>${UI.conditionBadge(item.condition)}</td>
                    <td>
                        <div class="table-actions">
                            <button type="button" class="btn btn-outline btn-sm" data-action="detail" data-id="${item.id}">Detail</button>
                            ${isAdmin ? `
                                <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${item.id}">Edit</button>
                                <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${item.id}" data-name="${UI.escapeHtml(item.name)}">Hapus</button>
                            ` : ''}
                        </div>
                    </td>
                </tr>
            `;
            }).join('');

            card.innerHTML = `
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Kode</th>
                                <th>Nama Alat</th>
                                <th>Kategori</th>
                                <th>Laboratorium</th>
                                <th>Stok Tersedia</th>
                                <th>Kondisi</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            `;

            const pagination = UI.renderPagination(res.meta, (newPage) => {
                state.page = newPage;
                loadItems();
            });
            if (pagination) card.appendChild(pagination);

            card.querySelectorAll('[data-action]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.dataset.id);
                    const item = items.find((i) => i.id === id);
                    if (btn.dataset.action === 'detail') openDetailModal(item);
                    if (btn.dataset.action === 'edit') openFormModal(item);
                    if (btn.dataset.action === 'delete') confirmDelete(id, btn.dataset.name);
                });
            });
        } catch (err) {
            card.innerHTML = UI.renderError(err.message);
        }
    }

    function openDetailModal(item) {
        UI.openModal({
            title: `Detail Alat — ${item.item_code}`,
            bodyHtml: `
                <div class="detail-grid">
                    <div class="detail-label">Nama Alat</div><div>${UI.escapeHtml(item.name)}</div>
                    <div class="detail-label">Kategori</div><div>${UI.escapeHtml(item.category?.name || '-')}</div>
                    <div class="detail-label">Laboratorium</div><div>${UI.escapeHtml(item.laboratory?.name || '-')} (${UI.escapeHtml(item.laboratory?.location || '-')})</div>
                    <div class="detail-label">Total Stok</div><div>${item.total_stock} unit</div>
                    <div class="detail-label">Stok Tersedia</div><div>${item.available_stock} unit</div>
                    <div class="detail-label">Kondisi</div><div>${UI.conditionBadge(item.condition)}</div>
                    <div class="detail-label">Deskripsi</div><div>${UI.escapeHtml(item.description || '-')}</div>
                </div>
            `,
            footerHtml: '<button type="button" class="btn btn-outline" onclick="UI.closeModal()">Tutup</button>',
        });
    }

    function openFormModal(item = null) {
        const isEdit = Boolean(item);
        const catOptions = categories.map((c) =>
            `<option value="${c.id}" ${item?.category_id === c.id ? 'selected' : ''}>${UI.escapeHtml(c.name)}</option>`
        ).join('');
        const labOptions = laboratories.map((l) =>
            `<option value="${l.id}" ${item?.laboratory_id === l.id ? 'selected' : ''}>${UI.escapeHtml(l.name)}</option>`
        ).join('');

        UI.openModal({
            title: isEdit ? 'Edit Data Alat' : 'Tambah Alat Baru',
            bodyHtml: `
                <form id="item-form" novalidate>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Kode Alat</label>
                            <input type="text" name="item_code" value="${UI.escapeHtml(item?.item_code || '')}" placeholder="ALT-011">
                            <span class="field-error" data-error-for="item_code"></span>
                        </div>
                        <div class="form-group">
                            <label>Kondisi</label>
                            <select name="condition">
                                <option value="baik" ${item?.condition === 'baik' ? 'selected' : ''}>Baik</option>
                                <option value="rusak_ringan" ${item?.condition === 'rusak_ringan' ? 'selected' : ''}>Rusak Ringan</option>
                                <option value="maintenance" ${item?.condition === 'maintenance' ? 'selected' : ''}>Maintenance</option>
                            </select>
                            <span class="field-error" data-error-for="condition"></span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Nama Alat</label>
                        <input type="text" name="name" value="${UI.escapeHtml(item?.name || '')}" placeholder="Contoh: Proyektor BenQ">
                        <span class="field-error" data-error-for="name"></span>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Kategori</label>
                            <select name="category_id">${catOptions}</select>
                            <span class="field-error" data-error-for="category_id"></span>
                        </div>
                        <div class="form-group">
                            <label>Laboratorium</label>
                            <select name="laboratory_id">${labOptions}</select>
                            <span class="field-error" data-error-for="laboratory_id"></span>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Total Stok</label>
                            <input type="number" name="total_stock" min="0" value="${item?.total_stock ?? 1}">
                            <span class="field-error" data-error-for="total_stock"></span>
                        </div>
                        <div class="form-group">
                            <label>Stok Tersedia</label>
                            <input type="number" name="available_stock" min="0" value="${item?.available_stock ?? 1}">
                            <span class="field-error" data-error-for="available_stock"></span>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Deskripsi</label>
                        <textarea name="description" rows="3" placeholder="Spesifikasi singkat alat">${UI.escapeHtml(item?.description || '')}</textarea>
                        <span class="field-error" data-error-for="description"></span>
                    </div>
                </form>
            `,
            footerHtml: `
                <button type="button" class="btn btn-outline" onclick="UI.closeModal()">Batal</button>
                <button type="button" class="btn btn-primary" id="save-item-btn">${isEdit ? 'Simpan Perubahan' : 'Simpan Alat'}</button>
            `,
        });

        document.getElementById('save-item-btn').addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            const form = document.getElementById('item-form');
            UI.clearFormErrors(form);
            btn.disabled = true;
            btn.textContent = 'Menyimpan...';

            const payload = {
                item_code: form.item_code.value.trim(),
                name: form.name.value.trim(),
                category_id: Number(form.category_id.value),
                laboratory_id: Number(form.laboratory_id.value),
                total_stock: Number(form.total_stock.value),
                available_stock: Number(form.available_stock.value),
                condition: form.condition.value,
                description: form.description.value.trim() || null,
            };

            try {
                // BACKEND INTEGRATION:
                // Tambah alat melalui POST /api/items; ubah alat melalui PUT /api/items/{id}.
                const res = isEdit
                    ? await Api.put(`/items/${item.id}`, payload)
                    : await Api.post('/items', payload);
                UI.toast(res.message || 'Data alat tersimpan.', 'success');
                UI.closeModal();
                loadItems();
            } catch (err) {
                if (err.status === 422 && err.errors) {
                    UI.showFormErrors(form, err.errors);
                } else {
                    UI.toast(err.message, 'error');
                }
                btn.disabled = false;
                btn.textContent = isEdit ? 'Simpan Perubahan' : 'Simpan Alat';
            }
        });
    }

    function confirmDelete(id, name) {
        UI.confirmAction({
            title: 'Hapus Alat',
            message: `Yakin ingin menghapus alat "${name}"?`,
            confirmLabel: 'Hapus',
            onConfirm: async () => {
                await Api.delete(`/items/${id}`);
                UI.toast('Alat berhasil dihapus.', 'success');
                loadItems();
            },
        });
    }

    document.getElementById('item-search').addEventListener('input', UI.debounce((e) => {
        state.search = e.target.value.trim();
        state.page = 1;
        loadItems();
    }));

    ['item-category-filter', 'item-lab-filter', 'item-condition-filter', 'item-available-filter'].forEach((id) => {
        document.getElementById(id).addEventListener('change', (e) => {
            if (id === 'item-category-filter') state.category_id = e.target.value;
            if (id === 'item-lab-filter') state.laboratory_id = e.target.value;
            if (id === 'item-condition-filter') state.condition = e.target.value;
            if (id === 'item-available-filter') state.available_only = e.target.value;
            state.page = 1;
            loadItems();
        });
    });

    const addBtn = document.getElementById('btn-add-item');
    if (addBtn) {
        addBtn.addEventListener('click', () => openFormModal(null));
    }

    loadItems();
};
