/**
 * FRONTEND FEATURES — Anggota 2
 *
 * File ini merupakan satu-satunya lapisan API client untuk seluruh halaman
 * LabPinjam. Mengatur manajemen Bearer Token, pembentukan query string,
 * komunikasi Fetch API ke backend Laravel (/api/*), serta mock mode berbasis
 * localStorage untuk keperluan preview frontend secara mandiri.
 *
 * Ubah `USE_MOCK_MODE` menjadi `false` saat menghubungkan ke backend Laravel.
 */
window.Api = (function () {
    const USE_MOCK_MODE = true;
    const BASE_URL = '/api';
    const TOKEN_KEY = 'labpinjam_token';
    const MOCK_DB_KEY = 'labpinjam_mock_db_v1';

    function getToken() {
        return localStorage.getItem(TOKEN_KEY);
    }

    function setToken(token) {
        if (token) {
            localStorage.setItem(TOKEN_KEY, token);
        } else {
            localStorage.removeItem(TOKEN_KEY);
        }
    }

    function buildQuery(params = {}) {
        const search = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                search.append(key, String(value));
            }
        });
        const qs = search.toString();
        return qs ? `?${qs}` : '';
    }

    // BACKEND INTEGRATION:
    // Komunikasi Fetch API asli ke endpoint Laravel dengan prefix /api.
    // Endpoint terlindungi mengharapkan header Authorization: Bearer <token>
    // dan format respons JSON konsisten ({ success, message, data, meta/errors }).
    async function realRequest(endpoint, options = {}) {
        const token = getToken();
        const headers = {
            Accept: 'application/json',
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        };

        const config = {
            method: options.method || 'GET',
            headers,
        };

        if (options.body !== undefined) {
            config.body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
        }

        let response;
        try {
            response = await fetch(`${BASE_URL}${endpoint}`, config);
        } catch {
            const err = new Error('Tidak dapat terhubung ke server API. Periksa koneksi Anda.');
            err.status = 0;
            throw err;
        }

        if (response.status === 204) {
            return { success: true, data: null };
        }

        let payload = null;
        try {
            payload = await response.json();
        } catch {
            payload = null;
        }

        if (!response.ok) {
            const err = new Error(payload?.message || `Terjadi kesalahan (HTTP ${response.status}).`);
            err.status = response.status;
            err.errors = payload?.errors || {};
            err.payload = payload;

            if (response.status === 401 && !endpoint.startsWith('/auth/login')) {
                setToken(null);
                if (typeof window.Auth?.handleUnauthorized === 'function') {
                    window.Auth.handleUnauthorized();
                }
            }

            throw err;
        }

        return payload;
    }

    // ---------------------------------------------------------------------
    // MODE PREVIEW INTERAKTIF (Data Simulasi di localStorage)
    // Hapus atau nonaktifkan dengan USE_MOCK_MODE = false saat integrasi.
    // ---------------------------------------------------------------------
    function todayStr(offsetDays = 0) {
        const d = new Date();
        d.setDate(d.getDate() + offsetDays);
        return d.toISOString().slice(0, 10);
    }

    function createInitialMockDb() {
        return {
            users: [
                { id: 1, name: 'Admin LabPinjam', email: 'admin@labpinjam.test', password: 'password', nim_nip: '199001012020011001', phone: '081234567890', role: 'admin' },
                { id: 2, name: 'Budi Santoso', email: 'budi@mahasiswa.test', password: 'password', nim_nip: '2410511001', phone: '081298765432', role: 'mahasiswa' },
                { id: 3, name: 'Siti Rahma', email: 'siti@mahasiswa.test', password: 'password', nim_nip: '2410511002', phone: '081355667788', role: 'mahasiswa' },
            ],
            categories: [
                { id: 1, name: 'Proyektor & Display', slug: 'proyektor-display', description: 'Perangkat presentasi seperti proyektor, layar portable, dan monitor uji.' },
                { id: 2, name: 'Kabel & Konektor', slug: 'kabel-konektor', description: 'Kabel HDMI, VGA, LAN, adapter Type-C, dan konverter sinyal.' },
                { id: 3, name: 'Alat Ukur & Elektronika', slug: 'alat-ukur-elektronika', description: 'Osiloskop, multimeter digital, power supply, dan function generator.' },
                { id: 4, name: 'Kit Praktikum', slug: 'kit-praktikum', description: 'Modul mikrokontroler Arduino, Raspberry Pi, sensor kit, dan breadboard.' },
                { id: 5, name: 'Perangkat Jaringan', slug: 'perangkat-jaringan', description: 'Router, switch manageable, access point, dan crimping tool.' },
            ],
            laboratories: [
                { id: 1, name: 'Lab Komputasi & Multimedia', code: 'LAB-KM', location: 'Gedung Teknik Lantai 2, Ruang 201' },
                { id: 2, name: 'Lab Elektronika Dasar', code: 'LAB-EL', location: 'Gedung Teknik Lantai 2, Ruang 205' },
                { id: 3, name: 'Lab Jaringan Komputer', code: 'LAB-JK', location: 'Gedung Teknik Lantai 3, Ruang 302' },
            ],
            items: [
                { id: 1, category_id: 1, laboratory_id: 1, item_code: 'ALT-001', name: 'Proyektor Epson EB-X500', description: 'Proyektor XGA 3600 lumens lengkap dengan tas dan kabel power.', total_stock: 6, available_stock: 5, condition: 'baik' },
                { id: 2, category_id: 2, laboratory_id: 1, item_code: 'ALT-002', name: 'Kabel HDMI 5 Meter', description: 'Kabel HDMI 2.0 braided mendukung resolusi 4K.', total_stock: 15, available_stock: 13, condition: 'baik' },
                { id: 3, category_id: 2, laboratory_id: 1, item_code: 'ALT-003', name: 'Adapter USB Type-C to HDMI', description: 'Konverter display untuk laptop tanpa port HDMI.', total_stock: 10, available_stock: 10, condition: 'baik' },
                { id: 4, category_id: 3, laboratory_id: 2, item_code: 'ALT-004', name: 'Osiloskop Digital Rigol DS1054Z', description: 'Osiloskop 4 channel 50MHz beserta 4 probe standar.', total_stock: 4, available_stock: 4, condition: 'baik' },
                { id: 5, category_id: 3, laboratory_id: 2, item_code: 'ALT-005', name: 'Multimeter Digital Fluke 115', description: 'True RMS digital multimeter untuk pengukuran tegangan dan arus.', total_stock: 8, available_stock: 8, condition: 'baik' },
                { id: 6, category_id: 4, laboratory_id: 2, item_code: 'ALT-006', name: 'Arduino Uno R3 Starter Kit', description: 'Board Arduino Uno R3, breadboard, kabel jumper, LED, dan sensor dasar.', total_stock: 12, available_stock: 12, condition: 'baik' },
                { id: 7, category_id: 4, laboratory_id: 1, item_code: 'ALT-007', name: 'Raspberry Pi 4 Model B 4GB', description: 'SBC lengkap dengan adaptor daya USB-C dan case pendingin.', total_stock: 5, available_stock: 5, condition: 'baik' },
                { id: 8, category_id: 5, laboratory_id: 3, item_code: 'ALT-008', name: 'Router MikroTik RB750Gr3', description: 'Router Gigabit 5 port untuk praktikum routing dan firewall.', total_stock: 8, available_stock: 8, condition: 'baik' },
                { id: 9, category_id: 5, laboratory_id: 3, item_code: 'ALT-009', name: 'Crimping Tool RJ45 & LAN Tester', description: 'Set alat crimping kabel UTP beserta LAN tester.', total_stock: 10, available_stock: 10, condition: 'rusak_ringan' },
                { id: 10, category_id: 3, laboratory_id: 2, item_code: 'ALT-010', name: 'DC Power Supply 30V 5A', description: 'Bench power supply sedang dalam proses kalibrasi rutin.', total_stock: 3, available_stock: 0, condition: 'maintenance' },
            ],
            loans: [
                {
                    id: 1, loan_code: 'LP-202612-001', user_id: 2, approved_by: 1,
                    borrow_date: todayStr(-1), due_date: todayStr(2), return_date: null,
                    purpose: 'Presentasi tugas besar mata kuliah Pemrograman Web',
                    status: 'approved', admin_note: 'Harap kembalikan beserta tas dan kabel power.',
                    items: [
                        { id: 1, item_id: 1, quantity: 1, return_condition: null },
                        { id: 2, item_id: 2, quantity: 2, return_condition: null },
                    ],
                },
                {
                    id: 2, loan_code: 'LP-202612-002', user_id: 3, approved_by: null,
                    borrow_date: todayStr(0), due_date: todayStr(3), return_date: null,
                    purpose: 'Praktikum mandiri rangkaian sensor dan mikrokontroler',
                    status: 'pending', admin_note: null,
                    items: [
                        { id: 3, item_id: 6, quantity: 2, return_condition: null },
                        { id: 4, item_id: 4, quantity: 1, return_condition: null },
                    ],
                },
                {
                    id: 3, loan_code: 'LP-202612-003', user_id: 3, approved_by: 1,
                    borrow_date: todayStr(-7), due_date: todayStr(-4), return_date: todayStr(-4),
                    purpose: 'Uji coba server mini berbasis Raspberry Pi',
                    status: 'returned', admin_note: 'Dikembalikan lengkap dan tepat waktu.',
                    items: [
                        { id: 5, item_id: 7, quantity: 1, return_condition: 'Baik dan lengkap' },
                    ],
                },
            ],
        };
    }

    function loadDb() {
        try {
            const raw = localStorage.getItem(MOCK_DB_KEY);
            if (raw) return JSON.parse(raw);
        } catch {
            // abaikan JSON rusak
        }
        const initial = createInitialMockDb();
        saveDb(initial);
        return initial;
    }

    function saveDb(db) {
        localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
    }

    function httpError(status, message, errors = {}) {
        const err = new Error(message);
        err.status = status;
        err.errors = errors;
        return err;
    }

    function getMockUser(db) {
        const token = getToken();
        if (!token || !token.startsWith('mock-token-')) return null;
        const userId = Number(token.replace('mock-token-', ''));
        return db.users.find((u) => u.id === userId) || null;
    }

    function publicUser(u) {
        if (!u) return null;
        const { password, ...rest } = u;
        return rest;
    }

    function hydrateItem(db, item) {
        return {
            ...item,
            borrowed_stock: Math.max(0, item.total_stock - item.available_stock),
            is_available: item.available_stock > 0 && item.condition !== 'maintenance',
            category: db.categories.find((c) => c.id === item.category_id) || null,
            laboratory: db.laboratories.find((l) => l.id === item.laboratory_id) || null,
        };
    }

    function hydrateLoan(db, loan) {
        const today = todayStr(0);
        const items = (loan.items || []).map((li) => {
            const rawItem = db.items.find((i) => i.id === li.item_id);
            return { ...li, item: rawItem ? hydrateItem(db, rawItem) : null };
        });
        return {
            ...loan,
            is_overdue: loan.status === 'approved' && loan.due_date < today,
            user: publicUser(db.users.find((u) => u.id === loan.user_id)),
            approver: publicUser(db.users.find((u) => u.id === loan.approved_by)),
            items,
            total_quantity: items.reduce((s, li) => s + li.quantity, 0),
        };
    }

    function paginateList(list, params) {
        if (params.all === '1' || params.all === 'true') {
            return { data: list };
        }
        const perPage = Math.max(1, Number(params.per_page || 10));
        const page = Math.max(1, Number(params.page || 1));
        const total = list.length;
        const lastPage = Math.max(1, Math.ceil(total / perPage));
        const start = (page - 1) * perPage;
        return {
            data: list.slice(start, start + perPage),
            meta: { current_page: page, last_page: lastPage, per_page: perPage, total },
        };
    }

    function nextId(arr) {
        return arr.length ? Math.max(...arr.map((x) => x.id)) + 1 : 1;
    }

    function slugify(text) {
        return String(text || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }

    async function mockRequest(endpoint, options = {}) {
        // Simulasi jeda jaringan halus agar loading state terlihat natural
        await new Promise((resolve) => setTimeout(resolve, 140));

        const method = (options.method || 'GET').toUpperCase();
        const [rawPath, queryStr] = endpoint.split('?');
        const params = Object.fromEntries(new URLSearchParams(queryStr || '').entries());
        const body = options.body ? (typeof options.body === 'string' ? JSON.parse(options.body) : options.body) : {};
        const db = loadDb();

        // --- AUTH (Publik) ---
        if (method === 'POST' && rawPath === '/auth/login') {
            const errors = {};
            if (!body.email) errors.email = ['Email wajib diisi.'];
            if (!body.password) errors.password = ['Password wajib diisi.'];
            if (Object.keys(errors).length) throw httpError(422, 'Validasi gagal.', errors);

            const user = db.users.find((u) => u.email === body.email && u.password === body.password);
            if (!user) throw httpError(401, 'Email atau password salah.');

            return {
                success: true,
                message: 'Login berhasil (Mode Preview Frontend).',
                data: { token: `mock-token-${user.id}`, user: publicUser(user) },
            };
        }

        if (method === 'POST' && rawPath === '/auth/register') {
            const errors = {};
            if (!body.name) errors.name = ['Nama lengkap wajib diisi.'];
            if (!body.email) errors.email = ['Email wajib diisi.'];
            else if (db.users.some((u) => u.email === body.email)) errors.email = ['Email sudah terdaftar.'];
            if (!body.password || body.password.length < 8) errors.password = ['Password minimal 8 karakter.'];
            if (body.password !== body.password_confirmation) errors.password_confirmation = ['Konfirmasi password tidak cocok.'];
            if (Object.keys(errors).length) throw httpError(422, 'Validasi gagal.', errors);

            const newUser = {
                id: nextId(db.users),
                name: body.name,
                email: body.email,
                password: body.password,
                nim_nip: body.nim_nip || null,
                phone: body.phone || null,
                role: 'mahasiswa',
            };
            db.users.push(newUser);
            saveDb(db);
            return {
                success: true,
                message: 'Registrasi berhasil (Mode Preview Frontend).',
                data: { token: `mock-token-${newUser.id}`, user: publicUser(newUser) },
            };
        }

        // --- AUTH GUARD ---
        const currentUser = getMockUser(db);
        if (!currentUser) {
            setToken(null);
            window.Auth?.handleUnauthorized?.();
            throw httpError(401, 'Anda belum terautentikasi.');
        }
        const isAdmin = currentUser.role === 'admin';

        if (method === 'POST' && rawPath === '/auth/logout') {
            return { success: true, message: 'Logout berhasil.', data: null };
        }
        if (method === 'GET' && rawPath === '/auth/me') {
            return { success: true, message: 'Profil pengguna berhasil diambil.', data: publicUser(currentUser) };
        }

        // --- DASHBOARD ---
        if (method === 'GET' && rawPath === '/dashboard') {
            const today = todayStr(0);
            const allLoans = isAdmin ? db.loans : db.loans.filter((l) => l.user_id === currentUser.id);
            const summary = isAdmin
                ? {
                    total_items: db.items.length,
                    available_items: db.items.filter((i) => i.available_stock > 0 && i.condition !== 'maintenance').length,
                    total_categories: db.categories.length,
                    total_laboratories: db.laboratories.length,
                    pending_loans: allLoans.filter((l) => l.status === 'pending').length,
                    active_loans: allLoans.filter((l) => l.status === 'approved').length,
                    overdue_loans: allLoans.filter((l) => l.status === 'approved' && l.due_date < today).length,
                    returned_loans: allLoans.filter((l) => l.status === 'returned').length,
                }
                : {
                    available_items: db.items.filter((i) => i.available_stock > 0 && i.condition !== 'maintenance').length,
                    total_loans: allLoans.length,
                    pending_loans: allLoans.filter((l) => l.status === 'pending').length,
                    active_loans: allLoans.filter((l) => l.status === 'approved').length,
                    overdue_loans: allLoans.filter((l) => l.status === 'approved' && l.due_date < today).length,
                    returned_loans: allLoans.filter((l) => l.status === 'returned').length,
                };
            const recentLoans = [...allLoans].sort((a, b) => b.id - a.id).slice(0, 5).map((l) => hydrateLoan(db, l));
            return { success: true, message: 'Data dashboard berhasil diambil.', data: { role: currentUser.role, summary, recent_loans: recentLoans } };
        }

        // --- CATEGORIES ---
        const catMatch = rawPath.match(/^\/categories(?:\/(\d+))?$/);
        if (catMatch) {
            const id = catMatch[1] ? Number(catMatch[1]) : null;
            if (method === 'GET' && !id) {
                let list = db.categories.map((c) => ({ ...c, items_count: db.items.filter((i) => i.category_id === c.id).length }));
                if (params.search) {
                    const q = params.search.toLowerCase();
                    list = list.filter((c) => c.name.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q));
                }
                list.sort((a, b) => a.name.localeCompare(b.name));
                return { success: true, message: 'Daftar kategori berhasil diambil.', ...paginateList(list, params) };
            }
            if (method === 'GET' && id) {
                const cat = db.categories.find((c) => c.id === id);
                if (!cat) throw httpError(404, 'Kategori tidak ditemukan.');
                return {
                    success: true,
                    message: 'Detail kategori berhasil diambil.',
                    data: { ...cat, items_count: db.items.filter((i) => i.category_id === cat.id).length },
                };
            }
            if (!isAdmin) throw httpError(403, 'Hanya admin yang dapat mengelola kategori.');
            if (method === 'POST') {
                if (!body.name) throw httpError(422, 'Validasi gagal.', { name: ['Nama kategori wajib diisi.'] });
                if (db.categories.some((c) => c.name.toLowerCase() === body.name.toLowerCase())) {
                    throw httpError(422, 'Validasi gagal.', { name: ['Nama kategori sudah digunakan.'] });
                }
                const cat = { id: nextId(db.categories), name: body.name, slug: slugify(body.name), description: body.description || null };
                db.categories.push(cat);
                saveDb(db);
                return { success: true, message: 'Kategori berhasil ditambahkan.', data: { ...cat, items_count: 0 } };
            }
            const idx = db.categories.findIndex((c) => c.id === id);
            if (idx === -1) throw httpError(404, 'Kategori tidak ditemukan.');
            if (method === 'PUT') {
                if (!body.name) throw httpError(422, 'Validasi gagal.', { name: ['Nama kategori wajib diisi.'] });
                db.categories[idx] = { ...db.categories[idx], name: body.name, slug: slugify(body.name), description: body.description || null };
                saveDb(db);
                return { success: true, message: 'Kategori berhasil diperbarui.', data: db.categories[idx] };
            }
            if (method === 'DELETE') {
                if (db.items.some((i) => i.category_id === id)) {
                    throw httpError(422, 'Kategori tidak dapat dihapus karena masih digunakan oleh data alat.');
                }
                db.categories.splice(idx, 1);
                saveDb(db);
                return { success: true, data: null };
            }
        }

        // --- LABORATORIES ---
        const labMatch = rawPath.match(/^\/laboratories(?:\/(\d+))?$/);
        if (labMatch) {
            const id = labMatch[1] ? Number(labMatch[1]) : null;
            if (method === 'GET' && !id) {
                let list = db.laboratories.map((l) => ({ ...l, items_count: db.items.filter((i) => i.laboratory_id === l.id).length }));
                if (params.search) {
                    const q = params.search.toLowerCase();
                    list = list.filter((l) => l.name.toLowerCase().includes(q) || l.code.toLowerCase().includes(q) || l.location.toLowerCase().includes(q));
                }
                list.sort((a, b) => a.name.localeCompare(b.name));
                return { success: true, message: 'Daftar laboratorium berhasil diambil.', ...paginateList(list, params) };
            }
            if (method === 'GET' && id) {
                const lab = db.laboratories.find((l) => l.id === id);
                if (!lab) throw httpError(404, 'Laboratorium tidak ditemukan.');
                return {
                    success: true,
                    message: 'Detail laboratorium berhasil diambil.',
                    data: { ...lab, items_count: db.items.filter((i) => i.laboratory_id === lab.id).length },
                };
            }
            if (!isAdmin) throw httpError(403, 'Hanya admin yang dapat mengelola laboratorium.');
            if (method === 'POST') {
                const errors = {};
                if (!body.code) errors.code = ['Kode lab wajib diisi.'];
                if (!body.name) errors.name = ['Nama laboratorium wajib diisi.'];
                if (!body.location) errors.location = ['Lokasi wajib diisi.'];
                if (Object.keys(errors).length) throw httpError(422, 'Validasi gagal.', errors);
                const lab = { id: nextId(db.laboratories), code: body.code, name: body.name, location: body.location };
                db.laboratories.push(lab);
                saveDb(db);
                return { success: true, message: 'Laboratorium berhasil ditambahkan.', data: { ...lab, items_count: 0 } };
            }
            const idx = db.laboratories.findIndex((l) => l.id === id);
            if (idx === -1) throw httpError(404, 'Laboratorium tidak ditemukan.');
            if (method === 'PUT') {
                db.laboratories[idx] = { ...db.laboratories[idx], code: body.code, name: body.name, location: body.location };
                saveDb(db);
                return { success: true, message: 'Laboratorium berhasil diperbarui.', data: db.laboratories[idx] };
            }
            if (method === 'DELETE') {
                if (db.items.some((i) => i.laboratory_id === id)) {
                    throw httpError(422, 'Laboratorium tidak dapat dihapus karena masih memiliki data alat.');
                }
                db.laboratories.splice(idx, 1);
                saveDb(db);
                return { success: true, data: null };
            }
        }

        // --- ITEMS ---
        const itemMatch = rawPath.match(/^\/items(?:\/(\d+))?$/);
        if (itemMatch) {
            const id = itemMatch[1] ? Number(itemMatch[1]) : null;
            if (method === 'GET' && !id) {
                let list = db.items.map((i) => hydrateItem(db, i));
                if (params.search) {
                    const q = params.search.toLowerCase();
                    list = list.filter((i) => i.name.toLowerCase().includes(q) || i.item_code.toLowerCase().includes(q) || (i.description || '').toLowerCase().includes(q));
                }
                if (params.category_id) list = list.filter((i) => i.category_id === Number(params.category_id));
                if (params.laboratory_id) list = list.filter((i) => i.laboratory_id === Number(params.laboratory_id));
                if (params.condition) list = list.filter((i) => i.condition === params.condition);
                if (params.available_only === '1') list = list.filter((i) => i.available_stock > 0 && i.condition !== 'maintenance');
                list.sort((a, b) => a.item_code.localeCompare(b.item_code));
                return { success: true, message: 'Daftar alat berhasil diambil.', ...paginateList(list, params) };
            }
            if (method === 'GET' && id) {
                const item = db.items.find((i) => i.id === id);
                if (!item) throw httpError(404, 'Alat tidak ditemukan.');
                return { success: true, message: 'Detail alat berhasil diambil.', data: hydrateItem(db, item) };
            }
            if (!isAdmin) throw httpError(403, 'Hanya admin yang dapat mengelola data alat.');
            if (method === 'POST') {
                const errors = {};
                if (!body.item_code) errors.item_code = ['Kode alat wajib diisi.'];
                if (!body.name) errors.name = ['Nama alat wajib diisi.'];
                if (body.available_stock > body.total_stock) errors.available_stock = ['Stok tersedia tidak boleh melebihi total stok.'];
                if (Object.keys(errors).length) throw httpError(422, 'Validasi gagal.', errors);
                const item = {
                    id: nextId(db.items),
                    item_code: body.item_code,
                    name: body.name,
                    category_id: Number(body.category_id),
                    laboratory_id: Number(body.laboratory_id),
                    total_stock: Number(body.total_stock),
                    available_stock: Number(body.available_stock ?? body.total_stock),
                    condition: body.condition || 'baik',
                    description: body.description || null,
                };
                db.items.push(item);
                saveDb(db);
                return { success: true, message: 'Data alat berhasil ditambahkan.', data: hydrateItem(db, item) };
            }
            const idx = db.items.findIndex((i) => i.id === id);
            if (idx === -1) throw httpError(404, 'Alat tidak ditemukan.');
            if (method === 'PUT') {
                const currentItem = db.items[idx];
                const nextTotal = body.total_stock ?? currentItem.total_stock;
                const nextAvailable = body.available_stock ?? currentItem.available_stock;
                if (nextAvailable > nextTotal) {
                    throw httpError(422, 'Validasi gagal.', { available_stock: ['Stok tersedia tidak boleh melebihi total stok.'] });
                }
                db.items[idx] = { ...currentItem, ...body, total_stock: Number(nextTotal), available_stock: Number(nextAvailable) };
                saveDb(db);
                return { success: true, message: 'Data alat berhasil diperbarui.', data: hydrateItem(db, db.items[idx]) };
            }
            if (method === 'DELETE') {
                if (db.loans.some((l) => ['pending', 'approved'].includes(l.status) && l.items.some((li) => li.item_id === id))) {
                    throw httpError(422, 'Alat tidak dapat dihapus karena masih terkait peminjaman aktif.');
                }
                db.items.splice(idx, 1);
                saveDb(db);
                return { success: true, data: null };
            }
        }

        // --- LOANS ---
        const loanMatch = rawPath.match(/^\/loans(?:\/(\d+)(?:\/(approve|reject|return|cancel))?)?$/);
        if (loanMatch) {
            const id = loanMatch[1] ? Number(loanMatch[1]) : null;
            const action = loanMatch[2] || null;

            if (method === 'GET' && !id) {
                let list = db.loans.map((l) => hydrateLoan(db, l));
                if (!isAdmin) list = list.filter((l) => l.user_id === currentUser.id);
                if (params.search) {
                    const q = params.search.toLowerCase();
                    list = list.filter((l) => l.loan_code.toLowerCase().includes(q) || l.purpose.toLowerCase().includes(q) || (l.user?.name || '').toLowerCase().includes(q));
                }
                if (params.status) list = list.filter((l) => l.status === params.status);
                if (params.overdue === '1') list = list.filter((l) => l.is_overdue);
                list.sort((a, b) => b.id - a.id);
                return { success: true, message: 'Daftar peminjaman berhasil diambil.', ...paginateList(list, params) };
            }

            if (method === 'POST' && !id) {
                const errors = {};
                if (!body.purpose) errors.purpose = ['Keperluan peminjaman wajib diisi.'];
                if (!body.due_date || body.due_date < body.borrow_date) errors.due_date = ['Tanggal kembali tidak boleh sebelum tanggal pinjam.'];
                if (!Array.isArray(body.items) || !body.items.length) errors.items = ['Minimal pilih 1 alat.'];
                if (Object.keys(errors).length) throw httpError(422, 'Validasi gagal.', errors);

                const seen = new Set();
                for (const entry of body.items) {
                    if (seen.has(entry.item_id)) {
                        throw httpError(422, 'Validasi gagal.', { items: ['Alat yang sama tidak boleh dipilih lebih dari sekali.'] });
                    }
                    seen.add(entry.item_id);
                    const item = db.items.find((i) => i.id === entry.item_id);
                    if (!item || entry.quantity > item.available_stock) {
                        throw httpError(422, 'Validasi gagal.', { items: [`Stok ${item?.name || 'alat'} tidak mencukupi.`] });
                    }
                }

                const newId = nextId(db.loans);
                const ym = new Date().toISOString().slice(0, 7).replace('-', '');
                const loan = {
                    id: newId,
                    loan_code: `LP-${ym}-${String(newId).padStart(3, '0')}`,
                    user_id: currentUser.id,
                    approved_by: null,
                    borrow_date: body.borrow_date,
                    due_date: body.due_date,
                    return_date: null,
                    purpose: body.purpose,
                    status: 'pending',
                    admin_note: null,
                    items: body.items.map((e, i) => ({ id: Date.now() + i, item_id: e.item_id, quantity: e.quantity, return_condition: null })),
                };
                db.loans.push(loan);
                saveDb(db);
                return { success: true, message: 'Pengajuan peminjaman berhasil dikirim.', data: hydrateLoan(db, loan) };
            }

            const idx = db.loans.findIndex((l) => l.id === id);
            if (idx === -1) throw httpError(404, 'Data peminjaman tidak ditemukan.');
            const loan = db.loans[idx];

            if (method === 'GET' && !action) {
                if (!isAdmin && loan.user_id !== currentUser.id) throw httpError(403, 'Tidak memiliki izin.');
                return { success: true, message: 'Detail peminjaman berhasil diambil.', data: hydrateLoan(db, loan) };
            }

            if (method === 'PATCH' && !action) {
                if (loan.user_id !== currentUser.id) throw httpError(403, 'Tidak memiliki izin.');
                if (loan.status !== 'pending') throw httpError(422, 'Hanya pengajuan pending yang dapat diubah.');
                if (body.due_date && body.due_date < (body.borrow_date || loan.borrow_date)) {
                    throw httpError(422, 'Validasi gagal.', { due_date: ['Tanggal kembali tidak boleh sebelum tanggal pinjam.'] });
                }
                db.loans[idx] = { ...loan, borrow_date: body.borrow_date || loan.borrow_date, due_date: body.due_date || loan.due_date, purpose: body.purpose || loan.purpose };
                saveDb(db);
                return { success: true, message: 'Pengajuan peminjaman berhasil diperbarui.', data: hydrateLoan(db, db.loans[idx]) };
            }

            if (method === 'PATCH' && action === 'cancel') {
                if (loan.user_id !== currentUser.id && !isAdmin) throw httpError(403, 'Tidak memiliki izin.');
                if (loan.status !== 'pending') throw httpError(422, 'Hanya pengajuan pending yang dapat dibatalkan.');
                loan.status = 'cancelled';
                saveDb(db);
                return { success: true, message: 'Pengajuan peminjaman berhasil dibatalkan.', data: hydrateLoan(db, loan) };
            }

            if (method === 'PATCH' && action === 'approve') {
                if (!isAdmin) throw httpError(403, 'Hanya admin yang dapat menyetujui.');
                if (loan.status !== 'pending') throw httpError(422, 'Hanya pengajuan pending yang dapat disetujui.');
                for (const li of loan.items) {
                    const item = db.items.find((i) => i.id === li.item_id);
                    if (!item || item.available_stock < li.quantity) {
                        throw httpError(422, `Stok ${item?.name || 'alat'} tidak mencukupi.`);
                    }
                }
                loan.items.forEach((li) => {
                    const item = db.items.find((i) => i.id === li.item_id);
                    if (item) item.available_stock -= li.quantity;
                });
                loan.status = 'approved';
                loan.approved_by = currentUser.id;
                saveDb(db);
                return { success: true, message: 'Peminjaman berhasil disetujui dan stok alat diperbarui.', data: hydrateLoan(db, loan) };
            }

            if (method === 'PATCH' && action === 'reject') {
                if (!isAdmin) throw httpError(403, 'Hanya admin yang dapat menolak.');
                if (!body.admin_note) throw httpError(422, 'Validasi gagal.', { admin_note: ['Alasan penolakan wajib diisi.'] });
                loan.status = 'rejected';
                loan.approved_by = currentUser.id;
                loan.admin_note = body.admin_note;
                saveDb(db);
                return { success: true, message: 'Pengajuan peminjaman berhasil ditolak.', data: hydrateLoan(db, loan) };
            }

            if (method === 'PATCH' && action === 'return') {
                if (!isAdmin) throw httpError(403, 'Hanya admin yang dapat mencatat pengembalian.');
                if (loan.status !== 'approved') throw httpError(422, 'Hanya peminjaman aktif yang dapat dikembalikan.');
                const condMap = new Map((body.items || []).map((x) => [x.item_id, x.return_condition]));
                loan.items.forEach((li) => {
                    const item = db.items.find((i) => i.id === li.item_id);
                    if (item) item.available_stock = Math.min(item.total_stock, item.available_stock + li.quantity);
                    li.return_condition = condMap.get(li.item_id) || 'Baik dan lengkap';
                });
                loan.status = 'returned';
                loan.return_date = body.return_date || todayStr(0);
                loan.admin_note = body.admin_note || loan.admin_note;
                saveDb(db);
                return { success: true, message: 'Pengembalian alat berhasil dicatat dan stok dikembalikan.', data: hydrateLoan(db, loan) };
            }

            if (method === 'DELETE' && !action) {
                if (!isAdmin && loan.user_id !== currentUser.id) throw httpError(403, 'Tidak memiliki izin.');
                if (loan.status === 'approved') throw httpError(422, 'Peminjaman aktif tidak dapat dihapus.');
                db.loans.splice(idx, 1);
                saveDb(db);
                return { success: true, data: null };
            }
        }

        throw httpError(404, `Endpoint mock tidak ditemukan: ${method} ${rawPath}`);
    }

    function request(endpoint, options = {}) {
        return USE_MOCK_MODE ? mockRequest(endpoint, options) : realRequest(endpoint, options);
    }

    return {
        isMockMode: USE_MOCK_MODE,
        getToken,
        setToken,
        get: (endpoint, params) => request(`${endpoint}${buildQuery(params)}`),
        post: (endpoint, body) => request(endpoint, { method: 'POST', body }),
        put: (endpoint, body) => request(endpoint, { method: 'PUT', body }),
        patch: (endpoint, body) => request(endpoint, { method: 'PATCH', body }),
        delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
    };
})();
