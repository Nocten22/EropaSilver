/**
 * EROPA SILVER - Sistem Informasi Penjualan & Pemesanan Perhiasan
 * Pengendali Antarmuka & Interaksi Pengguna (Vanilla JavaScript)
 */

(function (window, document) {
  'use strict';

  const Store = window.EropaSilverStore;

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.getAttribute('data-page') || 'landing';

    // Proteksi Akses: Wajib login sebelum masuk dashboard & hanya bisa melihat dashboard sesuai peran
    if (page === 'pelanggan' || page === 'admin' || page === 'owner' || page === 'laporan') {
      const session = Store.enforceActorAccess(page);
      if (!session) return;
      populateAuthenticatedUser(session);
    } else {
      updatePublicAuthButtons();
    }

    initCartModal();
    initLogoutButtons();
    initResetDataButtons();
    initSidebarNavHighlight();
    initMobileMenuToggle();
    renderStorePolicies();

    switch (page) {
      case 'landing':
        initLandingPage();
        break;
      case 'login':
        initLoginPage();
        break;
      case 'pelanggan':
        initCustomerDashboard();
        break;
      case 'admin':
        initAdminDashboard();
        break;
      case 'owner':
        initOwnerDashboard();
        break;
      case 'laporan':
        initReportPage();
        break;
    }
  });

  /* ========================================================================
     AUTENTIKASI SESI, TOMBOL KELUAR, & PROFIL PENGGUNA
     ======================================================================== */
  function populateAuthenticatedUser(session) {
    document.querySelectorAll('.js-user-fullname').forEach(el => {
      el.textContent = session.fullName;
    });
    document.querySelectorAll('.js-user-id').forEach(el => {
      el.textContent = session.id || '#ES-2026';
    });
    document.querySelectorAll('.js-user-workspace').forEach(el => {
      el.textContent = session.workspaceName || session.roleLabel;
    });
    document.querySelectorAll('.js-user-initials').forEach(el => {
      const parts = (session.fullName || 'ES').split(' ');
      const initials = parts.length > 1
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : parts[0].slice(0, 2).toUpperCase();
      el.textContent = initials;
    });
  }

  function updatePublicAuthButtons() {
    const session = Store.getSession();
    const authBtn = document.getElementById('publicAuthBtn');
    const heroDashBtn = document.getElementById('heroDashboardBtn');

    if (session && session.role) {
      const targetUrl = session.dashboardUrl || 'pelanggan.html';
      if (authBtn) {
        authBtn.textContent = `Dashboard (${session.name})`;
        authBtn.href = targetUrl;
      }
      if (heroDashBtn) {
        heroDashBtn.textContent = `Buka Dashboard ${session.name}`;
        heroDashBtn.href = targetUrl;
      }
    } else {
      if (authBtn) {
        authBtn.textContent = 'Masuk Akun';
        authBtn.href = 'login.html';
      }
      if (heroDashBtn) {
        heroDashBtn.textContent = 'Masuk ke Dashboard';
        heroDashBtn.href = 'login.html';
      }
    }
  }

  function initLogoutButtons() {
    document.querySelectorAll('.js-logout-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.clearSession();
        Store.showToast('Sesi Berakhir', 'Anda telah keluar dari akun. Mengalihkan ke halaman masuk...');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 550);
      });
    });
  }

  function initResetDataButtons() {
    document.querySelectorAll('.js-reset-data').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.resetState();
        Store.showToast('Data Direset', 'Data katalog dan transaksi telah dikembalikan ke kondisi semula.');
        setTimeout(() => window.location.reload(), 550);
      });
    });
  }

  function initSidebarNavHighlight() {
    const navItems = document.querySelectorAll('.bento-nav-item[data-target]');
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        const targetId = item.getAttribute('data-target');
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function initMobileMenuToggle() {
    const toggleBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.getElementById('mainTopbarNav');
    if (!toggleBtn || !navMenu) return;

    toggleBtn.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('mobile-open');
      toggleBtn.innerHTML = isOpen ? '&times;' : '&#9776;';
    });

    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('mobile-open');
        toggleBtn.innerHTML = '&#9776;';
      });
    });
  }

  /* ========================================================================
     KETENTUAN LAYANAN TOKO (tanpa custom, potong rantai, tukar tambah, tanpa cicilan)
     ======================================================================== */
  function renderStorePolicies() {
    document.querySelectorAll('.js-store-policies').forEach(el => {
      el.innerHTML = Store.STORE_POLICIES.map(p => `
        <div class="policy-card">
          <span class="policy-icon">${p.icon}</span>
          <div>
            <strong class="policy-title">${p.title}</strong>
            <p class="policy-desc">${p.desc}</p>
          </div>
        </div>
      `).join('');
    });
  }

  function getProductVisualHtml(item) {
    const img = Store.getProductImage(item);
    if (img) {
      return `<img src="${img}" alt="${item.category.charAt(0) + item.category.slice(1).toLowerCase()} ${item.model}" class="product-photo" loading="lazy">`;
    }
    return Store.getJewelrySvg(item.category, item.rate, item.sku);
  }

  /* ========================================================================
     GENERATOR MULTI-BAR CHART (GAYA BENTO INDEX CHART)
     ======================================================================== */
  function renderIndexBarChart(containerId, barsData, peakIndex = 13) {
    const stage = document.getElementById(containerId);
    if (!stage) return;

    const heights = barsData || [
      22, 68, 34, 88, 18, 25, 42, 30, 38, 48, 42, 54, 28,
      86, 72, 46, 30, 22, 62, 48, 32, 24, 18, 28, 16, 22,
      54, 42, 34, 60, 44, 26
    ];

    stage.innerHTML = `
      <div class="index-threshold-line"></div>
      <div class="index-Floating-badge" id="${containerId}-badge">Rp 1.440.000 - Gelang</div>
      ${heights.map((h, idx) => {
        let cls = 'idx-bar';
        if (idx === peakIndex) cls += ' active-peak';
        else if (idx > peakIndex) cls += ' active-green';
        return `<div class="${cls}" style="height:${h}%;" title="Indeks Periode #${idx + 1}: ${h}%"></div>`;
      }).join('')}
    `;
  }

  /* ========================================================================
     KERANJANG BELANJA & CHECKOUT MODAL
     ======================================================================== */
  function updateCartBadge() {
    const state = Store.loadState();
    const totalQty = (state.cart || []).reduce((sum, c) => sum + Number(c.qty || 1), 0);
    document.querySelectorAll('.js-cart-count').forEach(el => {
      el.textContent = totalQty;
    });
  }

  function addToCart(sku) {
    const state = Store.loadState();
    const product = state.catalog.find(item => item.sku === sku);
    if (!product) return;

    const existing = state.cart.find(c => c.sku === sku);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ sku: product.sku, qty: 1 });
    }
    Store.saveState(state);
    updateCartBadge();
    Store.showToast(
      'Masuk Keranjang',
      `${product.model} (${Store.formatGram(product.weight)}) telah ditambahkan.`
    );
  }

  function initCartModal() {
    updateCartBadge();
    document.querySelectorAll('.js-open-cart').forEach(btn => {
      btn.addEventListener('click', openCartModal);
    });
  }

  function openCartModal() {
    let modal = document.getElementById('es-cart-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'es-cart-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    const renderCartContent = () => {
      const state = Store.loadState();
      const session = Store.getSession();
      const detailedCart = state.cart.map(c => {
        const prod = state.catalog.find(p => p.sku === c.sku);
        return prod ? { ...prod, qty: c.qty } : null;
      }).filter(Boolean);

      const totalWeight = detailedCart.reduce((s, i) => s + i.weight * i.qty, 0);
      const totalPrice = detailedCart.reduce((s, i) => s + i.price * i.qty, 0);

      modal.innerHTML = `
        <div class="modal-card">
          <div class="modal-header">
            <h3>Keranjang Belanja Perhiasan</h3>
            <button type="button" class="btn-close-modal" id="closeCartModalBtn">&times;</button>
          </div>
          <div class="modal-body">
            ${detailedCart.length === 0 ? `
              <div style="text-align:center;padding:2rem 1rem;color:#6B7280;">
                <p>Keranjang belanja Anda masih kosong.</p>
                <p><small>Pilih perhiasan dari koleksi Kalung, Gelang, Anting, Cincin, atau Liontin.</small></p>
              </div>
            ` : `
              <div class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Produk</th>
                      <th>Berat</th>
                      <th>Jumlah</th>
                      <th>Subtotal</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    ${detailedCart.map(item => `
                      <tr>
                        <td>
                          <strong>${item.model}</strong><br>
                          <small>${item.sku} - ${item.category} (Rp ${item.rate}.000/gr)</small>
                          ${Store.isCuttable(item) ? `<br><small style="color:#111111;"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg> Bisa dipotong di toko jika kebesaran (harga dihitung ulang per gram)</small>` : ''}
                        </td>
                        <td>${Store.formatGram(item.weight * item.qty)}</td>
                        <td>
                          <div style="display:inline-flex;align-items:center;gap:0.35rem;">
                            <button type="button" class="btn btn-sm btn-outline js-cart-dec" data-sku="${item.sku}">-</button>
                            <strong>${item.qty}</strong>
                            <button type="button" class="btn btn-sm btn-outline js-cart-inc" data-sku="${item.sku}">+</button>
                          </div>
                        </td>
                        <td><strong>${Store.formatRupiah(item.price * item.qty)}</strong></td>
                        <td>
                          <button type="button" class="btn btn-sm btn-danger js-cart-del" data-sku="${item.sku}">&times;</button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td>TOTAL PESANAN</td>
                      <td>${Store.formatGram(totalWeight)}</td>
                      <td>${detailedCart.reduce((s, i) => s + i.qty, 0)} Item</td>
                      <td colspan="2">${Store.formatRupiah(totalPrice)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div class="responsive-2col-grid" style="margin-top:1rem;">
                <div class="form-group">
                  <label class="form-label">Nama Pemesan</label>
                  <input type="text" id="checkoutCustomerName" class="form-control" value="${session ? session.fullName : 'Paril'}">
                </div>
                <div class="form-group">
                  <label class="form-label">Metode Pembayaran</label>
                  <select id="checkoutPaymentMethod" class="form-control">
                    <option value="QRIS Eropa Silver">QRIS Eropa Silver</option>
                    <option value="Transfer BCA">Transfer Bank BCA</option>
                    <option value="Transfer Mandiri">Transfer Bank Mandiri</option>
                    <option value="Transfer BRI">Transfer Bank BRI</option>
                  </select>
                </div>
              </div>
              <div class="policy-inline-note">
                <strong>Pembayaran lunas &mdash; toko tidak menerima cicilan.</strong>
                Gelang/kalung model rantai yang kebesaran dapat dipotong di toko; kasir akan menimbang ulang dan menyesuaikan harga sesuai gram akhir.
              </div>
            `}
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline" id="cancelCartBtn">Tutup</button>
            ${detailedCart.length > 0 ? `
              <button type="button" class="btn btn-gold" id="confirmCheckoutBtn">Buat Pesanan</button>
            ` : ''}
          </div>
        </div>
      `;

      modal.querySelector('#closeCartModalBtn').addEventListener('click', () => modal.classList.remove('active'));
      modal.querySelector('#cancelCartBtn').addEventListener('click', () => modal.classList.remove('active'));

      modal.querySelectorAll('.js-cart-inc').forEach(b => {
        b.addEventListener('click', () => {
          const st = Store.loadState();
          const target = st.cart.find(x => x.sku === b.dataset.sku);
          if (target) target.qty += 1;
          Store.saveState(st);
          updateCartBadge();
          renderCartContent();
        });
      });

      modal.querySelectorAll('.js-cart-dec').forEach(b => {
        b.addEventListener('click', () => {
          const st = Store.loadState();
          const target = st.cart.find(x => x.sku === b.dataset.sku);
          if (target) {
            target.qty -= 1;
            if (target.qty <= 0) {
              st.cart = st.cart.filter(x => x.sku !== b.dataset.sku);
            }
          }
          Store.saveState(st);
          updateCartBadge();
          renderCartContent();
        });
      });

      modal.querySelectorAll('.js-cart-del').forEach(b => {
        b.addEventListener('click', () => {
          const st = Store.loadState();
          st.cart = st.cart.filter(x => x.sku !== b.dataset.sku);
          Store.saveState(st);
          updateCartBadge();
          renderCartContent();
        });
      });

      const checkoutBtn = modal.querySelector('#confirmCheckoutBtn');
      if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
          // Wajib login sebagai pelanggan untuk menyelesaikan pesanan
          const activeSession = Store.getSession();
          if (!activeSession) {
            modal.classList.remove('active');
            Store.showToast('Silakan Masuk Terlebih Dahulu', 'Masuk ke akun pelanggan Anda untuk menyelesaikan pemesanan.');
            setTimeout(() => {
              window.location.href = 'login.html';
            }, 700);
            return;
          }

          const st = Store.loadState();
          const custName = modal.querySelector('#checkoutCustomerName').value.trim() || activeSession.fullName;
          const payMethod = modal.querySelector('#checkoutPaymentMethod').value;
          const nextNum = String(st.orders.length + 1).padStart(2, '0');
          const invNo = `#INV-2611-${nextNum}`;

          const orderItems = detailedCart.map(i => ({
            sku: i.sku,
            name: `${i.category.charAt(0) + i.category.slice(1).toLowerCase()} ${i.model}`,
            category: i.category,
            weight: i.weight,
            rate: i.rate,
            qty: i.qty,
            price: i.price
          }));

          const newOrder = {
            invoiceNo: invNo,
            customerName: custName,
            customerEmail: activeSession.email || 'paril@gmail.com',
            date: '2026-11-06',
            items: orderItems,
            totalWeight: Math.round(totalWeight * 100) / 100,
            totalAmount: Math.round(totalPrice),
            status: 'Menunggu Bayar',
            paymentProof: null,
            paymentMethod: payMethod
          };

          st.orders.unshift(newOrder);
          st.cart = [];
          Store.saveState(st);
          updateCartBadge();
          modal.classList.remove('active');

          Store.showToast('Pesanan Berhasil Dibuat', `Nota ${invNo} sebesar ${Store.formatRupiah(totalPrice)} siap dibayar.`);
          Store.openReceiptModal(newOrder);

          if (document.body.getAttribute('data-page') === 'pelanggan') {
            initCustomerDashboard();
          }
        });
      }
    };

    renderCartContent();
    modal.classList.add('active');
  }

  /* ========================================================================
     RENDER GRID KATALOG KOLEKSI PERHIASAN
     ======================================================================== */
  function renderCatalogGrid(containerId, filterCategory = 'ALL', searchQuery = '') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const state = Store.loadState();
    const q = searchQuery.trim().toLowerCase();

    const filtered = state.catalog.filter(item => {
      const matchCat = filterCategory === 'ALL' || item.category === filterCategory;
      const matchQ = !q ||
        item.sku.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:2.5rem;background:#FFF;border:1px solid #E5E7EB;border-radius:14px;">
          <p>Koleksi perhiasan yang Anda cari tidak ditemukan.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(item => `
      <article class="product-card" data-sku="${item.sku}">
        <div class="product-visual">
          <span class="product-sku-tag">${item.sku}</span>
          <span class="product-cat-badge">${item.category}</span>
          ${getProductVisualHtml(item)}
          ${Store.isCuttable(item) ? `<span class="product-cut-tag" title="Model rantai: bisa dipotong jika kebesaran"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg> Bisa Dipotong</span>` : ''}
        </div>
        <div class="product-body">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.25rem;">
              <span class="badge ${item.rate === 35 ? 'badge-gold' : 'badge-silver'}">${item.badge || 'Perak 925'}</span>
              <small style="color:#059669;font-weight:600;">Stok: ${item.stock}</small>
            </div>
            <h3 class="product-title">${item.model}</h3>
            <div class="product-specs">
              <div class="spec-row">
                <span>Berat Perak:</span>
                <strong>${Store.formatGram(item.weight)}</strong>
              </div>
              <div class="spec-row">
                <span>Tarif Gramasi:</span>
                <strong>Rp ${item.rate}.000 / gr</strong>
              </div>
            </div>
          </div>
          <div class="product-price-row">
            <div>
              <small style="display:block;font-size:0.7rem;color:#6B7280;">Harga Koleksi</small>
              <span class="product-price">${Store.formatRupiah(item.price)}</span>
            </div>
            <button type="button" class="btn btn-sm btn-gold js-add-cart" data-sku="${item.sku}">
              + Keranjang
            </button>
          </div>
        </div>
      </article>
    `).join('');

    container.querySelectorAll('.js-add-cart').forEach(btn => {
      btn.addEventListener('click', () => addToCart(btn.dataset.sku));
    });
  }

  /* ========================================================================
     1. HALAMAN UTAMA / STOREFRONT PUBLIK (index.html)
     ======================================================================== */
  function initLandingPage() {
    const summary = Store.getCatalogSummary();

    const statModels = document.getElementById('heroTotalModels');
    const statWeight = document.getElementById('heroTotalWeight');
    const statValue = document.getElementById('heroTotalValue');
    if (statModels) statModels.textContent = `${summary.totalModels} Koleksi`;
    if (statWeight) statWeight.textContent = Store.formatGram(summary.totalWeight);
    if (statValue) statValue.textContent = Store.formatRupiah(summary.totalValue);

    let activeCat = 'ALL';
    let currentSearch = '';
    renderCatalogGrid('landingCatalogGrid', activeCat, currentSearch);

    document.querySelectorAll('.js-landing-cat-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.js-landing-cat-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeCat = tab.dataset.cat;
        renderCatalogGrid('landingCatalogGrid', activeCat, currentSearch);
      });
    });

    const searchInput = document.getElementById('landingSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        renderCatalogGrid('landingCatalogGrid', activeCat, currentSearch);
      });
    }

    const summaryBody = document.getElementById('landingInventorySummaryBody');
    const summaryFoot = document.getElementById('landingInventorySummaryFoot');
    if (summaryBody && summaryFoot) {
      summaryBody.innerHTML = summary.categories.map((cat, idx) => `
        <tr>
          <td><strong>${idx + 1}. ${cat.name}</strong> <span style="color:#6B7280;font-size:0.8rem;">- ${cat.desc}</span></td>
          <td style="text-align:center;"><strong>${cat.modelCount}</strong> Model</td>
          <td style="text-align:center;"><strong>${Store.formatGram(cat.totalWeight)}</strong></td>
          <td style="text-align:right;"><strong>${Store.formatRupiah(cat.totalValue)}</strong></td>
        </tr>
      `).join('');

      summaryFoot.innerHTML = `
        <tr>
          <td><strong>TOTAL KOLEKSI EROPA SILVER</strong></td>
          <td style="text-align:center;"><strong>${summary.totalModels} Model</strong></td>
          <td style="text-align:center;"><strong>${Store.formatGram(summary.totalWeight)}</strong></td>
          <td style="text-align:right;"><strong>${Store.formatRupiah(summary.totalValue)}</strong></td>
        </tr>
      `;
    }

    const weightInp = document.getElementById('pubCalcWeight');
    const rateSel = document.getElementById('pubCalcRate');
    const outFormula = document.getElementById('pubCalcFormula');
    const outResult = document.getElementById('pubCalcResult');

    const updatePubCalc = () => {
      if (!weightInp || !rateSel) return;
      const calc = Store.calculateJewelryPrice(weightInp.value, rateSel.value);
      const roundedNote = calc.isRounded ? ` (Dibulatkan dari ${Store.formatRupiah(calc.rawPrice)})` : '';
      outFormula.textContent = `${Store.formatGram(calc.weight)} × Rp ${calc.rate}.000/gr${roundedNote}`;
      outResult.textContent = Store.formatRupiah(calc.finalPrice);
    };

    if (weightInp && rateSel) {
      weightInp.addEventListener('input', updatePubCalc);
      rateSel.addEventListener('change', updatePubCalc);
      updatePubCalc();
    }
  }

  /* ========================================================================
     2. HALAMAN MASUK & REGISTRASI AKUN (login.html)
     ======================================================================== */
  function initLoginPage() {
    const tabLogin = document.getElementById('tabModeLogin');
    const tabRegister = document.getElementById('tabModeRegister');
    const loginForm = document.getElementById('loginFormEl');
    const registerForm = document.getElementById('registerFormEl');
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');

    if (tabLogin && tabRegister) {
      tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
      });
      tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.style.display = 'block';
        loginForm.style.display = 'none';
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const result = Store.authenticate(emailInput.value, passwordInput.value);
        if (!result.ok) {
          Store.showToast('Gagal Masuk', result.message);
          return;
        }
        loginWithAccount(result.account);
      });
    }

    if (registerForm) {
      registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regFullName').value.trim() || 'Pelanggan Baru';
        const email = document.getElementById('regEmail').value.trim() || 'member@eropasilver.id';
        const password = document.getElementById('regPassword').value;
        const customUser = {
          id: '#ES-2699',
          name: name.split(' ')[0],
          fullName: name,
          role: 'pelanggan',
          roleLabel: 'Pelanggan Member',
          workspaceName: 'Member Eropa Silver',
          email: email,
          dashboardUrl: 'pelanggan.html'
        };
        Store.registerMember(customUser, password);
        Store.setSession(customUser);
        Store.showToast('Akun Berhasil Dibuat', `Selamat datang di Eropa Silver, ${name}!`);
        setTimeout(() => {
          window.location.href = 'pelanggan.html';
        }, 700);
      });
    }
  }

  function loginWithAccount(userAccount) {
    Store.setSession(userAccount);

    Store.showToast(
      'Berhasil Masuk',
      `Selamat datang kembali, ${userAccount.fullName} (${userAccount.roleLabel}).`
    );
    setTimeout(() => {
      window.location.href = userAccount.dashboardUrl;
    }, 550);
  }

  /* ========================================================================
     3. DASHBOARD PELANGGAN (pelanggan.html - BENTO GRID)
     ======================================================================== */
  function initCustomerDashboard() {
    const state = Store.loadState();

    const myOrders = state.orders.filter(o => o.customerName.toLowerCase().includes('paril'));
    const activeOrdersCount = myOrders.filter(o => o.status === 'Menunggu Verifikasi' || o.status === 'Menunggu Bayar').length;
    const unpaidCount = myOrders.filter(o => o.status === 'Menunggu Bayar').length;
    const completedCount = myOrders.filter(o => o.status === 'Selesai').length;
    const totalSpentWeight = myOrders.filter(o => o.status === 'Selesai').reduce((s, o) => s + o.totalWeight, 0);

    const elActive = document.getElementById('custActiveCount');
    const elUnpaid = document.getElementById('custUnpaidCount');
    const elCompleted = document.getElementById('custCompletedCount');
    const elSageWeight = document.getElementById('custSageTotalWeight');

    if (elActive) elActive.textContent = `${activeOrdersCount}`;
    if (elUnpaid) elUnpaid.textContent = `${unpaidCount}`;
    if (elCompleted) elCompleted.textContent = `${completedCount}`;
    if (elSageWeight) elSageWeight.textContent = Store.formatGram(totalSpentWeight);

    // Kartu perhiasan terakhir yang dibeli (dengan foto)
    renderCustomerFeaturedItem(state, myOrders);

    // Render Tabel Riwayat Pesanan Terbaru (Bento Region Style)
    renderCustomerOrdersTable(state);

    // Render Katalog Belanja
    let activeCat = 'ALL';
    let searchKeyword = '';
    renderCatalogGrid('customerCatalogGrid', activeCat, searchKeyword);

    document.querySelectorAll('.js-cust-cat-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.js-cust-cat-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCat = btn.dataset.cat;
        renderCatalogGrid('customerCatalogGrid', activeCat, searchKeyword);
      });
    });

    const sideSearch = document.getElementById('custSidebarSearch');
    if (sideSearch) {
      sideSearch.addEventListener('input', (e) => {
        searchKeyword = e.target.value;
        renderCatalogGrid('customerCatalogGrid', activeCat, searchKeyword);
      });
    }
  }

  function renderCustomerFeaturedItem(state, myOrders) {
    const wrap = document.getElementById('custFeaturedCard');
    if (!wrap) return;
    const lastOrder = myOrders[0];
    const lastItem = lastOrder && lastOrder.items[0];
    const product = lastItem ? state.catalog.find(c => c.sku === lastItem.sku) : null;
    if (!lastItem) return;
    const img = Store.getProductImage(product);
    wrap.querySelector('.js-feat-invoice').textContent = lastOrder.invoiceNo;
    wrap.querySelector('.js-feat-name').textContent = lastItem.name;
    wrap.querySelector('.js-feat-weight').textContent = `Perak 925 - ${Store.formatGram(lastItem.weight)}`;
    wrap.querySelector('.js-feat-price').textContent = Store.formatRupiah(lastItem.price);
    const imgEl = wrap.querySelector('.js-feat-img');
    if (imgEl && img) {
      imgEl.src = img;
      imgEl.alt = lastItem.name;
      imgEl.classList.add('featured-photo');
      imgEl.removeAttribute('width');
      imgEl.removeAttribute('height');
    }
  }

  function renderCustomerOrdersTable(state) {
    const tbody = document.getElementById('customerOrdersTableBody');
    if (!tbody) return;

    const myOrders = state.orders.filter(o => o.customerName.toLowerCase().includes('paril'));
    const colors = ['#DCFCE7', '#FEF3C7', '#DBEAFE', '#F3E8FF', '#FFE4E6'];
    const textColors = ['#065F46', '#92400E', '#1E40AF', '#6B21A8', '#9F1239'];

    tbody.innerHTML = myOrders.map((order, idx) => {
      const mainItem = order.items.map(i => i.name).join(', ');
      const rateVal = order.items[0]?.rate || 30;
      const isPending = order.status === 'Menunggu Bayar';

      let statusActionHtml = '';
      if (isPending) {
        statusActionHtml = `
          <button type="button" class="btn btn-sm btn-gold js-pay-order" data-inv="${order.invoiceNo}">
            Bayar Tagihan
          </button>
        `;
      } else if (order.status === 'Menunggu Verifikasi') {
        statusActionHtml = `<span class="badge badge-info">Proses Verifikasi</span>`;
      } else {
        statusActionHtml = `<span class="badge badge-success">Selesai</span>`;
      }

      return `
        <tr>
          <td>
            <div class="region-cell">
              <span class="region-circle-badge" style="background:${colors[idx % colors.length]};color:${textColors[idx % textColors.length]};">
                ${order.items[0]?.sku.slice(0, 3) || 'SLV'}
              </span>
              <div>
                <strong style="display:block;color:#111827;">${mainItem}</strong>
                <small style="color:#6B7280;">${order.invoiceNo} - ${order.date}</small>
              </div>
            </div>
          </td>
          <td><strong>${Store.formatGram(order.totalWeight)}</strong></td>
          <td>${Store.getSparklineSvg(isPending ? 'down' : 'up')}</td>
          <td><span class="warm-tech-pill">Tarif Rp ${rateVal}.000/gr</span></td>
          <td><strong>${Store.formatRupiah(order.totalAmount)}</strong></td>
          <td>
            <div style="display:flex;align-items:center;gap:0.4rem;">
              ${statusActionHtml}
              <button type="button" class="btn btn-sm btn-outline js-print-nota" data-inv="${order.invoiceNo}" title="Lihat dan Cetak Nota">
                Nota
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('.js-pay-order').forEach(btn => {
      btn.addEventListener('click', () => openUploadPaymentModal(btn.dataset.inv));
    });

    tbody.querySelectorAll('.js-print-nota').forEach(btn => {
      btn.addEventListener('click', () => {
        const st = Store.loadState();
        const ord = st.orders.find(o => o.invoiceNo === btn.dataset.inv);
        if (ord) Store.openReceiptModal(ord);
      });
    });
  }

  function openUploadPaymentModal(invoiceNo) {
    const state = Store.loadState();
    const order = state.orders.find(o => o.invoiceNo === invoiceNo);
    if (!order) return;

    let modal = document.getElementById('es-pay-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'es-pay-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3>Konfirmasi Pembayaran (${order.invoiceNo})</h3>
          <button type="button" class="btn-close-modal" id="closePayModal">&times;</button>
        </div>
        <form id="uploadPayForm">
          <div class="modal-body">
            <div style="background:#FFFBEB;border:1px solid #FDE68A;padding:0.95rem;border-radius:12px;margin-bottom:1rem;">
              <div><strong>Koleksi:</strong> ${order.items.map(i => i.name).join(', ')}</div>
              <div><strong>Total Berat:</strong> ${Store.formatGram(order.totalWeight)}</div>
              <div><strong>Tagihan:</strong> <span style="font-size:1.15rem;font-weight:800;color:#C68E17;">${Store.formatRupiah(order.totalAmount)}</span></div>
            </div>
            <div class="form-group" style="margin-bottom:0.9rem;">
              <label class="form-label">Rekening Tujuan Eropa Silver</label>
              <select id="payBankSelect" class="form-control">
                <option value="BCA 8820-1192-88 a.n Toko Eropa Silver">BCA 8820-1192-88 a.n Toko Eropa Silver</option>
                <option value="Mandiri 131-00-998877-6 a.n Toko Eropa Silver">Mandiri 131-00-998877-6 a.n Toko Eropa Silver</option>
                <option value="QRIS Resmi Eropa Silver">QRIS Resmi Eropa Silver</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Unggah Bukti Transfer (.jpg / .png / .pdf)</label>
              <input type="file" id="payFileInput" class="form-control" accept="image/*,.pdf">
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline" id="cancelPayBtn">Batal</button>
            <button type="submit" class="btn btn-gold">Kirim Bukti Bayar</button>
          </div>
        </form>
      </div>
    `;

    modal.classList.add('active');
    modal.querySelector('#closePayModal').onclick = () => modal.classList.remove('active');
    modal.querySelector('#cancelPayBtn').onclick = () => modal.classList.remove('active');

    modal.querySelector('#uploadPayForm').onsubmit = (e) => {
      e.preventDefault();
      const fileInp = modal.querySelector('#payFileInput');
      const fileName = (fileInp.files && fileInp.files[0])
        ? fileInp.files[0].name
        : `bukti_transfer_${invoiceNo.replace('#', '').toLowerCase()}.jpg`;

      const st = Store.loadState();
      const target = st.orders.find(o => o.invoiceNo === invoiceNo);
      if (target) {
        target.status = 'Menunggu Verifikasi';
        target.paymentProof = fileName;
        target.paymentMethod = modal.querySelector('#payBankSelect').value;
        Store.saveState(st);
      }
      modal.classList.remove('active');
      Store.showToast('Bukti Pembayaran Terkirim', `Pembayaran ${invoiceNo} sedang diverifikasi oleh tim operasional.`);
      initCustomerDashboard();
    };
  }

  /* ========================================================================
     4. DASHBOARD ADMIN OPERASIONAL (admin.html - BENTO GRID)
     ======================================================================== */
  function initAdminDashboard() {
    let activeCategoryFilter = 'ALL';
    let searchKeyword = '';

    const refreshAdminView = () => {
      const state = Store.loadState();
      const summary = Store.getCatalogSummary(state.catalog);

      const elSku = document.getElementById('admTotalSku');
      const elWeight = document.getElementById('admTotalWeight');
      const elVerify = document.getElementById('admPendingVerify');
      const elServices = document.getElementById('admServiceCount');
      const elSageModels = document.getElementById('admSageModels');

      const pendingVerifyCount = state.orders.filter(o => o.status === 'Menunggu Verifikasi' || o.status === 'Menunggu Bayar').length;

      if (elSku) elSku.textContent = `${summary.totalModels} Model`;
      if (elWeight) elWeight.textContent = Store.formatGram(summary.totalWeight);
      if (elVerify) elVerify.textContent = `${pendingVerifyCount}`;
      if (elServices) elServices.textContent = `${(state.serviceLogs || []).length}`;
      if (elSageModels) elSageModels.textContent = Store.formatGram(summary.totalWeight);

      renderAdminCatalogTable(state, activeCategoryFilter, searchKeyword);
      renderAdminVerificationTable(state);
      renderServiceLogs(state);
    };

    initAdminCalculator(refreshAdminView);
    initCutService(refreshAdminView);
    initTradeService(refreshAdminView);

    document.querySelectorAll('.js-adm-cat-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.js-adm-cat-filter').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategoryFilter = btn.dataset.cat;
        const labelEl = document.getElementById('admCatalogFilterLabel');
        if (labelEl) {
          labelEl.textContent = activeCategoryFilter === 'ALL' ? 'Semua Kategori' : `Kategori ${activeCategoryFilter}`;
        }
        refreshAdminView();
      });
    });

    const sideSearch = document.getElementById('admSidebarSearch');
    if (sideSearch) {
      sideSearch.addEventListener('input', (e) => {
        searchKeyword = e.target.value;
        refreshAdminView();
      });
    }

    refreshAdminView();
  }

  function initAdminCalculator(onCatalogUpdated) {
    const skuSelect = document.getElementById('admCalcSkuSelect');
    const catSelect = document.getElementById('admCalcCategory');
    const modelInput = document.getElementById('admCalcModel');
    const weightInput = document.getElementById('admCalcWeight');
    const rateSelect = document.getElementById('admCalcRate');
    const formulaText = document.getElementById('admCalcFormulaText');
    const resultValue = document.getElementById('admCalcResultValue');
    const saveBtn = document.getElementById('admCalcSaveBtn');

    if (!catSelect || !weightInput || !rateSelect) return;

    const populateSkuDropdown = () => {
      const state = Store.loadState();
      if (!skuSelect) return;
      const currentVal = skuSelect.value || 'GLG-03';
      skuSelect.innerHTML = `<option value="NEW">+ Tambah Koleksi SKU Baru</option>` +
        state.catalog.map(item => `
          <option value="${item.sku}" ${item.sku === currentVal ? 'selected' : ''}>
            ${item.sku} - ${item.category} ${item.model} (${Store.formatGram(item.weight)})
          </option>
        `).join('');
    };

    const runCalculation = () => {
      const res = Store.calculateJewelryPrice(weightInput.value, rateSelect.value);
      const roundBadge = res.isRounded
        ? ` (Dibulatkan dari ${Store.formatRupiah(res.rawPrice)})`
        : '';
      formulaText.innerHTML = `Berat <strong>${Store.formatGram(res.weight)}</strong> &times; Tarif <strong>Rp ${res.rate}.000/gr</strong>${roundBadge}`;
      resultValue.textContent = Store.formatRupiah(res.finalPrice);
      return res;
    };

    if (skuSelect) {
      populateSkuDropdown();
      skuSelect.addEventListener('change', () => {
        const st = Store.loadState();
        const found = st.catalog.find(i => i.sku === skuSelect.value);
        if (found) {
          catSelect.value = found.category;
          modelInput.value = found.model;
          weightInput.value = found.weight;
          rateSelect.value = String(found.rate);
        } else {
          modelInput.value = '';
          weightInput.value = '5.0';
          rateSelect.value = '30';
        }
        runCalculation();
      });
    }

    weightInput.addEventListener('input', runCalculation);
    rateSelect.addEventListener('change', runCalculation);
    runCalculation();

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const st = Store.loadState();
        const calc = runCalculation();
        const selectedSku = skuSelect ? skuSelect.value : 'NEW';
        const modelName = modelInput.value.trim() || 'Model Baru';
        const cat = catSelect.value;

        if (selectedSku !== 'NEW') {
          const item = st.catalog.find(i => i.sku === selectedSku);
          if (item) {
            item.category = cat;
            item.model = modelName;
            item.weight = calc.weight;
            item.rate = calc.rate;
            item.price = calc.finalPrice;
            Store.saveState(st);
            Store.showToast(
              'Katalog Diperbarui',
              `${item.sku} (${item.model}) kini ${Store.formatGram(item.weight)} = ${Store.formatRupiah(item.price)}.`
            );
          }
        } else {
          const prefixMap = { KALUNG: 'KLG', GELANG: 'GLG', ANTING: 'ANT', CINCIN: 'CNC', LIONTIN: 'LNT' };
          const catCount = st.catalog.filter(i => i.category === cat).length + 1;
          const newSku = `${prefixMap[cat] || 'SLV'}-0${catCount}`;
          st.catalog.push({
            id: Date.now(),
            sku: newSku,
            category: cat,
            model: modelName,
            weight: calc.weight,
            rate: calc.rate,
            price: calc.finalPrice,
            stock: 5,
            status: 'Tersedia',
            badge: 'Baru'
          });
          Store.saveState(st);
          Store.showToast('Koleksi Ditambahkan', `${newSku} - ${modelName} (${Store.formatRupiah(calc.finalPrice)}) berhasil disimpan.`);
        }

        populateSkuDropdown();
        onCatalogUpdated();
      });
    }
  }

  function renderAdminCatalogTable(state, categoryFilter, searchKeyword = '') {
    const tbody = document.getElementById('admCatalogTableBody');
    const tfoot = document.getElementById('admCatalogTableFoot');
    if (!tbody) return;

    const q = searchKeyword.trim().toLowerCase();
    const items = state.catalog.filter(i => {
      const matchCat = categoryFilter === 'ALL' || i.category === categoryFilter;
      const matchQ = !q || i.sku.toLowerCase().includes(q) || i.model.toLowerCase().includes(q) || i.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    const totalWeight = items.reduce((s, i) => s + Number(i.weight), 0);
    const totalPrice = items.reduce((s, i) => s + Number(i.price), 0);
    const badgeBg = { KALUNG: '#DCFCE7', GELANG: '#FEF3C7', ANTING: '#DBEAFE', CINCIN: '#F3E8FF', LIONTIN: '#FFE4E6' };
    const badgeFg = { KALUNG: '#065F46', GELANG: '#92400E', ANTING: '#1E40AF', CINCIN: '#6B21A8', LIONTIN: '#9F1239' };

    tbody.innerHTML = items.map(item => `
      <tr>
        <td>
          <div class="region-cell">
            <span class="region-circle-badge" style="background:${badgeBg[item.category] || '#F3F4F6'};color:${badgeFg[item.category] || '#111827'};">
              ${item.sku.slice(0, 3)}
            </span>
            <div>
              <strong style="display:block;color:#111827;">${item.model}</strong>
              <small style="color:#6B7280;">${item.sku} - ${item.category}</small>
            </div>
          </div>
        </td>
        <td><strong>${ item.stock } pcs</strong></td>
        <td><strong>${Store.formatGram(item.weight)}</strong></td>
        <td>${Store.getSparklineSvg(item.rate === 35 ? 'up' : 'up')}</td>
        <td><span class="warm-tech-pill">Tarif Rp ${item.rate}.000/gr</span></td>
        <td><strong>${Store.formatRupiah(item.price)}</strong></td>
        <td>
          <button type="button" class="btn btn-sm btn-outline js-load-calc" data-sku="${item.sku}">
            Ubah
          </button>
        </td>
      </tr>
    `).join('');

    if (tfoot) {
      tfoot.innerHTML = `
        <tr>
          <td colspan="2">TOTAL (${items.length} Model)</td>
          <td>${Store.formatGram(totalWeight)}</td>
          <td colspan="2"></td>
          <td colspan="2">${Store.formatRupiah(totalPrice)}</td>
        </tr>
      `;
    }

    tbody.querySelectorAll('.js-load-calc').forEach(btn => {
      btn.addEventListener('click', () => {
        const skuSelect = document.getElementById('admCalcSkuSelect');
        if (skuSelect) {
          skuSelect.value = btn.dataset.sku;
          skuSelect.dispatchEvent(new Event('change'));
          skuSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
          Store.showToast('Siap Diedit', `Item ${btn.dataset.sku} telah dimuat pada kalkulator.`);
        }
      });
    });
  }

  function renderAdminVerificationTable(state) {
    const tbody = document.getElementById('admOrdersVerifyBody');
    if (!tbody) return;

    tbody.innerHTML = state.orders.map(ord => {
      const badgeClass = ord.status === 'Selesai'
        ? 'badge-success'
        : ord.status === 'Menunggu Verifikasi'
          ? 'badge-info'
          : 'badge-warning';

      return `
        <tr>
          <td><strong>${ord.invoiceNo}</strong><br><small style="color:#6B7280;">${ord.date}</small></td>
          <td><strong>${ord.customerName}</strong><br><small style="color:#6B7280;">${ord.paymentMethod || '-'}</small></td>
          <td>${ord.items.map(i => `${i.name} (${Store.formatGram(i.weight)})`).join('<br>')}</td>
          <td><strong>${Store.formatRupiah(ord.totalAmount)}</strong></td>
          <td>
            <span class="badge ${badgeClass}">${ord.status}</span>
            ${ord.paymentProof ? `<div style="font-size:0.72rem;color:#2563EB;margin-top:0.2rem;">Lampiran: ${ord.paymentProof}</div>` : ''}
          </td>
          <td>
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              ${ord.status !== 'Selesai' ? `
                <button type="button" class="btn btn-sm btn-success js-approve-order" data-inv="${ord.invoiceNo}">
                  &#10003; Setujui
                </button>
              ` : ''}
              <button type="button" class="btn btn-sm btn-outline js-adm-nota" data-inv="${ord.invoiceNo}">
                Nota
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('.js-approve-order').forEach(btn => {
      btn.addEventListener('click', () => {
        const st = Store.loadState();
        const target = st.orders.find(o => o.invoiceNo === btn.dataset.inv);
        if (target) {
          target.status = 'Selesai';
          if (!target.paymentProof) target.paymentProof = 'verifikasi_kasir.jpg';
          Store.saveState(st);
          Store.showToast('Pembayaran Disetujui', `Transaksi ${target.invoiceNo} telah diverifikasi lunas.`);
          initAdminDashboard();
        }
      });
    });

    tbody.querySelectorAll('.js-adm-nota').forEach(btn => {
      btn.addEventListener('click', () => {
        const st = Store.loadState();
        const target = st.orders.find(o => o.invoiceNo === btn.dataset.inv);
        if (target) Store.openReceiptModal(target);
      });
    });
  }

  /* ------------------------------------------------------------------------
     KASIR: POTONG GELANG / KALUNG RANTAI & HITUNG ULANG HARGA PER GRAM
     ------------------------------------------------------------------------ */
  function nextInvoiceNo(st) {
    const nextNum = String(st.orders.length + 1).padStart(2, '0');
    return `#INV-2611-${nextNum}`;
  }

  function initCutService(onUpdated) {
    const skuSel = document.getElementById('cutSkuSelect');
    const origInp = document.getElementById('cutOriginalWeight');
    const newInp = document.getElementById('cutNewWeight');
    const custInp = document.getElementById('cutCustomerName');
    const formula = document.getElementById('cutFormulaText');
    const result = document.getElementById('cutResultValue');
    const saveBtn = document.getElementById('cutSaveBtn');
    if (!skuSel || !newInp) return;

    const st0 = Store.loadState();
    const cuttable = st0.catalog.filter(Store.isCuttable);
    skuSel.innerHTML = cuttable.map(i => `
      <option value="${i.sku}">${i.sku} - ${i.category} ${i.model} (${Store.formatGram(i.weight)}, Rp ${i.rate}.000/gr)</option>
    `).join('');

    const getItem = () => Store.loadState().catalog.find(i => i.sku === skuSel.value);

    const compute = () => {
      const item = getItem();
      if (!item) return null;
      const before = Store.calculateJewelryPrice(item.weight, item.rate);
      const after = Store.calculateJewelryPrice(newInp.value, item.rate);
      const valid = after.weight > 0 && after.weight < Number(item.weight);
      origInp.value = Store.formatGram(item.weight);
      if (!valid) {
        formula.innerHTML = `<span style="color:#FCA5A5;">Berat setelah dipotong harus lebih kecil dari ${Store.formatGram(item.weight)}.</span>`;
        result.textContent = '-';
        return null;
      }
      const cutWeight = Math.round((Number(item.weight) - after.weight) * 100) / 100;
      formula.innerHTML = `Berat akhir <strong>${Store.formatGram(after.weight)}</strong> &times; <strong>Rp ${item.rate}.000/gr</strong>
        <br><small>Harga awal ${Store.formatRupiah(before.finalPrice)} (${Store.formatGram(item.weight)}), dipotong ${Store.formatGram(cutWeight)}, hemat ${Store.formatRupiah(before.finalPrice - after.finalPrice)}</small>`;
      result.textContent = Store.formatRupiah(after.finalPrice);
      return { item, before, after, cutWeight };
    };

    skuSel.addEventListener('change', () => {
      const item = getItem();
      if (item) newInp.value = Math.max(0.1, Math.round((item.weight - 0.5) * 10) / 10);
      compute();
    });
    newInp.addEventListener('input', compute);
    skuSel.dispatchEvent(new Event('change'));

    saveBtn.addEventListener('click', () => {
      const res = compute();
      if (!res) {
        Store.showToast('Berat Tidak Valid', 'Periksa kembali berat perhiasan setelah dipotong.', 'error');
        return;
      }
      const st = Store.loadState();
      const prod = st.catalog.find(i => i.sku === res.item.sku);
      if (!prod || prod.stock <= 0) {
        Store.showToast('Stok Habis', 'Stok perhiasan ini sudah habis.', 'error');
        return;
      }
      const invNo = nextInvoiceNo(st);
      const name = `${prod.category.charAt(0) + prod.category.slice(1).toLowerCase()} ${prod.model}`;
      const order = {
        invoiceNo: invNo,
        customerName: custInp.value.trim() || 'Pembeli Langsung',
        customerEmail: '-',
        date: '2026-11-06',
        items: [{
          sku: prod.sku, name: `${name} (Dipotong)`, category: prod.category,
          weight: res.after.weight, rate: prod.rate, qty: 1, price: res.after.finalPrice,
          note: `Dipotong dari ${Store.formatGram(prod.weight)} menjadi ${Store.formatGram(res.after.weight)}`
        }],
        totalWeight: res.after.weight,
        totalAmount: res.after.finalPrice,
        status: 'Selesai',
        paymentProof: 'pembayaran_tunai_kasir',
        paymentMethod: 'Tunai / Lunas di Kasir'
      };
      prod.stock -= 1;
      st.orders.unshift(order);
      st.serviceLogs = st.serviceLogs || [];
      st.serviceLogs.unshift({
        date: '2026-11-06', type: 'Potong', ref: invNo, customer: order.customerName,
        detail: `${name}: ${Store.formatGram(prod.weight)} → ${Store.formatGram(res.after.weight)}`,
        amount: res.after.finalPrice, direction: 'in'
      });
      Store.saveState(st);
      Store.showToast('Harga Dihitung Ulang', `${invNo}: ${name} ${Store.formatGram(res.after.weight)} = ${Store.formatRupiah(res.after.finalPrice)}.`);
      Store.openReceiptModal(order);
      custInp.value = '';
      onUpdated();
    });
  }

  /* ------------------------------------------------------------------------
     KASIR: TUKAR TAMBAH & JUAL KEMBALI (hanya perhiasan dari Eropa Silver)
     ------------------------------------------------------------------------ */
  function initTradeService(onUpdated) {
    const typeSel = document.getElementById('tradeType');
    const invInp = document.getElementById('tradeInvoiceNo');
    const checkBtn = document.getElementById('tradeCheckBtn');
    const itemSel = document.getElementById('tradeItemSelect');
    const weightInp = document.getElementById('tradeWeight');
    const rateInp = document.getElementById('tradeBuybackRate');
    const newSkuSel = document.getElementById('tradeNewSku');
    const newSkuGroup = document.getElementById('tradeNewSkuGroup');
    const statusBox = document.getElementById('tradeInvoiceStatus');
    const formula = document.getElementById('tradeFormulaText');
    const result = document.getElementById('tradeResultValue');
    const resultLabel = document.getElementById('tradeResultLabel');
    const saveBtn = document.getElementById('tradeSaveBtn');
    if (!typeSel || !invInp) return;

    let activeOrder = null;

    const st0 = Store.loadState();
    newSkuSel.innerHTML = st0.catalog.map(i => `
      <option value="${i.sku}">${i.sku} - ${i.category} ${i.model} (${Store.formatGram(i.weight)} = ${Store.formatRupiah(i.price)})</option>
    `).join('');

    const setStatus = (html, ok) => {
      statusBox.innerHTML = html;
      statusBox.className = `trade-status ${ok ? 'ok' : 'err'}`;
    };

    const lookup = () => {
      const st = Store.loadState();
      const raw = invInp.value.trim().toUpperCase().replace(/^#?/, '#');
      activeOrder = st.orders.find(o => o.invoiceNo.toUpperCase() === raw && o.status === 'Selesai') || null;
      itemSel.innerHTML = '';
      if (!activeOrder) {
        setStatus('&#10007; Nota tidak ditemukan / belum lunas. <strong>Toko tidak menerima perhiasan dari luar Eropa Silver.</strong>', false);
        compute();
        return;
      }
      const available = activeOrder.items.map((it, idx) => ({ it, idx })).filter(x => !x.it.tradedIn);
      if (available.length === 0) {
        setStatus(`&#10007; Seluruh perhiasan pada nota ${activeOrder.invoiceNo} sudah pernah ditukar / dijual kembali.`, false);
        activeOrder = null;
        compute();
        return;
      }
      itemSel.innerHTML = available.map(({ it, idx }) => `
        <option value="${idx}">${it.name} (${Store.formatGram(it.weight)}, beli Rp ${it.rate}.000/gr)</option>
      `).join('');
      setStatus(`&#10003; Nota ${activeOrder.invoiceNo} atas nama <strong>${activeOrder.customerName}</strong> (${activeOrder.date}) terverifikasi sebagai pembelian Eropa Silver.`, true);
      fillItem();
    };

    const fillItem = () => {
      if (!activeOrder) return;
      const it = activeOrder.items[Number(itemSel.value)];
      if (!it) return;
      weightInp.value = it.weight;
      compute();
    };

    const compute = () => {
      const isTukar = typeSel.value === 'tukar';
      newSkuGroup.style.display = isTukar ? '' : 'none';
      if (!activeOrder) {
        formula.textContent = 'Masukkan nomor nota pembelian Eropa Silver lalu klik Cek Nota.';
        result.textContent = '-';
        return null;
      }
      const it = activeOrder.items[Number(itemSel.value)];
      const w = parseFloat(String(weightInp.value).replace(',', '.')) || 0;
      const r = parseFloat(rateInp.value) || 0;
      if (!it || w <= 0 || r <= 0) {
        formula.textContent = 'Lengkapi berat timbang ulang dan harga beli kembali per gram.';
        result.textContent = '-';
        return null;
      }
      const oldValue = Math.round(w * r) * 1000;
      if (!isTukar) {
        resultLabel.textContent = 'Dibayarkan toko ke pelanggan';
        formula.innerHTML = `Berat timbang ulang <strong>${Store.formatGram(w)}</strong> &times; <strong>Rp ${r}.000/gr</strong>`;
        result.textContent = Store.formatRupiah(oldValue);
        return { it, w, r, oldValue, isTukar };
      }
      const st = Store.loadState();
      const newProd = st.catalog.find(i => i.sku === newSkuSel.value);
      if (!newProd) return null;
      const diff = newProd.price - oldValue;
      resultLabel.textContent = diff >= 0 ? 'Kekurangan dibayar pelanggan (lunas)' : 'Kelebihan dibayarkan toko';
      formula.innerHTML = `Baru: ${newProd.model} <strong>${Store.formatRupiah(newProd.price)}</strong> &minus; Lama: ${Store.formatGram(w)} &times; Rp ${r}.000 = <strong>${Store.formatRupiah(oldValue)}</strong>`;
      result.textContent = Store.formatRupiah(Math.abs(diff));
      return { it, w, r, oldValue, isTukar, newProd, diff };
    };

    checkBtn.addEventListener('click', lookup);
    invInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); lookup(); } });
    itemSel.addEventListener('change', fillItem);
    [typeSel, newSkuSel].forEach(el => el.addEventListener('change', compute));
    [weightInp, rateInp].forEach(el => el.addEventListener('input', compute));
    compute();

    saveBtn.addEventListener('click', () => {
      const res = compute();
      if (!res || !activeOrder) {
        Store.showToast('Transaksi Ditolak', 'Hanya perhiasan dengan nota pembelian Eropa Silver yang dapat ditukar / dijual kembali.', 'error');
        return;
      }
      const st = Store.loadState();
      const srcOrder = st.orders.find(o => o.invoiceNo === activeOrder.invoiceNo);
      const srcItem = srcOrder && srcOrder.items[Number(itemSel.value)];
      if (!srcItem || srcItem.tradedIn) return;
      srcItem.tradedIn = true;
      st.serviceLogs = st.serviceLogs || [];

      if (res.isTukar) {
        const prod = st.catalog.find(i => i.sku === res.newProd.sku);
        if (!prod || prod.stock <= 0) {
          Store.showToast('Stok Habis', 'Perhiasan pengganti sudah habis.', 'error');
          return;
        }
        prod.stock -= 1;
        const invNo = nextInvoiceNo(st);
        const name = `${prod.category.charAt(0) + prod.category.slice(1).toLowerCase()} ${prod.model}`;
        const order = {
          invoiceNo: invNo,
          customerName: srcOrder.customerName,
          customerEmail: srcOrder.customerEmail || '-',
          date: '2026-11-06',
          items: [{
            sku: prod.sku, name, category: prod.category, weight: prod.weight, rate: prod.rate, qty: 1, price: prod.price,
            note: `Tukar tambah: ${srcItem.name} (${Store.formatGram(res.w)}) dari nota ${srcOrder.invoiceNo} dinilai ${Store.formatRupiah(res.oldValue)}`
          }],
          totalWeight: prod.weight,
          totalAmount: Math.max(0, res.diff),
          status: 'Selesai',
          paymentProof: 'pembayaran_tunai_kasir',
          paymentMethod: 'Tukar Tambah (Lunas di Kasir)'
        };
        st.orders.unshift(order);
        st.serviceLogs.unshift({
          date: '2026-11-06', type: 'Tukar Tambah', ref: `${srcOrder.invoiceNo} → ${invNo}`, customer: srcOrder.customerName,
          detail: `${srcItem.name} (${Store.formatGram(res.w)}) ditukar ${name}`,
          amount: Math.abs(res.diff), direction: res.diff >= 0 ? 'in' : 'out'
        });
        Store.saveState(st);
        Store.showToast('Tukar Tambah Berhasil', `${invNo}: ${res.diff >= 0 ? 'pelanggan membayar' : 'toko membayar'} ${Store.formatRupiah(Math.abs(res.diff))}.`);
        Store.openReceiptModal(order);
      } else {
        st.serviceLogs.unshift({
          date: '2026-11-06', type: 'Jual Kembali', ref: srcOrder.invoiceNo, customer: srcOrder.customerName,
          detail: `${srcItem.name} (${Store.formatGram(res.w)} × Rp ${res.r}.000/gr)`,
          amount: res.oldValue, direction: 'out'
        });
        Store.saveState(st);
        Store.showToast('Jual Kembali Dicatat', `Toko membayar ${Store.formatRupiah(res.oldValue)} kepada ${srcOrder.customerName}.`);
      }
      activeOrder = null;
      invInp.value = '';
      itemSel.innerHTML = '';
      statusBox.innerHTML = '';
      statusBox.className = 'trade-status';
      compute();
      onUpdated();
    });
  }

  function renderServiceLogs(state) {
    const tbody = document.getElementById('admServiceLogBody');
    if (!tbody) return;
    const logs = state.serviceLogs || [];
    if (logs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#6B7280;padding:1.2rem;">Belum ada transaksi potong, tukar tambah, atau jual kembali.</td></tr>`;
      return;
    }
    const badge = { 'Potong': 'badge-gold', 'Tukar Tambah': 'badge-info', 'Jual Kembali': 'badge-warning' };
    tbody.innerHTML = logs.map(l => `
      <tr>
        <td><span class="badge ${badge[l.type] || 'badge-silver'}">${l.type}</span><br><small style="color:#6B7280;">${l.date}</small></td>
        <td><strong>${l.ref}</strong></td>
        <td>${l.customer}</td>
        <td>${l.detail}</td>
        <td style="text-align:right;"><strong style="color:${l.direction === 'in' ? 'var(--status-success)' : '#DC2626'};">${l.direction === 'in' ? '+' : '−'}${Store.formatRupiah(l.amount)}</strong></td>
      </tr>
    `).join('');
  }

  /* ========================================================================
     5. EXECUTIVE DASHBOARD PEMILIK TOKO / OWNER (owner.html - BENTO GRID)
     ======================================================================== */
  function initOwnerDashboard() {
    const state = Store.loadState();
    const summary = Store.getCatalogSummary(state.catalog);

    const kpiVal = document.getElementById('ownKpiCatalogValue');
    const kpiWeight = document.getElementById('ownKpiCatalogWeight');
    const kpiRevenue = document.getElementById('ownKpiMonthlyRevenue');
    const sageTotal = document.getElementById('ownSageTotalWeight');

    const completedOrders = state.orders.filter(o => o.status === 'Selesai');
    const totalSalesRevenue = completedOrders.reduce((s, o) => s + Number(o.totalAmount), 0);

    if (kpiVal) kpiVal.textContent = Store.formatRupiah(summary.totalValue);
    if (kpiWeight) kpiWeight.textContent = Store.formatGram(summary.totalWeight);
    if (kpiRevenue) kpiRevenue.textContent = Store.formatRupiah(totalSalesRevenue);
    if (sageTotal) sageTotal.textContent = Store.formatGram(summary.totalWeight);

    // Render Multi-Bar Index Chart seperti referensi gambar
    renderIndexBarChart('ownerIndexChartStage');

    // Render Tabel Kategori Gaya Bento (Seperti Plastic Recycling by Region di gambar referensi)
    const regionTableBody = document.getElementById('ownerBentoCategoryBody');
    if (regionTableBody) {
      const sortedCats = [...summary.categories].sort((a, b) => b.totalValue - a.totalValue);
      const colors = ['#FEF3C7', '#DCFCE7', '#F3E8FF', '#DBEAFE', '#FFE4E6'];
      const fgColors = ['#92400E', '#065F46', '#6B21A8', '#1E40AF', '#9F1239'];

      regionTableBody.innerHTML = sortedCats.map((cat, idx) => {
        const sharePct = Math.round((cat.totalValue / (summary.totalValue || 1)) * 100);
        const hasPremium = cat.items.some(i => i.rate === 35);
        const techLabel = hasPremium ? 'Tatahan Permata' : 'Rantai dan Polos';
        return `
          <tr>
            <td>
              <div class="region-cell">
                <span class="region-circle-badge" style="background:${colors[idx % colors.length]};color:${fgColors[idx % fgColors.length]};">
                  ${cat.code}
                </span>
                <div>
                  <strong style="display:block;color:#111827;">${cat.name}</strong>
                  <small style="color:#6B7280;">Koleksi Kategori ${cat.code}</small>
                </div>
              </div>
            </td>
            <td><strong>${cat.modelCount} Model</strong></td>
            <td><strong>${sharePct}%</strong> <small style="color:#6B7280;">(${Store.formatGram(cat.totalWeight)})</small></td>
            <td>${Store.getSparklineSvg(idx % 2 === 1 ? 'down' : 'up')}</td>
            <td><span class="warm-tech-pill">${techLabel}</span></td>
            <td><strong>${Store.formatRupiah(cat.totalValue)}</strong></td>
          </tr>
        `;
      }).join('');
    }

    const printPdfBtn = document.getElementById('ownerPrintPdfBtn');
    const downloadExcelBtn = document.getElementById('ownerDownloadExcelBtn');
    const dateInput = document.getElementById('ownerExportDate');

    if (printPdfBtn) {
      printPdfBtn.addEventListener('click', () => {
        const dt = dateInput ? dateInput.value : '2026-11-06';
        window.location.href = `laporan-harga.html?date=${encodeURIComponent(dt)}&autoprint=1`;
      });
    }

    if (downloadExcelBtn) {
      downloadExcelBtn.addEventListener('click', () => {
        const dt = dateInput ? dateInput.value : '2026-11-06';
        Store.exportCatalogToExcel(dt);
      });
    }

    renderOwnerAdminsTable(state);
  }

  function renderOwnerAdminsTable(state) {
    const tbody = document.getElementById('ownerAdminsTableBody');
    const form = document.getElementById('addAdminForm');
    if (!tbody) return;

    tbody.innerHTML = (state.admins || []).map(adm => `
      <tr>
        <td><strong>${adm.id}</strong></td>
        <td><strong>${adm.name}</strong></td>
        <td>${adm.role}</td>
        <td>${adm.shift}</td>
        <td>${adm.phone}</td>
        <td><span class="badge badge-success">${adm.status}</span></td>
      </tr>
    `).join('');

    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const st = Store.loadState();
        const nextId = `KSR-0${st.admins.length + 1}`;
        const name = document.getElementById('newAdminName').value.trim();
        const role = document.getElementById('newAdminRole').value.trim();
        const shift = document.getElementById('newAdminShift').value;
        const phone = document.getElementById('newAdminPhone').value.trim() || '0812-0000-0000';
        if (!name) return;

        st.admins.push({ id: nextId, name, role, shift, status: 'Aktif', phone });
        Store.saveState(st);
        form.reset();
        Store.showToast('Staf Ditambahkan', `${name} (${nextId}) telah ditambahkan ke tim operasional.`);
        renderOwnerAdminsTable(st);
      };
    }
  }

  /* ========================================================================
     6. HALAMAN CETAK LAPORAN DAFTAR HARGA (laporan-harga.html)
     ======================================================================== */
  function initReportPage() {
    const params = new URLSearchParams(window.location.search);
    const refDate = params.get('date') || '2026-11-06';
    const autoPrint = params.get('autoprint') === '1';

    const dateLabel = document.getElementById('reportDateDisplay');
    if (dateLabel) dateLabel.textContent = refDate;

    const summary = Store.getCatalogSummary();
    const tablesContainer = document.getElementById('reportCategoriesContainer');
    const grandSummaryBody = document.getElementById('reportGrandSummaryBody');
    const grandSummaryFoot = document.getElementById('reportGrandSummaryFoot');

    if (tablesContainer) {
      tablesContainer.innerHTML = summary.categories.map((cat, idx) => `
        <div style="margin-bottom:1.6rem;">
          <h3 style="font-size:0.98rem;font-weight:800;color:#111827;margin-bottom:0.5rem;border-left:4px solid #C68E17;padding-left:0.6rem;">
            ${cat.code}. Kategori ${idx + 1}: ${cat.name}
          </h3>
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:50px;text-align:center;">No</th>
                <th style="width:110px;">Kode SKU</th>
                <th>Model Perhiasan</th>
                <th style="width:120px;text-align:center;">Berat (gr)</th>
                <th style="width:120px;text-align:center;">Harga/gram</th>
                <th style="width:160px;text-align:right;">Jumlah (Rp)</th>
              </tr>
            </thead>
            <tbody>
              ${cat.items.map((item, i) => `
                <tr>
                  <td style="text-align:center;">${i + 1}</td>
                  <td><strong>${item.sku}</strong></td>
                  <td>${item.model}</td>
                  <td style="text-align:center;">${Store.formatGram(item.weight, false)}</td>
                  <td style="text-align:center;">${item.rate}</td>
                  <td style="text-align:right;"><strong>${Store.formatRupiah(item.price)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2">Subtotal ${cat.name}</td>
                <td>${cat.modelCount} Model</td>
                <td style="text-align:center;">${Store.formatGram(cat.totalWeight)}</td>
                <td></td>
                <td style="text-align:right;">${Store.formatRupiah(cat.totalValue)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      `).join('');
    }

    if (grandSummaryBody && grandSummaryFoot) {
      grandSummaryBody.innerHTML = summary.categories.map((cat, idx) => `
        <tr>
          <td><strong>${idx + 1}. ${cat.name}</strong></td>
          <td style="text-align:center;">${cat.modelCount}</td>
          <td style="text-align:center;">${Store.formatGram(cat.totalWeight, false)}</td>
          <td style="text-align:right;"><strong>${Store.formatRupiah(cat.totalValue)}</strong></td>
        </tr>
      `).join('');

      grandSummaryFoot.innerHTML = `
        <tr>
          <td><strong>TOTAL KESELURUHAN</strong></td>
          <td style="text-align:center;"><strong>${summary.totalModels} Model</strong></td>
          <td style="text-align:center;"><strong>${Store.formatGram(summary.totalWeight)}</strong></td>
          <td style="text-align:right;"><strong>${Store.formatRupiah(summary.totalValue)}</strong></td>
        </tr>
      `;
    }

    const printBtn = document.getElementById('triggerPrintPdfBtn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    const excelBtn = document.getElementById('triggerExportExcelBtn');
    if (excelBtn) {
      excelBtn.addEventListener('click', () => Store.exportCatalogToExcel(refDate));
    }

    if (autoPrint) {
      setTimeout(() => window.print(), 450);
    }
  }

})(window, document);
