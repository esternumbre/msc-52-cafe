/* ==========================================================================
   MSC 5.2 CAFE — Keranjang pesanan + checkout WhatsApp
   - Disimpan di localStorage (hanya di browser pengunjung; tidak dikirim ke server).
   - Item tanpa harga tetap bisa dipesan, ditandai "harga dikonfirmasi kasir",
     dan tidak dihitung dalam total.
   - Pesan WhatsApp memuat nama produk, jumlah, subtotal per item, dan total.
   - Nomor WhatsApp diambil dari js/config.js → whatsapp. Jika kosong, checkout
     menampilkan pesan bahwa pemesanan masih dalam tahap konfigurasi.
   Bagian "core" berupa fungsi murni sehingga bisa diuji tanpa browser.
   ========================================================================== */
(function () {
  'use strict';

  const MAX_QTY = 20;
  const ORDER_TYPES = ['Makan di tempat', 'Bawa pulang'];
  const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  const money = (n) => rupiah.format(n || 0);
  const clampQty = (q) => Math.max(0, Math.min(MAX_QTY, Math.floor(Number(q) || 0)));
  const priceOf = (p) => (typeof p === 'number' && p > 0 ? p : null);

  /* ---------- Core: fungsi murni atas array item { id, name, price, image, qty } ---------- */
  const core = {
    add(items, product, qty = 1) {
      if (!product || !product.id) return items;
      const found = items.find((i) => i.id === product.id);
      if (found) return core.setQty(items, product.id, found.qty + qty);
      const n = clampQty(qty);
      return n ? [...items, { id: String(product.id), name: String(product.name), price: priceOf(product.price), image: product.image || '', qty: n }] : items;
    },
    setQty(items, id, qty) {
      const n = clampQty(qty);
      return n ? items.map((i) => (i.id === id ? { ...i, qty: n } : i)) : items.filter((i) => i.id !== id);
    },
    remove: (items, id) => items.filter((i) => i.id !== id),
    lineTotal: (i) => (i.price ? i.price * i.qty : null),
    count: (items) => items.reduce((s, i) => s + i.qty, 0),
    total: (items) => items.reduce((s, i) => s + (i.price ? i.price * i.qty : 0), 0),
    unpriced: (items) => items.filter((i) => !i.price).length,
    // Samakan nama & harga dengan data menu terbaru; buang item yang sudah tidak tersedia
    sync(items, menu) {
      const byId = new Map(menu.map((m) => [m.id, m]));
      return items.filter((i) => byId.has(i.id)).map((i) => {
        const m = byId.get(i.id);
        return { ...i, name: m.name, price: priceOf(m.price), image: m.image || i.image };
      });
    },
    // Bersihkan data localStorage yang rusak atau diubah manual
    sanitize(raw) {
      if (!Array.isArray(raw)) return [];
      return raw.filter((i) => i && typeof i.id === 'string' && typeof i.name === 'string')
        .map((i) => ({ id: i.id, name: i.name.slice(0, 80), price: priceOf(i.price), image: typeof i.image === 'string' ? i.image : '', qty: clampQty(i.qty) }))
        .filter((i) => i.qty > 0);
    },
    message(items, { business = 'MSC 5.2 Cafe', name = '', orderType = '', note = '' } = {}) {
      const lines = items.map((i, n) => `${n + 1}. ${i.name} x${i.qty} — ${i.price ? money(i.price * i.qty) : 'harga dikonfirmasi kasir'}`);
      const unp = core.unpriced(items);
      const out = [`Halo ${business}, saya ingin memesan:`, '', ...lines, '',
        `Total: ${money(core.total(items))}${unp ? ` (belum termasuk ${unp} item yang harganya dikonfirmasi kasir)` : ''}`];
      if (name.trim()) out.push(`Nama: ${name.trim()}`);
      if (orderType) out.push(`Pesanan: ${orderType}`);
      if (note.trim()) out.push(`Catatan: ${note.trim()}`);
      out.push('', 'Terima kasih.');
      return out.join('\n');
    }
  };

  /* ---------- Penyimpanan ---------- */
  const KEY = 'msc52:cart:v1';
  const storage = {
    read() { try { return core.sanitize(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return []; } },
    write(items) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage diblokir/penuh: keranjang tetap jalan selama halaman terbuka */ } }
  };

  window.MSCCart = { core, money, ORDER_TYPES, MAX_QTY };

  /* ---------- Alpine store: $store.cart ---------- */
  document.addEventListener('alpine:init', () => {
    window.Alpine.store('cart', {
      items: [],
      open: false,
      orderTypes: ORDER_TYPES,
      name: '', orderType: ORDER_TYPES[0], note: '',
      nameError: '', notice: '', fallbackUrl: '',
      toast: '', _toastTimer: 0,

      init() {
        this.items = storage.read();
        // Sinkron antar-tab: keranjang di tab lain ikut diperbarui
        window.addEventListener('storage', (e) => { if (e.key === KEY) this.items = storage.read(); });
      },
      save() { storage.write(this.items); },

      get count() { return core.count(this.items); },
      get total() { return core.total(this.items); },
      get totalText() { return money(this.total); },
      get unpriced() { return core.unpriced(this.items); },
      lineText(i) { return i.price ? money(i.price * i.qty) : 'Harga di kasir'; },
      unitText(i) { return i.price ? `${money(i.price)} / item` : 'Harga dikonfirmasi kasir'; },
      qtyOf(id) { const f = this.items.find((i) => i.id === id); return f ? f.qty : 0; },

      add(product, qty = 1) {
        const before = this.qtyOf(product.id);
        this.items = core.add(this.items, product, qty);
        this.save();
        const after = this.qtyOf(product.id);
        this.flash(after === before ? `Maksimal ${MAX_QTY} per item` : `${product.name} ditambahkan ke keranjang`);
      },
      inc(id) { this.items = core.setQty(this.items, id, this.qtyOf(id) + 1); this.save(); },
      dec(id) { this.items = core.setQty(this.items, id, this.qtyOf(id) - 1); this.save(); },
      remove(id) { this.items = core.remove(this.items, id); this.save(); },
      clear() { this.items = []; this.save(); this.notice = ''; this.fallbackUrl = ''; },
      sync(menu) { this.items = core.sync(this.items, menu); this.save(); },

      show() {
        this.open = true; this.notice = ''; this.fallbackUrl = '';
        document.body.style.overflow = 'hidden';
        // menu mobile mereset overflow saat ditutup; kunci lagi di frame berikutnya
        requestAnimationFrame(() => { if (this.open) document.body.style.overflow = 'hidden'; });
      },
      hide() { this.open = false; document.body.style.overflow = ''; },
      flash(text) {
        this.toast = text;
        clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(() => { this.toast = ''; }, 2200);
      },

      get message() {
        return core.message(this.items, { business: window.Alpine.store('biz').name, name: this.name, orderType: this.orderType, note: this.note });
      },
      checkout() {
        this.notice = ''; this.fallbackUrl = '';
        if (!this.items.length) return;
        this.nameError = this.name.trim().length >= 2 ? '' : 'Mohon isi nama pemesan (minimal 2 huruf).';
        if (this.nameError) return;
        const url = window.Alpine.store('biz').wa(this.message);
        if (!url) { this.notice = 'Fitur pemesanan via WhatsApp masih dalam tahap konfigurasi. Silakan pesan langsung di kasir.'; return; }
        const win = window.open(url, '_blank');   // tanpa 'noopener' agar pemblokiran pop-up bisa dideteksi
        if (win) win.opener = null;
        this.fallbackUrl = url;   // tautan cadangan bila pop-up diblokir
        this.notice = win === null ? 'Browser memblokir jendela baru. Klik tautan di bawah untuk membuka WhatsApp.' : 'WhatsApp sudah dibuka di tab baru. Kirim pesannya untuk menyelesaikan pesanan.';
      }
    });
  });
})();
