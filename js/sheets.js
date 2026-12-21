/* ==========================================================================
   MSC 5.2 CAFE — Data layer (Google Sheets → JSON lokal → state kosong)

   Urutan sumber data:
   1. Google Sheets (jika MSC_CONFIG.sheet_id diisi) lewat endpoint publik
      "gviz" format CSV. Tidak butuh API key.
   2. File JSON di folder /data (fallback & sumber utama bila sheet_id kosong).
   3. Bila keduanya gagal → halaman menampilkan state error dengan tombol "Coba lagi".

   Aturan tampil:
   - Baris dengan status "inactive" atau available = false disembunyikan.
   - Baris tanpa nama/kategori (menu) atau tanpa gambar (galeri) disembunyikan.
   - Harga kosong / 0 / null TIDAK ditampilkan sebagai harga — UI menulis
     "Harga segera tersedia".
   ========================================================================== */
(function () {
  'use strict';
  const C = window.MSC_CONFIG || {};

  const SETTINGS = {
    FALLBACK: {
      menu: 'data/menu.json',
      promotions: 'data/promotions.json',
      gallery: 'data/gallery.json'
    },
    TIMEOUT_MS: 8000,   // koneksi lambat → pindah ke data lokal
    CACHE_MINUTES: 10   // cache sessionStorage agar pindah halaman tetap cepat
  };

  /* ---------- Utilitas ---------- */
  const str = (v) => (v === null || v === undefined ? '' : String(v).trim());
  // Nilai dianggap belum diisi bila kosong atau diawali TODO / [ / "isi "
  const filled = (v) => { const s = str(v); return s !== '' && !/^(todo|\[|isi\s)/i.test(s); };
  const truthy = (v) => v === true || /^(true|1|ya|yes|y|x)$/i.test(str(v));
  const falsy = (v) => v === false || /^(false|0|tidak|no|n)$/i.test(str(v));

  // Hanya URL http(s) atau path relatif — menolak javascript:, data:, dll. dari spreadsheet
  const safeUrl = (u) => {
    const s = str(u);
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith('//')) return '';
    return s.replace(/^\/+/, '');
  };
  // Link Google Drive ".../file/d/ID/view" → URL gambar langsung
  const imageUrl = (u) => {
    const s = safeUrl(u);
    const m = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
    return m ? `https://lh3.googleusercontent.com/d/${m[1]}=w1200` : s;
  };
  const toNumber = (v) => {
    if (typeof v === 'number') return v > 0 ? v : null;
    const s = str(v).replace(/[^\d]/g, '');
    return s && Number(s) > 0 ? Number(s) : null;
  };
  const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
  const formatPrice = (n) => (typeof n === 'number' && n > 0 ? rupiah.format(n) : '');
  const list = (v) => (Array.isArray(v) ? v : str(v).split(/[,/|]/)).map(str).filter(Boolean);

  // Tanggal lokal YYYY-MM-DD (bukan toISOString agar tidak bergeser ke UTC)
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const normDate = (v) => {
    const s = str(v);
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    return '';
  };

  /* ---------- CSV parser (tanda kutip, koma & baris baru di dalam sel) ---------- */
  function parseCSV(text) {
    const rows = []; let row = []; let cell = ''; let q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    const [head, ...body] = rows.filter((r) => r.some((c) => str(c) !== ''));
    if (!head) return [];
    const keys = head.map((h) => str(h).toLowerCase().replace(/\s+/g, '_'));
    return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, str(r[i])])));
  }

  /* ---------- Cache ---------- */
  const cacheKey = (k) => `msc52:v2:${k}:${C.sheet_id || 'local'}`;
  const readCache = (k) => {
    try {
      const raw = sessionStorage.getItem(cacheKey(k));
      if (!raw) return null;
      const c = JSON.parse(raw);
      return Date.now() - c.t < SETTINGS.CACHE_MINUTES * 60000 ? c.v : null;
    } catch { return null; }
  };
  const writeCache = (k, v) => { try { sessionStorage.setItem(cacheKey(k), JSON.stringify({ t: Date.now(), v })); } catch { /* storage diblokir */ } };
  const clearCache = (k) => { try { sessionStorage.removeItem(cacheKey(k)); } catch { /* abaikan */ } };

  /* ---------- Fetch ---------- */
  async function fetchWithTimeout(url, ms) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, { signal: ctrl.signal, cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } finally { clearTimeout(timer); }
  }
  async function fromSheet(key) {
    const name = (C.sheet_names || {})[key];
    const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(C.sheet_id)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(name)}`;
    const text = await (await fetchWithTimeout(url, SETTINGS.TIMEOUT_MS)).text();
    if (/^\s*</.test(text)) throw new Error('Spreadsheet belum dibagikan secara publik');
    const rows = parseCSV(text);
    if (!rows.length) throw new Error('Sheet kosong');
    return { items: rows, sample: false, source: 'sheets' };
  }
  async function fromFallback(key) {
    const json = await (await fetchWithTimeout(SETTINGS.FALLBACK[key], SETTINGS.TIMEOUT_MS)).json();
    return { items: Array.isArray(json.items) ? json.items : [], sample: !!json._sample, source: 'local' };
  }
  async function loadRaw(key, { fresh = false } = {}) {
    if (fresh) clearCache(key);
    const cached = readCache(key);
    if (cached) return cached;
    let out;
    if (C.sheet_id) {
      try { out = await fromSheet(key); }
      catch (err) { console.warn(`[MSC] Google Sheets "${key}" gagal dimuat, memakai data lokal.`, err.message); }
    }
    if (!out) {
      try { out = await fromFallback(key); }
      catch (err) { console.error(`[MSC] Data lokal ${SETTINGS.FALLBACK[key]} gagal dimuat.`, err); out = { items: [], sample: false, source: 'none', error: true }; }
    }
    if (!out.error) writeCache(key, out);
    return out;
  }

  /* ---------- Normalisasi ----------
     Menu menerima dua gaya kolom: gaya sheet (product_name, status, image_url, is_featured)
     dan gaya JSON ringkas (name, available, image, featured). */
  const visible = (r) => {
    if ('status' in r && str(r.status) && str(r.status).toLowerCase() !== 'active') return false;
    if ('available' in r && falsy(r.available)) return false;
    return true;
  };
  const slug = (s) => str(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const clean = {
    menu: (rows) => rows.filter(visible)
      .filter((r) => filled(r.product_name ?? r.name) && filled(r.category))
      .map((r) => {
        const name = str(r.product_name ?? r.name);
        const price = toNumber(r.price);
        return {
          id: str(r.id) || slug(name),
          name,
          category: str(r.category),
          description: str(r.description),
          price,
          priceText: formatPrice(price),
          image: imageUrl(r.image_url ?? r.image),
          featured: truthy(r.is_featured ?? r.featured),
          label: str(r.label),                 // "Best Seller" / "Recommended" — isi hanya bila benar
          options: list(r.options)             // contoh: "Hot, Iced"
        };
      }),

    promotions: (rows) => {
      const t = today();
      return rows.filter(visible).filter((r) => filled(r.title)).filter((r) => {
        const s = normDate(r.start_date), e = normDate(r.end_date);
        return (!s || s <= t) && (!e || e >= t);
      }).map((r) => ({ id: str(r.id), title: str(r.title), description: str(r.description), image: imageUrl(r.image_url), end: normDate(r.end_date) }));
    },

    gallery: (rows) => rows.filter(visible).filter((r) => filled(r.image_url ?? r.image))
      .map((r) => ({ id: str(r.id), image: imageUrl(r.image_url ?? r.image), category: str(r.category), caption: str(r.caption), alt: str(r.alt) || str(r.caption), sample: truthy(r.sample) }))
  };

  async function load(key, opts) {
    const raw = await loadRaw(key, opts);
    return { data: clean[key](raw.items || []), sample: raw.sample, source: raw.source, error: !!raw.error };
  }

  /* ---------- Informasi bisnis: config.js, ditimpa sheet BUSINESS_INFO bila ada ---------- */
  async function loadBusiness() {
    const a = C.address || {};
    const biz = {
      name: C.business_name || 'MSC 5.2 Cafe',
      description: C.short_description || '',
      street: a.street || '',
      addressLine: [a.street, a.area].filter(Boolean).join(', '),
      cityLine: [a.district, a.city, a.region].filter(Boolean).join(', '),
      address: [a.street, a.area, a.district, a.city, a.region].filter(Boolean).join(', '),
      whatsapp: str(C.whatsapp), instagram: str(C.instagram),
      mapsUrl: safeUrl(C.google_maps_url), reviewUrl: safeUrl(C.google_review_url),
      listingName: str(C.google_maps_listing_name),
      coordinates: C.coordinates && isFinite(C.coordinates.lat) && isFinite(C.coordinates.lng) ? C.coordinates : null,
      hoursText: '', hoursOverride: ''
    };
    if (C.sheet_id) {
      try {
        const r = (await loadRaw('business')).items?.[0] || {};
        const pick = (k) => (filled(r[k]) ? str(r[k]) : '');
        if (pick('business_name')) biz.name = pick('business_name');
        if (pick('address')) { biz.address = pick('address'); biz.addressLine = biz.address; biz.cityLine = ''; }
        if (pick('whatsapp')) biz.whatsapp = pick('whatsapp');
        if (pick('instagram')) biz.instagram = pick('instagram');
        if (pick('opening_hours')) biz.hoursOverride = pick('opening_hours');
        if (safeUrl(pick('google_maps_url'))) biz.mapsUrl = safeUrl(pick('google_maps_url'));
        if (safeUrl(pick('google_review_url'))) biz.reviewUrl = safeUrl(pick('google_review_url'));
      } catch { /* tetap pakai config.js */ }
    }
    return biz;
  }

  /* ---------- Jam operasional (dihitung di zona WIT) ---------- */
  const hours = {
    rows: () => (C.opening_hours || []).map((h) => ({ ...h, text: `${h.open.replace(':', '.')} – ${h.close.replace(':', '.')} WIT` })),
    summary() { return hours.rows().map((h) => `${h.label} · ${h.text}`).join(' | '); },
    // { state: 'open' | 'closed' | 'unknown', text }
    status() {
      let parts;
      try {
        parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: C.timezone || 'Asia/Jayapura', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
          .formatToParts(new Date()).map((p) => [p.type, p.value]));
      } catch { return { state: 'unknown', text: '' }; }
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
      const now = Number(parts.hour) * 60 + Number(parts.minute);
      const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
      const row = (C.opening_hours || []).find((h) => h.days.includes(day));
      if (!row) return { state: 'unknown', text: C.unconfirmed_days_note || '' };
      const o = toMin(row.open), c = toMin(row.close);
      return now >= o && now < c
        ? { state: 'open', text: `Buka sekarang · tutup ${row.close.replace(':', '.')} WIT` }
        : { state: 'closed', text: now < o ? `Tutup · buka ${row.open.replace(':', '.')} WIT` : 'Tutup · buka lagi besok' };
    }
  };

  /* ---------- Link helper ---------- */
  const links = {
    waNumber: (n) => { let d = str(n).replace(/\D/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); return d.length >= 9 ? d : ''; },
    whatsapp(n, text = '') { const d = links.waNumber(n); return d ? `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}` : ''; },
    instagram(h) {
      const s = str(h); if (!s) return '';
      if (/^https?:\/\//i.test(s)) return safeUrl(s);
      return `https://www.instagram.com/${s.replace(/^@/, '')}/`;
    },
    igHandle(h) { const s = str(h).replace(/\/+$/, ''); return s ? '@' + s.split('/').pop().replace(/^@/, '') : ''; },
    mapsQuery: (b) => [b.listingName || b.name, b.address].filter(Boolean).join(', '),
    // Listing resmi lebih akurat daripada pencarian alamat
    directions: (b) => b.mapsUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(links.mapsQuery(b))}`,
    mapEmbed: (b) => b.coordinates
      ? `https://maps.google.com/maps?q=${b.coordinates.lat},${b.coordinates.lng}&z=17&output=embed`
      : `https://maps.google.com/maps?q=${encodeURIComponent(links.mapsQuery(b))}&z=16&output=embed`,
    // Tanpa link review khusus → listing Google Maps (pengunjung bisa menulis ulasan dari sana)
    review: (b) => b.reviewUrl || b.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(links.mapsQuery(b))}`
  };

  window.MSCData = { load, loadBusiness, hours, links, formatPrice, filled, safeUrl, parseCSV, slug };
})();
