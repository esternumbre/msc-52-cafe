/* ==========================================================================
   MSC 5.2 CAFE — Halaman Galeri
   Filter kategori, grid masonry (lazy loading), lightbox dengan tombol
   sebelumnya/berikutnya, panah keyboard, swipe, dan penghitung.
   ========================================================================== */
document.addEventListener('alpine:init', () => {
  const { load } = window.MSCData;
  const CATEGORIES = ['Interior Cafe', 'Eksterior Cafe', 'Kopi & Minuman', 'Makanan', 'Aktivitas'];

  window.Alpine.data('galleryApp', () => ({
    state: 'loading',
    items: [],
    sample: false,
    active: 'all',
    index: -1,            // indeks gambar di lightbox (dalam daftar terfilter); -1 = tertutup
    touchX: null,
    lastFocus: null,

    async init() { await this.fetch(); },
    async fetch(fresh = false) {
      this.state = 'loading';
      const res = await load('gallery', { fresh });
      this.items = res.data; this.sample = res.sample || res.data.some((i) => i.sample);
      this.state = res.error ? 'error' : res.data.length ? 'ready' : 'empty';
    },

    get categories() {
      const extra = [...new Set(this.items.map((i) => i.category).filter((c) => c && !CATEGORIES.includes(c)))];
      return [...CATEGORIES, ...extra].filter((c) => this.items.some((i) => i.category === c));
    },
    get filtered() { return this.active === 'all' ? this.items : this.items.filter((i) => i.category === this.active); },
    get current() { return this.filtered[this.index] || null; },

    open(i) {
      this.lastFocus = document.activeElement;
      this.index = i;
      document.body.style.overflow = 'hidden';
      this.$nextTick(() => this.$refs.lbClose && this.$refs.lbClose.focus());
    },
    close() {
      this.index = -1;
      document.body.style.overflow = '';
      if (this.lastFocus) this.lastFocus.focus();
    },
    next() { if (this.filtered.length) this.index = (this.index + 1) % this.filtered.length; },
    prev() { if (this.filtered.length) this.index = (this.index - 1 + this.filtered.length) % this.filtered.length; },
    onKey(e) {
      if (this.index < 0) return;
      if (e.key === 'ArrowRight') this.next();
      else if (e.key === 'ArrowLeft') this.prev();
      else if (e.key === 'Escape') this.close();
    },
    onTouchStart(e) { this.touchX = e.changedTouches[0].clientX; },
    onTouchEnd(e) {
      if (this.touchX === null) return;
      const dx = e.changedTouches[0].clientX - this.touchX;
      if (Math.abs(dx) > 45) (dx < 0 ? this.next() : this.prev());
      this.touchX = null;
    }
  }));
});
