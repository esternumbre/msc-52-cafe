/* ==========================================================================
   MSC 5.2 CAFE — Halaman Menu
   Filter kategori, pencarian, detail produk (modal), tambah ke keranjang (js/cart.js),
   cetak menu. Data dari Google Sheets / data/menu.json (lihat sheets.js).
   Tautan langsung ke produk: menu.html#<id-produk>, ke kategori: menu.html#coffee
   ========================================================================== */
document.addEventListener('alpine:init', () => {
  const { load, slug } = window.MSCData;
  const CATS = (window.MSC_CONFIG || {}).menu_categories || [];

  window.Alpine.data('menuApp', () => ({
    state: 'loading',          // loading | ready | error
    items: [],
    categories: [],            // [{ name, icon, key }]
    active: 'all',
    query: '',
    selected: null,
    qty: 1,                  // jumlah di modal detail
    boards: ((window.MSC_CONFIG || {}).menu_boards || []).filter((b) => b && b.image),
    board: -1,               // indeks papan menu yang sedang dibuka; -1 = tertutup
    lastFocus: null,

    async init() {
      await this.fetch();
      window.addEventListener('hashchange', () => this.fromHash());
      this.$watch('query', () => this.scrollToResults());
    },

    async fetch(fresh = false) {
      this.state = 'loading';
      const res = await load('menu', { fresh });
      this.items = res.data;
      // Kategori dari config, ditambah kategori baru yang muncul di data
      const known = CATS.map((c) => ({ ...c, key: slug(c.name) }));
      res.data.forEach((i) => { if (!known.some((c) => c.key === slug(i.category))) known.push({ name: i.category, icon: 'fa-utensils', key: slug(i.category) }); });
      this.categories = known;
      // Samakan keranjang (nama & harga) dengan data menu terbaru
      if (!res.error && res.data.length && this.$store.cart) this.$store.cart.sync(res.data);
      this.state = res.error ? 'error' : 'ready';
      this.$nextTick(() => this.fromHash());
    },

    fromHash() {
      const h = decodeURIComponent(location.hash.slice(1));
      if (!h) return;
      const item = this.items.find((i) => i.id === h);
      if (item) return this.open(item);
      if (this.categories.some((c) => c.key === h)) this.active = h;
    },

    setCategory(key) {
      this.active = key;
      this.query = '';
      history.replaceState(null, '', key === 'all' ? location.pathname : `#${key}`);
      this.scrollToResults();
    },
    // Setelah filter berubah, daftar bisa jauh lebih pendek: bawa pengunjung kembali ke awal hasil
    scrollToResults() {
      this.$nextTick(() => {
        const box = this.$refs.results; if (!box) return;
        const bar = document.querySelector('[aria-label="Filter kategori menu"]');
        const stickyH = (document.querySelector('.site-header')?.offsetHeight || 0) + (bar?.closest('.sticky')?.offsetHeight || 0);
        const top = box.getBoundingClientRect().top + window.scrollY - stickyH;
        if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
      });
    },

    countFor(key) { return this.items.filter((i) => slug(i.category) === key).length; },
    itemsFor(key) { return this.items.filter((i) => slug(i.category) === key); },

    get searching() { return this.query.trim().length > 0; },
    get results() {
      const q = this.query.trim().toLowerCase();
      return this.items.filter((i) =>
        (this.active === 'all' || slug(i.category) === this.active) &&
        (!q || `${i.name} ${i.description} ${i.category}`.toLowerCase().includes(q)));
    },
    // Tampilan per kategori; saat mencari → satu grup berisi hasil pencarian
    get groups() {
      if (this.searching) return [{ key: 'results', name: 'Hasil pencarian', icon: 'fa-magnifying-glass', items: this.results }];
      const cats = this.active === 'all' ? this.categories : this.categories.filter((c) => c.key === this.active);
      return cats.map((c) => ({ ...c, items: this.itemsFor(c.key) }));
    },
    get missingPrices() { return this.items.some((i) => !i.priceText); },

    open(item) {
      this.lastFocus = document.activeElement;
      this.selected = item;
      this.qty = 1;
      history.replaceState(null, '', `#${item.id}`);
      document.body.style.overflow = 'hidden';
      this.$nextTick(() => this.$refs.closeBtn && this.$refs.closeBtn.focus());
    },
    close() {
      this.selected = null;
      document.body.style.overflow = '';
      history.replaceState(null, '', this.active === 'all' ? location.pathname : `#${this.active}`);
      if (this.lastFocus) this.lastFocus.focus();
    },
    addSelected() {
      if (!this.selected) return;
      this.$store.cart.add(this.selected, this.qty);
      this.qty = 1;
    },
    orderUrl(item) {
      return this.$store.biz.wa(`Halo MSC 5.2 Cafe, saya ingin memesan ${item.name}${item.priceText ? ` (${item.priceText})` : ''}. Apakah tersedia?`);
    },
    openBoard(i) {
      this.lastFocus = document.activeElement;
      this.board = i;
      document.body.style.overflow = 'hidden';
      this.$nextTick(() => this.$refs.boardClose && this.$refs.boardClose.focus());
    },
    closeBoard() {
      if (this.board < 0) return;
      this.board = -1;
      document.body.style.overflow = '';
      if (this.lastFocus) this.lastFocus.focus();
    },
    printMenu() { window.print(); }
  }));
});
