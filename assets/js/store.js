/**
 * EROPA SILVER - Sistem Informasi Penjualan & Pemesanan Perhiasan
 * Manajemen Data, Autentikasi Sesi, & Kalkulasi Harga Gramasi
 */

(function (window) {
  'use strict';

  const STORAGE_KEY = 'EROPA_SILVER_DATA_V3';
  const SESSION_KEY = 'EROPA_SILVER_AUTH_SESSION';

  const CATEGORIES = [
    { id: 'KALUNG', code: 'A', name: 'Kalung', slug: 'kalung', order: 1, desc: 'Rangkaian kalung perak murni 925 dengan kilau elegan.' },
    { id: 'GELANG', code: 'B', name: 'Gelang', slug: 'gelang', order: 2, desc: 'Gelang tangan perak berbagai model rantai dan ukiran klasik.' },
    { id: 'ANTING', code: 'C', name: 'Anting', slug: 'anting', order: 3, desc: 'Anting dan giwang perak berdesain presisi dan nyaman dikenakan.' },
    { id: 'CINCIN', code: 'D', name: 'Cincin', slug: 'cincin', order: 4, desc: 'Cincin perak permata dan polos untuk momen spesial maupun harian.' },
    { id: 'LIONTIN', code: 'E', name: 'Liontin', slug: 'liontin', order: 5, desc: 'Liontin bandul kalung perak dengan tatahan mata berkilau.' }
  ];

  // Data Master 17 Model Perhiasan
  const INITIAL_CATALOG = [
    // Kalung (4 Model | 26,5 gr | Rp 795.000)
    { id: 1, sku: 'KLG-01', category: 'KALUNG', model: 'Model Italy', weight: 5.6, rate: 30, price: 168000, stock: 8, status: 'Tersedia', badge: 'Terlaris', chainModel: true, image: 'assets/img/Foto Perhiasan/KALUNG/KALUNG/MODEL ITALY2.jpeg' },
    { id: 2, sku: 'KLG-02', category: 'KALUNG', model: 'Model Rantai Nori', weight: 3.2, rate: 30, price: 96000, stock: 12, status: 'Tersedia', badge: 'Klasik', chainModel: true, image: 'assets/img/Foto Perhiasan/KALUNG/KALUNG/MODEL RANTAI NORI2.jpeg' },
    { id: 3, sku: 'KLG-03', category: 'KALUNG', model: 'Model Tambang', weight: 10.0, rate: 30, price: 300000, stock: 5, status: 'Tersedia', badge: 'Premium', chainModel: true, image: 'assets/img/Foto Perhiasan/KALUNG/KALUNG/KALUNG MODEL TAMBANG.jpg' },
    { id: 4, sku: 'KLG-04', category: 'KALUNG', model: 'Model Rantai Paper Klip', weight: 7.7, rate: 30, price: 231000, stock: 7, status: 'Tersedia', badge: 'Modern', chainModel: true, image: 'assets/img/Foto Perhiasan/KALUNG/KALUNG/MODEL PAPER KLIP2.jpeg' },

    // Gelang (4 Model | 46,4 gr | Rp 1.440.000)
    { id: 5, sku: 'GLG-01', category: 'GELANG', model: 'Model Rantai Stang', weight: 4.3, rate: 30, price: 129000, stock: 10, status: 'Tersedia', badge: 'Favorit', chainModel: true, image: 'assets/img/Foto Perhiasan/GELANG/GELANG MODEL RANTAI STANG.jpg' },
    { id: 6, sku: 'GLG-02', category: 'GELANG', model: 'Model Keroncong', weight: 12.5, rate: 30, price: 375000, stock: 6, status: 'Tersedia', badge: 'Etnik', chainModel: false, image: 'assets/img/Foto Perhiasan/GELANG/GELANG MODEL KERONCONG.jpg' },
    { id: 7, sku: 'GLG-03', category: 'GELANG', model: 'Model Bangkok', weight: 9.6, rate: 35, price: 336000, stock: 5, status: 'Tersedia', badge: 'Full Mata', chainModel: false, image: 'assets/img/Foto Perhiasan/GELANG/GELANG MODEL BANGKOK.jpg' },
    { id: 8, sku: 'GLG-04', category: 'GELANG', model: 'Model Sisik Naga', weight: 20.0, rate: 30, price: 600000, stock: 4, status: 'Tersedia', badge: 'Eksklusif', chainModel: true, image: 'assets/img/Foto Perhiasan/GELANG/GELANG MODEL SISIK NAGA.jpg' },

    // Anting (4 Model | 11,1 gr | Rp 344.000)
    { id: 9, sku: 'ANT-01', category: 'ANTING', model: 'Model Gipsi', weight: 3.2, rate: 30, price: 96000, stock: 14, status: 'Tersedia', badge: 'Klasik', chainModel: false, image: 'assets/img/Foto Perhiasan/ANTING/ANTING MODEL GIPSI.jpg' },
    { id: 10, sku: 'ANT-02', category: 'ANTING', model: 'Model Desi', weight: 2.4, rate: 30, price: 72000, stock: 15, status: 'Tersedia', badge: 'Anggun', chainModel: false, image: 'assets/img/Foto Perhiasan/ANTING/ANTING MODEL DESI.jpg' },
    { id: 11, sku: 'ANT-03', category: 'ANTING', model: 'Model Jepit', weight: 3.4, rate: 30, price: 102000, stock: 9, status: 'Tersedia', badge: 'Nyaman', chainModel: false, image: 'assets/img/Foto Perhiasan/ANTING/ANTING MODEL JEPIT.jpg' },
    { id: 12, sku: 'ANT-04', category: 'ANTING', model: 'Model Giwang', weight: 2.1, rate: 35, price: 74000, stock: 18, status: 'Tersedia', badge: 'Mata Kilau', chainModel: false, image: 'assets/img/Foto Perhiasan/ANTING/ANTING MODEL GIWANG.jpg' },

    // Cincin (3 Model | 11,9 gr | Rp 385.000)
    { id: 13, sku: 'CNC-01', category: 'CINCIN', model: 'Model Mojang', weight: 6.3, rate: 30, price: 189000, stock: 9, status: 'Tersedia', badge: 'Best Seller', chainModel: false, image: 'assets/img/Foto Perhiasan/CINCIN/CINCIN MODEL MOJANG.jpg' },
    { id: 14, sku: 'CNC-02', category: 'CINCIN', model: 'Model Mata Satu 1', weight: 3.4, rate: 35, price: 119000, stock: 11, status: 'Tersedia', badge: 'Solitaire', chainModel: false, image: 'assets/img/Foto Perhiasan/CINCIN/CINCIN MODEL MATA SATU.jpg' },
    { id: 15, sku: 'CNC-03', category: 'CINCIN', model: 'Model Full Mata', weight: 2.2, rate: 35, price: 77000, stock: 13, status: 'Tersedia', badge: 'Luxury', chainModel: false, image: 'assets/img/Foto Perhiasan/CINCIN/CINCIN MODEL FULL MATA.jpg' },

    // Liontin (2 Model | 3,3 gr | Rp 104.000)
    { id: 16, sku: 'LNT-01', category: 'LIONTIN', model: 'Model Mata 1', weight: 1.0, rate: 35, price: 35000, stock: 20, status: 'Tersedia', badge: 'Minimalis', chainModel: false, image: 'assets/img/Foto Perhiasan/LIONTIN/LIONTIN MODEL MATA 1.jpg' },
    { id: 17, sku: 'LNT-02', category: 'LIONTIN', model: 'Model Full Mata', weight: 2.3, rate: 30, price: 69000, stock: 14, status: 'Tersedia', badge: 'Berkilau', chainModel: false, image: 'assets/img/Foto Perhiasan/LIONTIN/LIONTIN MODEL FULL MATA.jpg' }
  ];

  const INITIAL_ORDERS = [
    {
      invoiceNo: '#INV-2611-05',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      date: '2026-11-06',
      items: [
        { sku: 'KLG-01', name: 'Kalung Model Italy', category: 'KALUNG', weight: 5.6, rate: 30, qty: 1, price: 168000 }
      ],
      totalWeight: 5.6,
      totalAmount: 168000,
      status: 'Menunggu Bayar',
      paymentProof: null,
      paymentMethod: 'Transfer BCA'
    },
    {
      invoiceNo: '#INV-2611-04',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      date: '2026-11-05',
      items: [
        { sku: 'GLG-03', name: 'Gelang Model Bangkok', category: 'GELANG', weight: 9.6, rate: 35, qty: 1, price: 336000 }
      ],
      totalWeight: 9.6,
      totalAmount: 336000,
      status: 'Menunggu Verifikasi',
      paymentProof: 'bukti_trf_paril_261104.jpg',
      paymentMethod: 'QRIS Eropa Silver'
    },
    {
      invoiceNo: '#INV-2611-03',
      customerName: 'Siti Rahmawati',
      customerEmail: 'siti@pelanggan.id',
      date: '2026-11-05',
      items: [
        { sku: 'KLG-03', name: 'Kalung Model Tambang', category: 'KALUNG', weight: 10.0, rate: 30, qty: 1, price: 300000 }
      ],
      totalWeight: 10.0,
      totalAmount: 300000,
      status: 'Menunggu Verifikasi',
      paymentProof: 'bukti_mandiri_siti.jpg',
      paymentMethod: 'Transfer Mandiri'
    },
    {
      invoiceNo: '#INV-2611-06',
      customerName: 'Dewi Lestari',
      customerEmail: 'dewi@pelanggan.id',
      date: '2026-11-06',
      items: [
        { sku: 'ANT-04', name: 'Anting Model Giwang', category: 'ANTING', weight: 2.1, rate: 35, qty: 1, price: 74000 },
        { sku: 'CNC-02', name: 'Cincin Model Mata Satu 1', category: 'CINCIN', weight: 3.4, rate: 35, qty: 1, price: 119000 }
      ],
      totalWeight: 5.5,
      totalAmount: 193000,
      status: 'Menunggu Verifikasi',
      paymentProof: 'bukti_bri_dewi.jpg',
      paymentMethod: 'Transfer BRI'
    },
    {
      invoiceNo: '#INV-2611-02',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      date: '2026-11-03',
      items: [
        { sku: 'GLG-04', name: 'Gelang Model Sisik Naga', category: 'GELANG', weight: 20.0, rate: 30, qty: 1, price: 600000 }
      ],
      totalWeight: 20.0,
      totalAmount: 600000,
      status: 'Selesai',
      paymentProof: 'bukti_lunas_02.jpg',
      paymentMethod: 'Transfer BCA'
    },
    {
      invoiceNo: '#INV-2611-01',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      date: '2026-11-01',
      items: [
        { sku: 'LNT-01', name: 'Liontin Model Mata 1', category: 'LIONTIN', weight: 1.0, rate: 35, qty: 1, price: 35000 }
      ],
      totalWeight: 1.0,
      totalAmount: 35000,
      status: 'Selesai',
      paymentProof: 'bukti_lunas_01.jpg',
      paymentMethod: 'QRIS Eropa Silver'
    },
    {
      invoiceNo: '#INV-2610-29',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      date: '2026-10-29',
      items: [
        { sku: 'CNC-01', name: 'Cincin Model Mojang', category: 'CINCIN', weight: 6.3, rate: 30, qty: 1, price: 189000 }
      ],
      totalWeight: 6.3,
      totalAmount: 189000,
      status: 'Selesai',
      paymentProof: 'bukti_lunas_29.jpg',
      paymentMethod: 'Transfer BCA'
    },
    {
      invoiceNo: '#INV-2610-24',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      date: '2026-10-24',
      items: [
        { sku: 'ANT-01', name: 'Anting Model Gipsi', category: 'ANTING', weight: 3.2, rate: 30, qty: 1, price: 96000 }
      ],
      totalWeight: 3.2,
      totalAmount: 96000,
      status: 'Selesai',
      paymentProof: 'bukti_lunas_24.jpg',
      paymentMethod: 'Transfer BCA'
    },
    {
      invoiceNo: '#INV-2610-18',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      date: '2026-10-18',
      items: [
        { sku: 'GLG-01', name: 'Gelang Model Rantai Stang', category: 'GELANG', weight: 4.3, rate: 30, qty: 1, price: 129000 }
      ],
      totalWeight: 4.3,
      totalAmount: 129000,
      status: 'Selesai',
      paymentProof: 'bukti_lunas_18.jpg',
      paymentMethod: 'QRIS Eropa Silver'
    }
  ];

  // Ketentuan layanan toko (tidak ada custom / pengrajin, tidak ada cicilan)
  const STORE_POLICIES = [
    { key: 'gram', icon: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>', title: 'Harga Sesuai Gramasi', desc: 'Tidak menerima pesanan custom karena toko tidak memiliki pengrajin. Pembeli memilih perhiasan siap pakai dengan berat (gram) yang diinginkan.' },
    { key: 'potong', icon: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>', title: 'Potong Gelang dan Kalung Rantai', desc: 'Gelang atau kalung model rantai yang kebesaran dapat dipotong di toko. Setelah dipotong, kasir menimbang ulang dan menghitung harga per gram.' },
    { key: 'tukar', icon: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="17 2 21 6 17 10"/><path d="M3 6h18"/><polyline points="7 22 3 18 7 14"/><path d="M21 18H3"/></svg>', title: 'Tukar Tambah dan Jual Kembali', desc: 'Perhiasan yang dibeli di Eropa Silver bisa ditukar tambah atau dijual kembali ke toko dengan menunjukkan nota pembelian.' },
    { key: 'lunas', icon: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>', title: 'Pembayaran Lunas', desc: 'Toko tidak menerima cicilan. Seluruh transaksi dibayar lunas, dan toko tidak menerima perhiasan dari luar Eropa Silver.' }
  ];

  // Hanya kategori Gelang & Kalung dengan model rantai yang dapat dipotong
  const CUTTABLE_CATEGORIES = ['GELANG', 'KALUNG'];
  function isCuttable(item) {
    return !!item && CUTTABLE_CATEGORIES.includes(item.category) && item.chainModel === true;
  }

  const INITIAL_ADMINS = [
    { id: 'KSR-01', name: 'Kasir', role: 'Kasir Utama', shift: 'Pagi (08:00 - 16:00)', status: 'Aktif', phone: '0812-3456-7890' },
    { id: 'KSR-02', name: 'Bagas Prasetyo', role: 'Kasir Verifikasi Pembayaran', shift: 'Siang (13:00 - 21:00)', status: 'Aktif', phone: '0813-9876-5432' },
    { id: 'KSR-03', name: 'Suryo Wibowo', role: 'Kasir Layanan Potong dan Tukar Tambah', shift: 'Pagi (08:00 - 17:00)', status: 'Aktif', phone: '0811-2233-4455' }
  ];

  const USERS = {
    pelanggan: {
      id: '#ES-2601',
      name: 'Paril',
      fullName: 'Paril',
      role: 'pelanggan',
      roleLabel: 'Pelanggan Member',
      workspaceName: 'Member Eropa Silver',
      email: 'paril@gmail.com',
      dashboardUrl: 'pelanggan.html'
    },
    admin: {
      id: '#KSR-0104',
      name: 'Kasir',
      fullName: 'Kasir',
      role: 'admin',
      roleLabel: 'Kasir',
      workspaceName: 'Divisi Kasir',
      email: 'kasir@eropasilver.id',
      dashboardUrl: 'admin.html'
    },
    owner: {
      id: '#OWN-0001',
      name: 'Hendra',
      fullName: 'H. Hendra Wijaya',
      role: 'owner',
      roleLabel: 'Pemilik Toko',
      workspaceName: 'Executive Suite',
      email: 'owner@eropasilver.id',
      dashboardUrl: 'owner.html'
    }
  };

  // Kredensial akun internal (login hanya dengan email & kata sandi)
  const ACCOUNT_PASSWORDS = {
    'paril@gmail.com': 'eropasilver2026',
    'kasir@eropasilver.id': 'eropasilver2026',
    'owner@eropasilver.id': 'eropasilver2026'
  };

  const MEMBERS_KEY = 'EROPA_SILVER_MEMBERS';

  function getRegisteredMembers() {
    try {
      const raw = localStorage.getItem(MEMBERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn('Gagal membaca data member terdaftar:', e);
      return [];
    }
  }

  function registerMember(userObj, password) {
    try {
      const members = getRegisteredMembers().filter(
        (m) => m.user.email.toLowerCase() !== userObj.email.toLowerCase()
      );
      members.push({ user: userObj, password: password });
      localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
      return true;
    } catch (e) {
      console.error('Gagal menyimpan akun member:', e);
      return false;
    }
  }

  /**
   * Autentikasi berbasis email & kata sandi.
   * Peran akun ditentukan otomatis dari email, bukan dipilih pengguna.
   */
  function authenticate(email, password) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized || !password) {
      return { ok: false, message: 'Alamat email dan kata sandi wajib diisi.' };
    }

    const account = Object.values(USERS).find((u) => u.email.toLowerCase() === normalized);
    if (account) {
      if (ACCOUNT_PASSWORDS[normalized] !== password) {
        return { ok: false, message: 'Kata sandi tidak sesuai. Silakan periksa kembali.' };
      }
      return { ok: true, account };
    }

    const member = getRegisteredMembers().find(
      (m) => m.user.email.toLowerCase() === normalized
    );
    if (!member) {
      return { ok: false, message: 'Email belum terdaftar. Silakan daftar sebagai member terlebih dahulu.' };
    }
    if (member.password !== password) {
      return { ok: false, message: 'Kata sandi tidak sesuai. Silakan periksa kembali.' };
    }
    return { ok: true, account: member.user };
  }

  /**
   * Manajemen Sesi Login (Wajib Login sebelum masuk Dashboard & Isolasi Aktor)
   */
  function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Sesi lama akun pelanggan default (Budi / email lama) dan admin default diperbarui
        const legacyEmail = parsed && parsed.email ? parsed.email.toLowerCase() : '';
        if (legacyEmail === 'budi@eropasilver.id' || legacyEmail === 'paril@eropasilver.id') {
          setSession(USERS.pelanggan);
          return USERS.pelanggan;
        }
        if (legacyEmail === 'rina.admin@eropasilver.id' || legacyEmail === 'admin@eropasilver.id') {
          setSession(USERS.admin);
          return USERS.admin;
        }
        return parsed;
      }
    } catch (e) {
      console.warn('Gagal membaca sesi login:', e);
    }
    return null;
  }

  function setSession(userObj) {
    try {
      const serialized = JSON.stringify(userObj);
      sessionStorage.setItem(SESSION_KEY, serialized);
      localStorage.setItem(SESSION_KEY, serialized);
    } catch (e) {
      console.error('Gagal menyimpan sesi:', e);
    }
  }

  function clearSession() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {
      console.error('Gagal menghapus sesi:', e);
    }
  }

  /**
   * Proteksi Halaman Dashboard:
   * - Jika belum login -> arahkan ke login.html
   * - Jika sudah login tetapi mencoba mengakses dashboard aktor lain -> arahkan ke dashboard aktor yang sedang login
   */
  function enforceActorAccess(requiredRole) {
    const session = getSession();
    if (!session || !session.role) {
      window.location.replace('login.html?redirect=' + encodeURIComponent(requiredRole));
      return null;
    }

    // Laporan cetak dapat diakses oleh Owner maupun Admin yang sedang login
    if (requiredRole === 'laporan') {
      if (session.role !== 'owner' && session.role !== 'admin') {
        window.location.replace(session.dashboardUrl || 'pelanggan.html');
        return null;
      }
      return session;
    }

    if (session.role !== requiredRole) {
      const targetUrl = (USERS[session.role] && USERS[session.role].dashboardUrl) || 'login.html';
      window.location.replace(targetUrl);
      return null;
    }

    return session;
  }

  function calculateJewelryPrice(weightGr, ratePerGram) {
    const w = parseFloat(String(weightGr).replace(',', '.')) || 0;
    const r = parseFloat(ratePerGram) || 30;
    const exactRupiah = Math.round(w * r * 1000);
    const roundedThousands = Math.round(w * r) * 1000;
    return {
      weight: Math.round(w * 100) / 100,
      rate: r,
      rawPrice: exactRupiah,
      finalPrice: roundedThousands,
      isRounded: exactRupiah !== roundedThousands
    };
  }

  function formatRupiah(amount, withPrefix = true) {
    const num = Math.round(Number(amount) || 0);
    const formatted = num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return withPrefix ? 'Rp ' + formatted : formatted;
  }

  function formatGram(weight, withUnit = true, forceOneDecimal = true) {
    const num = Number(String(weight).replace(',', '.')) || 0;
    let str;
    if (forceOneDecimal) {
      const rounded2 = Math.round(num * 100) / 100;
      const isTwoDec = Math.round(rounded2 * 10) !== rounded2 * 10;
      str = isTwoDec ? rounded2.toFixed(2) : rounded2.toFixed(1);
    } else {
      str = String(Math.round(num * 100) / 100);
    }
    str = str.replace('.', ',');
    return withUnit ? str + ' gr' : str;
  }

  // Migrasi data tersimpan
  function migrateLegacyCustomerNames(state) {
    const renameValue = (value) => typeof value === 'string'
      ? value
        .replace(/paril@eropasilver\.id/gi, 'paril@gmail.com')
        .replace(/budi\s+santoso/gi, 'Paril')
        .replace(/budi/gi, (match) => (match === 'Budi' ? 'Paril' : 'paril'))
      : value;
    const fields = ['customerName', 'customerEmail', 'paymentProof'];
    let changed = false;

    ['orders'].forEach((key) => {
      if (!Array.isArray(state[key])) return;
      state[key].forEach((record) => {
        fields.forEach((field) => {
          if (record[field] === undefined) return;
          const next = renameValue(record[field]);
          if (next !== record[field]) {
            record[field] = next;
            changed = true;
          }
        });
      });
    });

    return changed;
  }

  // Lengkapi foto, info model rantai, dan log layanan pada data tersimpan
  function syncCatalogMeta(state) {
    let changed = false;
    state.catalog.forEach((item) => {
      const ref = INITIAL_CATALOG.find((c) => c.sku === item.sku);
      if (item.image === undefined) { item.image = ref ? ref.image : null; changed = true; }
      if (item.chainModel === undefined) { item.chainModel = ref ? ref.chainModel : false; changed = true; }
    });
    if (state.customOrders) { delete state.customOrders; changed = true; }
    if (!Array.isArray(state.serviceLogs)) { state.serviceLogs = []; changed = true; }
    if (Array.isArray(state.admins)) {
      state.admins.forEach((adm) => {
        if (!adm) return;
        if (typeof adm.id === 'string' && adm.id.startsWith('ADM-')) {
          adm.id = 'KSR-' + adm.id.slice(4);
          changed = true;
        }
        if (adm.name === 'Rina Marlina' || adm.name === 'Admin / Kasir') {
          adm.name = 'Kasir';
          changed = true;
        }
        if (typeof adm.role === 'string') {
          if (adm.role.includes(' & ')) {
            adm.role = adm.role.replace(/ & /g, ' dan ');
            changed = true;
          }
          if (adm.role === 'Admin Operasional Utama') {
            adm.role = 'Kasir Utama';
            changed = true;
          } else if (adm.role.includes('Admin Verifikasi')) {
            adm.role = 'Kasir Verifikasi Pembayaran';
            changed = true;
          } else if (/\bAdmin\b/i.test(adm.role)) {
            adm.role = adm.role.replace(/\bAdmin\b/gi, 'Kasir');
            changed = true;
          }
        }
      });
    }
    return changed;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.catalog) && parsed.catalog.length > 0) {
          let changed = migrateLegacyCustomerNames(parsed);
          if (syncCatalogMeta(parsed)) changed = true;
          if (changed) saveState(parsed);
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Menggunakan data awal.', e);
    }
    return getInitialState();
  }

  function getInitialState() {
    return {
      referenceDate: '2026-11-06',
      catalog: JSON.parse(JSON.stringify(INITIAL_CATALOG)),
      orders: JSON.parse(JSON.stringify(INITIAL_ORDERS)),
      serviceLogs: [],
      admins: JSON.parse(JSON.stringify(INITIAL_ADMINS)),
      cart: [
        { sku: 'KLG-02', qty: 1 },
        { sku: 'CNC-01', qty: 1 }
      ]
    };
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Gagal menyimpan state:', e);
    }
  }

  function resetState() {
    const fresh = getInitialState();
    saveState(fresh);
    return fresh;
  }

  function getCatalogSummary(catalogList) {
    const state = loadState();
    const items = catalogList || state.catalog;

    const byCategory = CATEGORIES.map(cat => {
      const catItems = items.filter(item => item.category === cat.id);
      const totalWeight = catItems.reduce((sum, i) => sum + Number(i.weight), 0);
      const totalValue = catItems.reduce((sum, i) => sum + Number(i.price), 0);
      return {
        ...cat,
        items: catItems,
        modelCount: catItems.length,
        totalWeight: Math.round(totalWeight * 100) / 100,
        totalValue: Math.round(totalValue)
      };
    });

    const grandTotalModels = items.length;
    const grandTotalWeight = Math.round(items.reduce((sum, i) => sum + Number(i.weight), 0) * 100) / 100;
    const grandTotalValue = Math.round(items.reduce((sum, i) => sum + Number(i.price), 0));

    return {
      categories: byCategory,
      totalModels: grandTotalModels,
      totalWeight: grandTotalWeight,
      totalValue: grandTotalValue
    };
  }

  // Foto perhiasan (path mengandung spasi sehingga perlu di-encode)
  function getProductImage(item) {
    return item && item.image ? encodeURI(item.image) : null;
  }

  function getJewelrySvg(category, rate, sku) {
    const isGoldAccent = Number(rate) === 35;
    const strokeAccent = isGoldAccent ? '#D4AF37' : '#C0C0C0';
    const gemColor = isGoldAccent ? '#FDE68A' : '#FFFFFF';

    switch (category) {
      case 'KALUNG':
        return `<svg viewBox="0 0 160 120" class="jewelry-svg" aria-hidden="true">
          <defs>
            <linearGradient id="silv-${sku}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="50%" stop-color="#C0C0C0"/>
              <stop offset="100%" stop-color="#9CA3AF"/>
            </linearGradient>
          </defs>
          <path d="M32,18 C32,72 128,72 128,18" fill="none" stroke="url(#silv-${sku})" stroke-width="5" stroke-dasharray="6,3"/>
          <path d="M40,18 C40,62 120,62 120,18" fill="none" stroke="${strokeAccent}" stroke-width="2" opacity="0.85"/>
          <polygon points="80,62 88,76 80,92 72,76" fill="${strokeAccent}" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="80" cy="76" r="3" fill="${gemColor}"/>
        </svg>`;
      case 'GELANG':
        return `<svg viewBox="0 0 160 120" class="jewelry-svg" aria-hidden="true">
          <ellipse cx="80" cy="60" rx="44" ry="32" fill="none" stroke="#E5E7EB" stroke-width="7"/>
          <ellipse cx="80" cy="60" rx="44" ry="32" fill="none" stroke="${strokeAccent}" stroke-width="3" stroke-dasharray="10,5"/>
          <circle cx="80" cy="28" r="6" fill="${strokeAccent}" stroke="#FFF" stroke-width="1.5"/>
          <circle cx="64" cy="30" r="4" fill="${gemColor}"/>
          <circle cx="96" cy="30" r="4" fill="${gemColor}"/>
        </svg>`;
      case 'ANTING':
        return `<svg viewBox="0 0 160 120" class="jewelry-svg" aria-hidden="true">
          <path d="M56,28 C56,18 68,18 68,28 L68,42" fill="none" stroke="#E5E7EB" stroke-width="3"/>
          <polygon points="62,42 74,64 62,86 50,64" fill="${strokeAccent}" stroke="#FFF" stroke-width="1.5"/>
          <circle cx="62" cy="64" r="4" fill="${gemColor}"/>
          <path d="M96,28 C96,18 108,18 108,28 L108,42" fill="none" stroke="#E5E7EB" stroke-width="3"/>
          <polygon points="102,42 114,64 102,86 90,64" fill="${strokeAccent}" stroke="#FFF" stroke-width="1.5"/>
          <circle cx="102" cy="64" r="4" fill="${gemColor}"/>
        </svg>`;
      case 'CINCIN':
        return `<svg viewBox="0 0 160 120" class="jewelry-svg" aria-hidden="true">
          <ellipse cx="80" cy="68" rx="30" ry="24" fill="none" stroke="#E5E7EB" stroke-width="7"/>
          <ellipse cx="80" cy="68" rx="30" ry="24" fill="none" stroke="${strokeAccent}" stroke-width="2.5"/>
          <polygon points="68,36 92,36 98,46 80,58 62,46" fill="${strokeAccent}" stroke="#FFFFFF" stroke-width="1.5"/>
          <polygon points="73,36 87,36 80,54" fill="${gemColor}" opacity="0.9"/>
        </svg>`;
      case 'LIONTIN':
      default:
        return `<svg viewBox="0 0 160 120" class="jewelry-svg" aria-hidden="true">
          <path d="M55,16 L80,38 L105,16" fill="none" stroke="#C0C0C0" stroke-width="2.5"/>
          <ellipse cx="80" cy="38" rx="6" ry="8" fill="none" stroke="#E5E7EB" stroke-width="3"/>
          <polygon points="80,44 102,68 80,98 58,68" fill="${strokeAccent}" stroke="#FFFFFF" stroke-width="2"/>
          <polygon points="80,52 93,68 80,88 67,68" fill="${gemColor}" opacity="0.85"/>
        </svg>`;
    }
  }

  /**
   * Generator Sparkline SVG (Gelombang Tren seperti referensi desain)
   */
  function getSparklineSvg(variant = 'up') {
    if (variant === 'down') {
      return `<svg viewBox="0 0 90 28" width="86" height="26" fill="none">
        <defs>
          <linearGradient id="spRed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#EF4444" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#EF4444" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        <path d="M2,8 Q18,4 30,14 T58,16 T88,24 L88,28 L2,28 Z" fill="url(#spRed)"/>
        <path d="M2,8 Q18,4 30,14 T58,16 T88,24" stroke="#DC2626" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 90 28" width="86" height="26" fill="none">
      <defs>
        <linearGradient id="spViolet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#8B5CF6" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <path d="M2,22 Q18,20 32,12 T62,14 T88,5 L88,28 L2,28 Z" fill="url(#spViolet)"/>
      <path d="M2,22 Q18,20 32,12 T62,14 T88,5" stroke="#7C3AED" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }

  function showToast(title, message, type = 'success') {
    let container = document.getElementById('es-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'es-toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;
    toast.innerHTML = `
      <img src="assets/img/logo/logo_48x48.png" alt="Eropa Silver" class="toast-logo" width="36" height="36">
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-msg">${message}</div>
      </div>
      <button type="button" class="toast-close" aria-label="Tutup">&times;</button>
    `;

    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.classList.add('toast-hide');
      setTimeout(() => toast.remove(), 250);
    });

    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.add('toast-hide');
        setTimeout(() => toast.remove(), 300);
      }
    }, 4000);
  }

  function openReceiptModal(order) {
    let modal = document.getElementById('es-receipt-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'es-receipt-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    const itemsHtml = (order.items || []).map(item => `
      <tr>
        <td>
          <strong>${item.name}</strong><br>
          <small>${item.sku} | ${formatGram(item.weight)} x Rp ${item.rate}.000</small>
          ${item.note ? `<br><small><em>${item.note}</em></small>` : ''}
        </td>
        <td style="text-align:right;vertical-align:top;">${formatRupiah(item.price * (item.qty || 1))}</td>
      </tr>
    `).join('');

    modal.innerHTML = `
      <div class="modal-card receipt-modal-card">
        <div class="modal-header no-print">
          <h3>Nota Transaksi Eropa Silver</h3>
          <button type="button" class="btn-close-modal" id="closeReceiptBtn">&times;</button>
        </div>
        <div class="receipt-paper" id="printableReceiptArea">
          <div class="receipt-header">
            <img src="assets/img/logo/logo_48x48.png" alt="Eropa Silver" width="48" height="48" class="receipt-logo">
            <h4>TOKO EROPA SILVER</h4>
            <p>Spesialis Perhiasan Perak Murni 925</p>
            <p class="receipt-date">Tanggal Transaksi: ${order.date}</p>
          </div>
          <div class="receipt-divider"></div>
          <div class="receipt-meta">
            <div><span>No. Nota:</span> <strong>${order.invoiceNo}</strong></div>
            <div><span>Pelanggan:</span> <strong>${order.customerName}</strong></div>
            <div><span>Metode:</span> <span>${order.paymentMethod || 'Transfer Bank'}</span></div>
            <div><span>Status:</span> <span class="badge-receipt">${order.status}</span></div>
          </div>
          <div class="receipt-divider"></div>
          <table class="receipt-table">
            <thead>
              <tr>
                <th>Item Perhiasan</th>
                <th style="text-align:right;">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
          <div class="receipt-divider"></div>
          <div class="receipt-totals">
            <div class="receipt-row">
              <span>Total Berat Perak:</span>
              <strong>${formatGram(order.totalWeight)}</strong>
            </div>
            <div class="receipt-row receipt-grand">
              <span>TOTAL TAGIHAN:</span>
              <strong>${formatRupiah(order.totalAmount)}</strong>
            </div>
          </div>
          <div class="receipt-divider"></div>
          <div class="receipt-footer">
            <p>Terima kasih telah berbelanja di <strong>Eropa Silver</strong>.</p>
            <p><small>Simpan nota ini sebagai syarat tukar tambah / jual kembali di Eropa Silver.</small></p>
            <p><small>Pembayaran lunas, tidak menerima cicilan.</small></p>
          </div>
        </div>
        <div class="modal-footer no-print">
          <button type="button" class="btn btn-outline" id="cancelReceiptBtn">Tutup</button>
          <button type="button" class="btn btn-gold" id="printReceiptNowBtn">Cetak Nota</button>
        </div>
      </div>
    `;

    modal.classList.add('active');
    const closeFn = () => modal.classList.remove('active');
    modal.querySelector('#closeReceiptBtn').addEventListener('click', closeFn);
    modal.querySelector('#cancelReceiptBtn').addEventListener('click', closeFn);
    modal.querySelector('#printReceiptNowBtn').addEventListener('click', () => {
      window.print();
    });
  }

  function exportCatalogToExcel(printDate = '2026-11-06') {
    const summary = getCatalogSummary();

    let rowsHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8"></head>
      <body>
      <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-family:Arial,sans-serif;">
        <tr>
          <th colspan="6" style="background:#1F2937;color:#D4AF37;font-size:16pt;padding:12px;">
            DAFTAR HARGA PERHIASAN TOKO EROPA SILVER
          </th>
        </tr>
        <tr>
          <td colspan="6" style="background:#F3F4F6;font-weight:bold;">
            Tanggal Cetak: ${printDate}
          </td>
        </tr>
        <tr><td colspan="6"></td></tr>
    `;

    summary.categories.forEach((cat, idx) => {
      rowsHtml += `
        <tr style="background:#E5E7EB;font-weight:bold;">
          <td colspan="6">${cat.code}. KATEGORI ${idx + 1}: ${cat.id}</td>
        </tr>
        <tr style="background:#1F2937;color:#FFFFFF;font-weight:bold;">
          <th>No</th>
          <th>Kode SKU</th>
          <th>Model</th>
          <th>Berat (gr)</th>
          <th>Harga/gram</th>
          <th>Jumlah (Rp)</th>
        </tr>
      `;
      cat.items.forEach((item, i) => {
        rowsHtml += `
          <tr>
            <td align="center">${i + 1}</td>
            <td>${item.sku}</td>
            <td>${item.model}</td>
            <td align="center">${formatGram(item.weight, false)}</td>
            <td align="center">${item.rate}</td>
            <td align="right">${formatRupiah(item.price)}</td>
          </tr>
        `;
      });
      rowsHtml += `
        <tr style="background:#FEF3C7;font-weight:bold;">
          <td colspan="2">Subtotal ${cat.name}</td>
          <td>${cat.modelCount} Model</td>
          <td align="center">${formatGram(cat.totalWeight)}</td>
          <td></td>
          <td align="right">${formatRupiah(cat.totalValue)}</td>
        </tr>
        <tr><td colspan="6"></td></tr>
      `;
    });

    rowsHtml += `
        <tr style="background:#1F2937;color:#D4AF37;font-weight:bold;font-size:12pt;">
          <td colspan="2">TOTAL KESELURUHAN</td>
          <td>${summary.totalModels} Model</td>
          <td align="center">${formatGram(summary.totalWeight)}</td>
          <td>Rp 30-35rb/gr</td>
          <td align="right">${formatRupiah(summary.totalValue)}</td>
        </tr>
      </table>
      </body></html>
    `;

    const blob = new Blob([rowsHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Daftar_Harga_Perhiasan_Eropa_Silver_${printDate}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Ekspor Berhasil', `File Daftar_Harga_Perhiasan_Eropa_Silver_${printDate}.xls berhasil diunduh.`);
  }

  window.EropaSilverStore = {
    CATEGORIES,
    STORE_POLICIES,
    isCuttable,
    getProductImage,
    USERS,
    authenticate,
    registerMember,
    getSession,
    setSession,
    clearSession,
    enforceActorAccess,
    calculateJewelryPrice,
    formatRupiah,
    formatGram,
    loadState,
    saveState,
    resetState,
    getCatalogSummary,
    getJewelrySvg,
    getSparklineSvg,
    showToast,
    openReceiptModal,
    exportCatalogToExcel
  };
})(window);
