/**
 * FRONTEND CORE — Anggota 1
 *
 * File ini menyediakan helper komponen UI bersama untuk seluruh halaman:
 * toast notification, modal dialog, konfirmasi tindakan, penanganan pesan
 * validasi form (HTTP 422), loading state, empty state, pagination, dan badge.
 */
window.UI = (function () {
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalFooter = document.getElementById('modal-footer');
    const modalCloseBtn = document.getElementById('modal-close');
    const toastContainer = document.getElementById('toast-container');

    function escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function toast(message, type = 'success') {
        const el = document.createElement('div');
        el.className = `toast toast-${type}`;
        el.textContent = message;
        toastContainer.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transition = 'opacity 0.25s ease';
            setTimeout(() => el.remove(), 250);
        }, 3200);
    }

    function openModal({ title, bodyHtml, footerHtml = '' }) {
        modalTitle.textContent = title;
        modalBody.innerHTML = bodyHtml;
        if (footerHtml) {
            modalFooter.innerHTML = footerHtml;
            modalFooter.classList.remove('hidden');
        } else {
            modalFooter.innerHTML = '';
            modalFooter.classList.add('hidden');
        }
        modalBackdrop.classList.remove('hidden');
    }

    function closeModal() {
        modalBackdrop.classList.add('hidden');
        modalBody.innerHTML = '';
        modalFooter.innerHTML = '';
    }

    modalCloseBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modalBackdrop.classList.contains('hidden')) {
            closeModal();
        }
    });

    function confirmAction({ title, message, confirmLabel = 'Ya, Lanjutkan', confirmClass = 'btn-danger', onConfirm }) {
        openModal({
            title,
            bodyHtml: `<p style="margin:0">${escapeHtml(message)}</p>`,
            footerHtml: `
                <button type="button" class="btn btn-outline" id="confirm-cancel-btn">Batal</button>
                <button type="button" class="btn ${confirmClass}" id="confirm-ok-btn">${escapeHtml(confirmLabel)}</button>
            `,
        });

        document.getElementById('confirm-cancel-btn').addEventListener('click', closeModal);
        document.getElementById('confirm-ok-btn').addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            btn.disabled = true;
            btn.textContent = 'Memproses...';
            try {
                await onConfirm();
                closeModal();
            } catch (err) {
                toast(err.message || 'Tindakan gagal diproses.', 'error');
                btn.disabled = false;
                btn.textContent = confirmLabel;
            }
        });
    }

    function clearFormErrors(form) {
        form.querySelectorAll('.field-error').forEach((el) => {
            el.textContent = '';
        });
        form.querySelectorAll('.input-error').forEach((el) => {
            el.classList.remove('input-error');
        });
    }

    function showFormErrors(form, errors = {}) {
        clearFormErrors(form);
        Object.entries(errors).forEach(([field, messages]) => {
            const errEl = form.querySelector(`[data-error-for="${field}"]`);
            if (errEl) {
                errEl.textContent = Array.isArray(messages) ? messages[0] : String(messages);
            }
            const input = form.querySelector(`[name="${field}"]`);
            if (input) {
                input.classList.add('input-error');
            }
        });
    }

    function renderLoading(message = 'Memuat data...') {
        return `<div class="loading-box"><div class="spinner"></div><div>${escapeHtml(message)}</div></div>`;
    }

    function renderEmpty(title = 'Data tidak ditemukan', subtitle = 'Belum ada data yang sesuai dengan filter Anda.') {
        return `<div class="empty-state"><h4>${escapeHtml(title)}</h4><div>${escapeHtml(subtitle)}</div></div>`;
    }

    function renderError(message = 'Gagal memuat data.') {
        return `<div class="error-state"><h4>Terjadi Kesalahan</h4><div>${escapeHtml(message)}</div></div>`;
    }

    function renderPagination(meta, onPageChange) {
        if (!meta || meta.last_page <= 1) return '';
        const container = document.createElement('div');
        container.className = 'pagination';
        container.innerHTML = `
            <div>Halaman <strong>${meta.current_page}</strong> dari <strong>${meta.last_page}</strong> (${meta.total} data)</div>
            <div class="pagination-controls">
                <button type="button" class="btn btn-outline btn-sm" data-page="${meta.current_page - 1}" ${meta.current_page <= 1 ? 'disabled' : ''}>Sebelumnya</button>
                <button type="button" class="btn btn-outline btn-sm" data-page="${meta.current_page + 1}" ${meta.current_page >= meta.last_page ? 'disabled' : ''}>Berikutnya</button>
            </div>
        `;
        container.querySelectorAll('button[data-page]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const page = Number(btn.dataset.page);
                if (page >= 1 && page <= meta.last_page) onPageChange(page);
            });
        });
        return container;
    }

    function conditionBadge(condition) {
        const map = {
            baik: { label: 'Baik', cls: 'badge-success' },
            rusak_ringan: { label: 'Rusak Ringan', cls: 'badge-warning' },
            maintenance: { label: 'Maintenance', cls: 'badge-danger' },
        };
        const info = map[condition] || { label: condition, cls: 'badge-muted' };
        return `<span class="badge ${info.cls}">${escapeHtml(info.label)}</span>`;
    }

    function loanStatusBadge(status, isOverdue = false) {
        if (isOverdue) {
            return '<span class="badge badge-danger">Terlambat</span>';
        }
        const map = {
            pending: { label: 'Menunggu', cls: 'badge-warning' },
            approved: { label: 'Dipinjam', cls: 'badge-info' },
            rejected: { label: 'Ditolak', cls: 'badge-danger' },
            returned: { label: 'Dikembalikan', cls: 'badge-success' },
            cancelled: { label: 'Dibatalkan', cls: 'badge-muted' },
        };
        const info = map[status] || { label: status, cls: 'badge-muted' };
        return `<span class="badge ${info.cls}">${escapeHtml(info.label)}</span>`;
    }

    function formatDate(dateStr) {
        if (!dateStr) return '-';
        const d = new Date(`${dateStr}T00:00:00`);
        if (Number.isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function debounce(fn, delay = 300) {
        let timer;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => fn(...args), delay);
        };
    }

    return {
        escapeHtml,
        toast,
        openModal,
        closeModal,
        confirmAction,
        clearFormErrors,
        showFormErrors,
        renderLoading,
        renderEmpty,
        renderError,
        renderPagination,
        conditionBadge,
        loanStatusBadge,
        formatDate,
        debounce,
    };
})();
