/* ==========================================================================
   MSC 5.2 CAFE — Komponen bersama
   Announcement bar, header, footer, tombol WhatsApp & back-to-top,
   store info bisnis (Alpine), animasi reveal, fallback gambar, komponen Beranda.

   Urutan script di setiap halaman (semua defer):
   config.js → sheets.js → main.js → [menu.js | gallery.js] → alpinejs
   ========================================================================== */
(function () {
  'use strict';
  const { load, loadBusiness, hours, links } = window.MSCData;
  const page = document.body.dataset.page || '';
  document.documentElement.classList.remove('no-js');

  const NAV = [
    { href: 'index.html', label: 'Beranda', key: 'home' },
    { href: 'menu.html', label: 'Menu', key: 'menu' },
    { href: 'about.html', label: 'Tentang Kami', key: 'about' },
    { href: 'gallery.html', label: 'Galeri', key: 'gallery' },
    { href: 'contact.html', label: 'Kontak', key: 'contact' }
  ];
  const cur = (k) => (k === page ? ' aria-current="page"' : '');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const C = window.MSC_CONFIG || {};
  const BRAND = (big) => `
    <a href="index.html" class="brand" aria-label="MSC 5.2 Cafe, ke beranda">
      <img src="assets/images/branding/msc-logo.webp" width="${big ? 64 : 52}" height="${big ? 64 : 52}" alt="Logo MSC 5.2 Cafe" class="${big ? 'w-16 h-16' : 'w-[52px] h-[52px]'} flex-none rounded-full">
      <span class="leading-none">
        <span class="brand-name">MSC 5.2 Cafe</span>
        <span class="brand-sub">Angkasa · Jayapura</span>
      </span>
    </a>`;

  /* ---------- Keranjang (hanya bila js/cart.js dimuat sebelum main.js) ---------- */
  const HAS_CART = !!window.MSCCart;
  const CART_BTN = `
          <button type="button" class="cart-btn" x-data @click="$store.cart.show()" :aria-label="'Buka keranjang, ' + $store.cart.count + ' item'">
            <i class="fa-solid fa-bag-shopping" aria-hidden="true"></i>
            <span class="cart-badge" x-show="$store.cart.count" x-cloak x-text="$store.cart.count > 99 ? '99+' : $store.cart.count"></span>
          </button>`;
  const CART_DRAWER = `
    <div class="no-print" x-data @keydown.escape.window="$store.cart.open && $store.cart.hide()">
      <div class="drawer-overlay" x-show="$store.cart.open" x-cloak x-transition.opacity @click="$store.cart.hide()"></div>
      <aside class="drawer" x-show="$store.cart.open" x-cloak
             x-transition:enter="drawer-enter" x-transition:enter-start="drawer-out" x-transition:leave="drawer-enter" x-transition:leave-end="drawer-out"
             role="dialog" aria-modal="true" aria-labelledby="cart-title" x-effect="$store.cart.open && $nextTick(() => $refs.cartClose.focus())">
        <div class="drawer-head">
          <h2 id="cart-title" class="display-md !text-[1.6rem]">Keranjang <span class="font-num text-base text-muted" x-text="'(' + $store.cart.count + ')'"></span></h2>
          <button type="button" class="dialog-close !static" x-ref="cartClose" @click="$store.cart.hide()" aria-label="Tutup keranjang"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>

        <div class="drawer-body">
          <div class="empty" x-show="!$store.cart.items.length">
            <i class="fa-solid fa-bag-shopping" aria-hidden="true"></i><strong>Keranjang masih kosong</strong>
            <p>Pilih menu favorit Anda, lalu tekan tombol <em>Tambah</em>.</p>
            <a href="menu.html" class="btn btn-primary btn-sm mt-4" @click="$store.cart.hide()">Jelajahi Menu</a>
          </div>

          <ul class="grid gap-3" x-show="$store.cart.items.length">
            <template x-for="i in $store.cart.items" :key="i.id">
              <li class="cart-line">
                <img :src="i.image || 'assets/images/placeholder.svg'" alt="" width="64" height="64" loading="lazy">
                <div class="min-w-0">
                  <p class="font-semibold leading-tight" x-text="i.name"></p>
                  <p class="text-sm text-muted" x-text="$store.cart.unitText(i)"></p>
                  <div class="flex items-center gap-3 mt-2">
                    <div class="qty" role="group" :aria-label="'Jumlah ' + i.name">
                      <button type="button" @click="$store.cart.dec(i.id)" :aria-label="'Kurangi ' + i.name"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
                      <span class="font-num" aria-live="polite" x-text="i.qty"></span>
                      <button type="button" @click="$store.cart.inc(i.id)" :disabled="i.qty >= window.MSCCart.MAX_QTY" :aria-label="'Tambah ' + i.name"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
                    </div>
                    <button type="button" class="text-sm text-muted underline underline-offset-4 hover:text-beige" @click="$store.cart.remove(i.id)">Hapus</button>
                  </div>
                </div>
                <p class="price text-right whitespace-nowrap" x-text="$store.cart.lineText(i)"></p>
              </li>
            </template>
          </ul>

          <form class="grid gap-4 mt-6" x-show="$store.cart.items.length" @submit.prevent="$store.cart.checkout()" novalidate>
            <div>
              <label class="label" for="cart-name">Nama pemesan</label>
              <input id="cart-name" class="field" x-model="$store.cart.name" autocomplete="name" :aria-invalid="!!$store.cart.nameError" aria-describedby="cart-name-err" @input="$store.cart.nameError = ''">
              <p id="cart-name-err" class="field-error" x-show="$store.cart.nameError" x-text="$store.cart.nameError"></p>
            </div>
            <fieldset>
              <legend class="label">Jenis pesanan</legend>
              <div class="flex flex-wrap gap-2">
                <template x-for="t in $store.cart.orderTypes" :key="t">
                  <label class="pill cursor-pointer" :class="$store.cart.orderType === t && 'is-active'"><input type="radio" name="cart-type" class="sr-only" :value="t" x-model="$store.cart.orderType"><span x-text="t"></span></label>
                </template>
              </div>
            </fieldset>
            <div>
              <label class="label" for="cart-note">Catatan (opsional)</label>
              <textarea id="cart-note" class="field !min-h-[80px]" x-model="$store.cart.note" maxlength="300" placeholder="Contoh: es sedikit, gula terpisah"></textarea>
            </div>
            <button type="submit" id="cart-submit" class="hidden" aria-hidden="true" tabindex="-1"></button>
          </form>
        </div>

        <div class="drawer-foot" x-show="$store.cart.items.length">
          <div class="flex items-baseline justify-between gap-4">
            <span class="text-muted">Total</span>
            <span class="price text-2xl" x-text="$store.cart.totalText"></span>
          </div>
          <p class="text-sm text-muted mt-1" x-show="$store.cart.unpriced" x-text="'Belum termasuk ' + $store.cart.unpriced + ' item yang harganya dikonfirmasi kasir.'"></p>
          <button type="button" class="btn btn-wa btn-block mt-4" @click="$store.cart.checkout()"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Pesan via WhatsApp</button>
          <p class="cart-notice" x-show="$store.cart.notice" x-text="$store.cart.notice" role="status"></p>
          <a class="link-arrow text-sm mt-2" x-show="$store.cart.fallbackUrl" :href="$store.cart.fallbackUrl" target="_blank" rel="noopener">Buka WhatsApp <i class="fa-solid fa-arrow-up-right-from-square text-xs" aria-hidden="true"></i></a>
          <button type="button" class="block text-sm text-muted underline underline-offset-4 mt-3 hover:text-beige" @click="$store.cart.clear()">Kosongkan keranjang</button>
        </div>
      </aside>
      <p class="toast" x-show="$store.cart.toast" x-cloak x-transition.opacity role="status" aria-live="polite"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> <span x-text="$store.cart.toast"></span></p>
    </div>`;

  /* ---------- Announcement bar + header ---------- */
  const header = document.getElementById('site-header');
  if (header) {
    header.outerHTML = `
    <div class="announce no-print" x-data>
      <div class="container-site flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-1 py-2 text-center">
        <p class="flex items-center gap-2"><i class="fa-solid fa-location-dot text-beige" aria-hidden="true"></i> MSC 5.2 Cafe · Angkasa, Jayapura</p>
        <p class="flex items-center gap-2"><i class="fa-regular fa-clock text-beige" aria-hidden="true"></i>
          <span x-text="$store.biz.hoursSummary"></span>
          <span class="hidden md:inline-flex items-center gap-2" x-show="$store.biz.status.state !== 'unknown'" x-cloak>·
            <span class="status-dot" :class="{ 'is-open': $store.biz.status.state === 'open', 'is-closed': $store.biz.status.state === 'closed' }"></span>
            <span x-text="$store.biz.status.state === 'open' ? 'Buka sekarang' : 'Sedang tutup'"></span></span>
        </p>
      </div>
    </div>
    <header class="site-header" x-data="{ open:false, scrolled:false }"
            @scroll.window.passive="scrolled = window.scrollY > 40"
            :class="{ 'is-scrolled': scrolled || open }"
            @keydown.escape.window="open=false">
      <div class="container-site h-full flex items-center justify-between gap-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        ${BRAND(false)}
        <nav class="hidden lg:flex items-center gap-8" aria-label="Navigasi utama">
          ${NAV.map((n) => `<a class="nav-link" href="${n.href}"${cur(n.key)}>${n.label}</a>`).join('')}
        </nav>
        <div class="flex items-center gap-3 lg:justify-self-end">
          ${HAS_CART ? CART_BTN : ''}
          <a href="menu.html" class="btn btn-primary btn-sm btn-shine hidden sm:inline-flex">Lihat Menu <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i></a>
          <button type="button" class="menu-toggle lg:hidden"
                  @click="open=!open" :aria-expanded="open.toString()" aria-controls="mobile-nav" :aria-label="open ? 'Tutup menu navigasi' : 'Buka menu navigasi'">
            <i class="fa-solid" :class="open ? 'fa-xmark' : 'fa-bars'" aria-hidden="true"></i>
          </button>
        </div>
      </div>
      <div id="mobile-nav" class="mobile-panel lg:hidden" x-show="open" x-cloak x-transition.opacity
           :style="open ? 'top:' + Math.max(0, $root.getBoundingClientRect().bottom) + 'px' : ''"
           x-effect="document.body.style.overflow = open ? 'hidden' : ''">
        <nav aria-label="Navigasi seluler">
          ${NAV.map((n) => `<a class="mobile-link" href="${n.href}"${cur(n.key)} @click="open=false">${n.label}<i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>`).join('')}
        </nav>
        <div class="grid gap-3 mt-8">
          <a href="menu.html" class="btn btn-primary btn-block">Lihat Menu</a>
          ${HAS_CART ? '<button type="button" class="btn btn-outline btn-block" @click="open=false; $store.cart.show()"><i class="fa-solid fa-bag-shopping" aria-hidden="true"></i> Keranjang <span class="font-num" x-text="\'(\' + $store.cart.count + \')\'"></span></button>' : ''}
          <a :href="$store.biz.directionsUrl" target="_blank" rel="noopener" class="btn btn-outline btn-block"><i class="fa-solid fa-location-arrow" aria-hidden="true"></i> Petunjuk arah</a>
        </div>
        <p class="text-muted text-sm mt-6" x-text="$store.biz.hoursSummary"></p>
      </div>
    </header>`;
  }

  /* ---------- Footer ---------- */
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.outerHTML = `
    <footer class="site-footer" x-data>
      <div class="container-site pt-16 pb-8">
        <div class="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.3fr_1.1fr]">
          <div>
            ${BRAND(true)}
            <p class="mt-5 max-w-xs text-[.97rem]" x-text="$store.biz.description"></p>
            <div class="flex gap-3 mt-6">
              <a class="social-btn" x-show="$store.biz.igUrl" x-cloak :href="$store.biz.igUrl" target="_blank" rel="noopener" aria-label="Instagram MSC 5.2 Cafe"><i class="fa-brands fa-instagram" aria-hidden="true"></i></a>
              <a class="social-btn" x-show="$store.biz.waUrl" x-cloak :href="$store.biz.waUrl" target="_blank" rel="noopener" aria-label="WhatsApp MSC 5.2 Cafe"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i></a>
              <a class="social-btn" :href="$store.biz.directionsUrl" target="_blank" rel="noopener" aria-label="MSC 5.2 Cafe di Google Maps"><i class="fa-solid fa-map-location-dot" aria-hidden="true"></i></a>
            </div>
          </div>
          <div>
            <h2 class="footer-title">Jelajahi</h2>
            <ul class="space-y-2">
              ${NAV.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}
              <li><a href="links.html">Semua Tautan</a></li>
            </ul>
          </div>
          <div>
            <h2 class="footer-title">Kunjungi Kami</h2>
            <address class="not-italic">
              <span class="block" x-text="$store.biz.addressLine"></span>
              <span class="block" x-text="$store.biz.cityLine"></span>
            </address>
            <a class="inline-flex items-center gap-2 mt-3" :href="$store.biz.directionsUrl" target="_blank" rel="noopener">Buka di Google Maps <i class="fa-solid fa-arrow-up-right-from-square text-xs" aria-hidden="true"></i></a>
          </div>
          <div>
            <h2 class="footer-title">Jam Buka</h2>
            <template x-for="h in $store.biz.hoursRows" :key="h.label">
              <p><span class="block" x-text="h.label"></span><span class="block text-ink font-num" x-text="h.text"></span></p>
            </template>
            <p class="mt-3 text-sm text-[#CDBBA8]" x-show="$store.biz.unconfirmedNote" x-text="$store.biz.unconfirmedNote"></p>
            <a class="inline-flex items-center gap-2 mt-4" :href="$store.biz.reviewLink" target="_blank" rel="noopener"><i class="fa-brands fa-google" aria-hidden="true"></i> Tulis ulasan</a>
          </div>
        </div>
        <div class="mt-14 pt-6 border-t border-white/10 flex flex-wrap justify-between gap-3 text-sm text-[#CDBBA8]">
          <p>© ${esc(C.copyright || 'MSC 5.2 Cafe')}</p>
          <p>${esc(C.tagline || '')} · Angkasa, Jayapura, Papua</p>
        </div>
      </div>
    </footer>
    ${HAS_CART ? CART_DRAWER : ''}
    <a class="wa-float no-print" x-data x-show="$store.biz.waUrl" x-cloak :href="$store.biz.waUrl" target="_blank" rel="noopener" aria-label="Chat WhatsApp MSC 5.2 Cafe">
      <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
    </a>
    <button type="button" class="to-top no-print" x-data="{ show:false }" x-show="show" x-cloak x-transition.opacity
            @scroll.window.passive="show = window.scrollY > 700" @click="window.scrollTo({ top: 0, behavior: 'smooth' })" aria-label="Kembali ke atas">
      <i class="fa-solid fa-arrow-up" aria-hidden="true"></i>
    </button>`;
  }

  /* ---------- Alpine: store bisnis + komponen bersama ---------- */
  document.addEventListener('alpine:init', () => {
    const Alpine = window.Alpine;

    Alpine.store('biz', {
      ready: false, _wa: '',
      name: 'MSC 5.2 Cafe', description: '', address: '', addressLine: '', cityLine: '',
      hoursRows: hours.rows(), hoursSummary: hours.summary(), unconfirmedNote: (window.MSC_CONFIG || {}).unconfirmed_days_note || '',
      status: hours.status(),
      waUrl: '', waDisplay: '', igUrl: '', igHandle: '', reviewUrl: '', reviewLink: '', directionsUrl: '', mapEmbedUrl: '',
      wa(text) { return this._wa ? links.whatsapp(this._wa, text) : ''; },
      async init() {
        const b = await loadBusiness();
        Object.assign(this, {
          name: b.name, description: b.description, address: b.address, addressLine: b.addressLine, cityLine: b.cityLine,
          _wa: b.whatsapp, waDisplay: b.whatsapp,
          waUrl: links.whatsapp(b.whatsapp, `Halo ${b.name}, saya ingin bertanya.`),
          igUrl: links.instagram(b.instagram), igHandle: links.igHandle(b.instagram),
          reviewUrl: b.reviewUrl, reviewLink: links.review(b),
          directionsUrl: links.directions(b), mapEmbedUrl: links.mapEmbed(b),
          ready: true
        });
        if (b.hoursOverride) { this.hoursSummary = b.hoursOverride; this.hoursRows = [{ label: 'Jam buka', text: b.hoursOverride }]; }
        document.body.classList.toggle('has-wa', !!this.waUrl);
        setInterval(() => { this.status = hours.status(); }, 60000);
        document.dispatchEvent(new CustomEvent('msc:biz-ready'));
      }
    });

    // Beranda: menu unggulan, promo (hanya tampil bila ada), cuplikan galeri
    Alpine.data('home', () => ({
      menu: [], menuState: 'loading',
      promos: [],
      gallery: [], gallerySample: false, galleryState: 'loading',
      async init() {
        const [m, p, g] = await Promise.all([load('menu'), load('promotions'), load('gallery')]);
        const featured = m.data.filter((x) => x.featured);
        this.menu = (featured.length ? featured : m.data).slice(0, 6);
        this.menuState = m.error ? 'error' : this.menu.length ? 'ready' : 'empty';
        this.promos = p.data.slice(0, 2);
        this.gallery = g.data.slice(0, 5); this.gallerySample = this.gallery.some((i) => i.sample);
        this.galleryState = g.error ? 'error' : this.gallery.length ? 'ready' : 'empty';
      },
      orderUrl(item) { return this.$store.biz.wa(`Halo MSC 5.2 Cafe, saya ingin bertanya tentang ${item.name}.`); }
    }));

    // QR Code Google Review / listing Maps (library qrcodejs dimuat di halaman yang membutuhkannya)
    Alpine.data('reviewQR', () => ({
      init() {
        const draw = () => {
          const url = this.$store.biz.reviewLink;
          if (!url || !window.QRCode || !this.$refs.qr) return;
          this.$refs.qr.innerHTML = '';
          new window.QRCode(this.$refs.qr, { text: url, width: 168, height: 168, colorDark: '#3A2A20', colorLight: '#FFFFFF', correctLevel: window.QRCode.CorrectLevel.M });
        };
        if (this.$store.biz.ready) draw(); else document.addEventListener('msc:biz-ready', draw, { once: true });
      }
    }));

    // Formulir kontak: validasi di browser, lalu pesan dikirim lewat WhatsApp (tanpa server)
    Alpine.data('contactForm', () => ({
      f: { name: '', phone: '', topic: 'Reservasi / acara', message: '' },
      errors: {}, sent: false, tried: false,
      validate() {
        const e = {};
        const name = this.f.name.trim(), phone = this.f.phone.replace(/[\s-]/g, ''), msg = this.f.message.trim();
        if (name.length < 2) e.name = 'Nama wajib diisi (minimal 2 huruf).';
        if (phone && !/^(\+62|62|0)8\d{7,12}$/.test(phone)) e.phone = 'Nomor HP tidak valid. Contoh: 0812 3456 7890.';
        if (msg.length < 10) e.message = 'Pesan minimal 10 karakter.';
        this.errors = e;
        return !Object.keys(e).length;
      },
      text() {
        return `Halo MSC 5.2 Cafe, saya ${this.f.name.trim()}${this.f.phone.trim() ? ` (${this.f.phone.trim()})` : ''}.\nTopik: ${this.f.topic}\n\n${this.f.message.trim()}`;
      },
      get waLink() { return this.$store.biz.wa(this.text()); },
      submit() {
        this.tried = true;
        if (!this.validate()) {
          this.$nextTick(() => { const bad = this.$root.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); });
          return;
        }
        if (!this.waLink) return;
        window.open(this.waLink, '_blank', 'noopener');
        this.sent = true;
      },
      reset() { this.f = { name: '', phone: '', topic: 'Reservasi / acara', message: '' }; this.errors = {}; this.sent = false; this.tried = false; }
    }));

    // Peta: iframe dimuat saat mendekati layar (hemat data), dengan fallback bila diblokir
    Alpine.data('mapEmbed', () => ({
      src: '',
      init() {
        const go = () => { this.src = this.$store.biz.mapEmbedUrl; };
        const start = () => {
          if (!('IntersectionObserver' in window)) return go();
          const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '300px' });
          io.observe(this.$el);
        };
        if (this.$store.biz.ready) start(); else document.addEventListener('msc:biz-ready', start, { once: true });
      }
    }));
  });

  /* ---------- Fallback gambar: file hilang → ilustrasi "Foto segera hadir" ---------- */
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img.tagName === 'IMG' && !img.dataset.fallback) {
      img.dataset.fallback = '1';
      img.src = 'assets/images/placeholder.svg';
    }
  }, true);

  /* ---------- Reveal saat scroll ---------- */
  const revealObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); revealObserver.unobserve(e.target); }
      }), { rootMargin: '0px 0px -8% 0px' })
    : null;
  const watchReveal = (root = document) => root.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => (revealObserver ? revealObserver.observe(el) : el.classList.add('is-visible')));
  watchReveal();
  /* ---------- Parallax ringan: elemen [data-parallax="0.06"] bergeser pelan saat scroll ---------- */
  const parallax = [...document.querySelectorAll('[data-parallax]')];
  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (parallax.length && !calm) {
    let frame = 0;
    const move = () => {
      frame = 0;
      const y = window.scrollY;
      if (y > window.innerHeight * 1.3) return;   // di luar layar: tidak perlu dihitung
      parallax.forEach((el) => { el.style.translate = `0 ${(y * parseFloat(el.dataset.parallax || 0)).toFixed(1)}px`; });
    };
    window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(move); }, { passive: true });
  }

  window.MSCUI = { esc, watchReveal };
})();
