/* ==========================================================================
   MSC 5.2 CAFE — KONFIGURASI SITUS (edit file ini, bukan kode UI)

   Semua informasi bisnis yang tampil di header, footer, beranda, kontak,
   dan halaman links diambil dari sini. Kolom kosong ('') berarti belum
   diberikan pemilik: tombol terkait otomatis disembunyikan atau dinonaktifkan.

   Jika Google Sheets dipakai (SHEET_ID diisi), sheet BUSINESS_INFO akan
   menimpa nilai di bawah ini untuk kolom yang terisi.

   JANGAN menaruh API key, password, atau data rahasia di file ini —
   file ini dapat dibaca siapa pun yang membuka website.
   ========================================================================== */
window.MSC_CONFIG = {
  /* ---------- Identitas ---------- */
  business_name: 'MSC 5.2 Cafe',
  tagline: 'Wangi dari Timur · Kopi Papua Asli',
  established: 2026,
  short_description:
    'Coffee shop di Angkasa, Jayapura dengan kopi Papua asli dan kopi Nusantara, minuman susu, frappe, teh, jus, serta makanan lokal.',
  copyright: 'MSC 5.2 Cafe - EsterProject2026',

  /* ---------- Alamat & peta (terverifikasi dari pemilik) ---------- */
  address: {
    street: 'Jl. M. Yamin III No. 01',
    area: 'Angkasapura',
    district: 'Distrik Jayapura Utara',
    city: 'Kota Jayapura',
    region: 'Papua',
    country: 'ID'
  },
  google_maps_listing_name: 'MSC Angkasa auri',
  google_maps_url:
    'https://www.google.com/maps/place/msc+angkasa+auri/data=!4m2!3m1!1s0x686c57005865b875:0x81ee613b7ee8485a',
  google_maps_place_id: '0x686c57005865b875:0x81ee613b7ee8485a',
  // Koordinat BELUM terverifikasi. Isi hanya dengan angka dari listing Google Maps resmi,
  // contoh: { lat: -2.5xxxx, lng: 140.7xxxx }. Selama null, peta memakai nama + alamat.
  coordinates: null,

  /* ---------- Jam operasional (zona waktu WIT, UTC+9) ----------
     days: 0 = Minggu, 1 = Senin, … 6 = Sabtu.
     Hari Minggu belum dikonfirmasi → sengaja tidak dicantumkan. */
  timezone: 'Asia/Jayapura',
  opening_hours: [
    { days: [1, 2, 3, 4, 5, 6], label: 'Senin – Sabtu', open: '10:00', close: '23:00' }
  ],
  unconfirmed_days_note: 'Jam operasional hari Minggu akan diumumkan.',

  /* ---------- Kontak ----------
     whatsapp  : nomor format 08xx atau +62xx, contoh '081234567890'
     instagram : username tanpa @, contoh 'msc52cafe'
     google_review_url : link "Tulis ulasan" dari Google Business Profile
                         (kosong → tombol review membuka listing Google Maps) */
  whatsapp: '0823-4536-5015',
  instagram: 'msc_5.2_angkasa',
  google_review_url: '',

  /* ---------- Kategori menu (urutan tampil di halaman Menu) ----------
     Kategori tanpa produk tetap muncul dengan keterangan "sedang dilengkapi". */
  menu_categories: [
    { name: 'Kopi Nusantara', icon: 'fa-mountain-sun' },
    { name: 'Kopi', icon: 'fa-mug-hot' },
    { name: 'Signature', icon: 'fa-star' },
    { name: 'Milky', icon: 'fa-glass-water' },
    { name: 'Frappe', icon: 'fa-ice-cream' },
    { name: 'Teh & Yakult', icon: 'fa-lemon' },
    { name: 'Jus', icon: 'fa-blender' },
    { name: 'Makanan', icon: 'fa-bowl-food' },
    { name: 'Camilan', icon: 'fa-cookie-bite' }
  ],

  /* ---------- Papan menu (gambar menu cetak, tampil di halaman Menu) ---------- */
  menu_boards: [
    { image: 'assets/images/menu/boards/kopi.webp', title: 'Kopi & Signature' },
    { image: 'assets/images/menu/boards/milky.webp', title: 'Milky' },
    { image: 'assets/images/menu/boards/frappe.webp', title: 'Frappe' },
    { image: 'assets/images/menu/boards/teh-yakult.webp', title: 'Teh & Yakult' },
    { image: 'assets/images/menu/boards/jus.webp', title: 'Jus' }
  ],

  /* ---------- Website ---------- */
  // Ganti setelah GitHub Pages aktif, contoh 'https://username.github.io/msc-52-cafe/'
  site_url: 'https://esternumbre.github.io/msc-52-cafe/',

  /* ---------- Google Sheets (opsional) ----------
     ID spreadsheet: bagian URL di antara /d/ dan /edit.
     Spreadsheet harus dibagikan "Siapa saja yang memiliki link: Pelihat".
     Kosong → website memakai file JSON di folder /data. */
  sheet_id: '',
  sheet_names: { menu: 'MENU', promotions: 'PROMOTION', gallery: 'GALLERY', business: 'BUSINESS_INFO' }
};
