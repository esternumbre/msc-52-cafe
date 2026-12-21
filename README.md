# MSC 5.2 Cafe — Website Resmi

Website multi-halaman untuk **MSC 5.2 Cafe**, coffee shop di Jl. M. Yamin III No. 01, Angkasapura, Distrik Jayapura Utara, Kota Jayapura, Papua.

Website statis tanpa backend dan tanpa langkah build: cukup unggah ke GitHub Pages. Konten (menu, galeri, promo) bisa diedit lewat file JSON atau Google Sheets tanpa menyentuh kode tampilan.

---

## ✅ Sudah diperbarui (21 Des 2026)

- Logo resmi MSC 5.2 (header, footer, beranda, tentang kami, links, favicon, gambar share).
- Menu lengkap dan harga dari papan menu: Kopi (16), Signature (8), Milky (7), Frappe (2), Teh & Yakult (10), Jus (7). Lima papan menu juga tampil sebagai gambar di halaman Menu.
- WhatsApp 0823-4536-5015 dan Instagram @msc_5.2_angkasa (tombol pesan, formulir kontak, tombol melayang).
- Seluruh teks dalam Bahasa Indonesia.
- Tema latar gelap cokelat.
- Copyright: © MSC 5.2 Cafe - EsterProject2026 (diatur di `config.js` → `copyright`).
- Keranjang pesanan + checkout WhatsApp (jumlah, subtotal, total otomatis, tersimpan di browser), tombol Tambah di menu, CTA Hubungi di Beranda, foto eksterior sementara di Galeri.

## ⚠️ Data yang masih perlu dilengkapi pemilik

| Data | Status | Tempat mengisi |
|---|---|---|
| Menu makanan & camilan (kemungkinan papan menu 1/6) | Baru Nasi Goreng Spesial & Mie Kuah, tanpa harga | `data/menu.json` |
| Harga Kopi Papua Wamena, Flores Bajawa, Toraja | Tidak tercantum di papan → "Tanyakan harga di kasir" | `data/menu.json` |
| Foto per produk | Foto diambil dari papan menu dan dipakai per kategori | `data/menu.json` → `image` |
| Link Google Review | Belum ada → tombol & QR ulasan membuka listing Google Maps | `config.js` → `google_review_url` |
| Koordinat (lat/lng) | **Belum terverifikasi** → peta memakai nama listing + alamat | `config.js` → `coordinates` |
| Jam buka hari Minggu | Belum dikonfirmasi → tidak ditampilkan | `config.js` → `opening_hours` |
| Foto interior, eksterior & suasana asli | Masih ilustrasi (ditandai `"sample": true`) | `data/gallery.json`, `about.html` |
| Alamat website | `https://esternumbre.github.io/msc-52-cafe/` (aktif setelah GitHub Pages dinyalakan) | Ubah bila memakai domain sendiri |

Ejaan beberapa nama menu dirapikan dari papan menu: Vanila → Vanilla Latte, Machiatto → Macchiato, Cappucinno → Cappuccino. Ubah di `data/menu.json` bila ingin persis seperti papan.

---

## Teknologi

- HTML5 + **Tailwind CSS** (Play CDN 3.4.16) + CSS kustom (`css/style.css`)
- **Alpine.js** 3.14 untuk interaksi (menu mobile, filter, modal, lightbox)
- JavaScript ES6 tanpa framework untuk data (`js/sheets.js`) dan keranjang (`js/cart.js`)
- localStorage untuk menyimpan keranjang di browser pengunjung
- **Font Awesome** 6.5 · **Google Fonts**: Playfair Display (judul), DM Sans (teks & navigasi), Inter (harga)
- qrcodejs (QR code ulasan Google di Beranda)
- Data: JSON lokal + Google Sheets opsional · Hosting: GitHub Pages

## Struktur folder

```
msc-52-cafe/
├── index.html          Beranda (hero split, menu andalan, galeri, ulasan, lokasi)
├── menu.html           Katalog menu: filter kategori, cari, detail (modal), papan menu, cetak
├── about.html          Tentang Kami: cerita, filosofi, kopi, nilai, komitmen, suasana
├── gallery.html        Galeri + lightbox (sebelumnya/berikutnya, keyboard, swipe)
├── contact.html        Kontak, peta, WhatsApp/Instagram, formulir dengan validasi
├── links.html          Link in bio Instagram
├── 404.html            Halaman tidak ditemukan
├── assets/
│   ├── images/branding/   Logo resmi (msc-logo.webp/png), og-image.png
│   ├── images/hero/       Dekorasi garis pegunungan, honai & dahan kopi
│   ├── images/menu/       Foto minuman (dari papan menu), boards/ = 5 papan menu
│   ├── images/gallery/    Ilustrasi sementara interior & aktivitas
│   ├── images/placeholder.svg   Tampil otomatis jika gambar gagal dimuat
│   └── icons/             favicon.png & apple-touch-icon.png
├── css/style.css          Design system (warna, tipografi, komponen, hero, navbar)
├── js/
│   ├── config.js          ★ INFO BISNIS — edit di sini (WA, IG, jam, kategori, papan menu)
│   ├── main.js            Navbar, footer, info bisnis, Beranda, formulir kontak, parallax
│   ├── menu.js            Logika halaman Menu (filter, cari, modal, papan menu)
│   ├── cart.js            Keranjang pesanan + checkout WhatsApp (localStorage)
│   ├── gallery.js         Logika halaman Galeri
│   ├── sheets.js          Pengambil data (Google Sheets → JSON → state kosong)
│   └── tailwind-config.js Token warna & font untuk Tailwind
├── data/
│   ├── menu.json · gallery.json · promotions.json
├── sitemap.xml · robots.txt · .nojekyll
└── README.md
```


## Menjalankan di komputer

Data dimuat dengan `fetch()`, jadi **jangan** membuka file dengan klik dua kali (`file://`). Jalankan server lokal dari folder proyek:

```bash
cd msc-52-cafe
python3 -m http.server 8000      # lalu buka http://localhost:8000
# atau: npx serve .
```

Atau pakai ekstensi **Live Server** di VS Code.

## Mengedit informasi bisnis

Semua alamat, jam buka, WhatsApp, Instagram, dan link Google tersimpan di **`js/config.js`**. Satu perubahan di sana berlaku untuk semua halaman.

```js
whatsapp: '081234567890',            // format 08xx atau +62xx
instagram: 'msc52cafe',              // tanpa @
google_review_url: 'https://g.page/r/XXXX/review',
coordinates: { lat: -2.xxxx, lng: 140.xxxx },   // hanya dari listing resmi
opening_hours: [
  { days: [1,2,3,4,5,6], label: 'Senin – Sabtu', open: '10:00', close: '23:00' },
  // { days: [0], label: 'Minggu', open: '..:..', close: '..:..' }   ← setelah dikonfirmasi
],
```

Status "Buka sekarang / Tutup" dihitung otomatis dalam zona waktu WIT.

**Cara mendapatkan link Google Review:** Google Business Profile → *Minta ulasan* → salin link. **Koordinat:** buka listing "MSC Angkasa auri" di Google Maps, klik kanan pada pin, lalu salin angka pertama (lat) dan kedua (lng).

## Mengedit menu

Edit `data/menu.json`:

```json
{
  "id": "kopi-papua-wamena",
  "name": "Papua Wamena",
  "category": "Coffee",
  "description": "Kopi dari Lembah Baliem, Wamena.",
  "price": 25000,
  "image": "assets/images/menu/papua-wamena.webp",
  "available": true,
  "featured": true,
  "label": "Best Seller",
  "options": ["Hot", "Iced"]
}
```

- `price`: angka tanpa titik. `null` → "Harga segera tersedia". **Isi hanya harga asli.**
- `category`: salah satu dari `Kopi Nusantara`, `Kopi`, `Signature`, `Milky`, `Frappe`, `Teh & Yakult`, `Jus`, `Makanan`, `Camilan`. Urutan dan ikon kategori diatur di `config.js` → `menu_categories`. Kategori baru di data otomatis muncul.
- `available: false` menyembunyikan produk (misalnya stok habis).
- `featured: true` menampilkan produk di "Signature Menu" Beranda (maks. 6).
- `label`: "Best Seller" / "Recommended", hanya jika benar.
- `options`: misalnya `["Hot", "Iced"]`, tampil sebagai chip.
- Tautan langsung ke produk: `menu.html#kopi-papua-wamena`. Ke kategori: `menu.html#coffee`.

## Mengganti gambar

Logo dan foto minuman sudah asli (WebP dari papan menu). Gambar interior, suasana, dan makanan masih **ilustrasi sementara** (SVG). Untuk memakai foto asli:

1. Siapkan foto WebP atau JPG. Ukuran disarankan: menu 1200×900 (4:3), galeri lebar ±1600 px. Kompres dengan squoosh.app (target < 250 KB).
2. Simpan di folder yang sesuai, misalnya `assets/images/menu/papua-wamena.webp`.
3. Ubah path di `data/menu.json` / `data/gallery.json`, atau langsung di HTML untuk foto About.
4. Hapus tanda ilustrasi: di `data/gallery.json` hapus `"sample": true` pada item yang sudah berfoto asli. Di `about.html` hapus elemen `sample-note`.
5. Papan menu: ganti file di `assets/images/menu/boards/` dan daftarnya di `config.js` → `menu_boards`.

Gambar yang hilang atau salah path otomatis diganti `placeholder.svg`, jadi tidak ada ikon gambar rusak.

## Google Sheets (opsional)

1. Buat spreadsheet dengan 4 sheet (nama persis):

| Sheet | Kolom (baris pertama) |
|---|---|
| `MENU` | id, product_name, category, description, price, image_url, status, is_featured, label, options |
| `PROMOTION` | id, title, description, image_url, start_date, end_date, status |
| `GALLERY` | id, image_url, category, caption, status |
| `BUSINESS_INFO` | business_name, address, whatsapp, instagram, opening_hours, google_maps_url, google_review_url |

   - `status`: `active` atau `inactive` (inactive disembunyikan).
   - `is_featured`: `TRUE` / `FALSE`. Tanggal: `YYYY-MM-DD` atau `DD/MM/YYYY`.
   - `image_url`: path di repo (`assets/images/...`), URL https, atau link Google Drive yang dibagikan publik.
2. **Bagikan → Siapa saja yang memiliki link → Pelihat.**
3. Salin ID dari URL (`https://docs.google.com/spreadsheets/d/`**`ID_INI`**`/edit`) ke `config.js` → `sheet_id`.

Perubahan di sheet tampil dalam ±10 menit (cache browser). Jika sheet tidak bisa diakses, website otomatis memakai file JSON lokal. Tidak ada API key yang dipakai atau disimpan.

Promo di Beranda hanya muncul bila ada baris aktif yang sedang berlaku. Jika tidak ada promo, section promo tidak ditampilkan.

## Keranjang & pemesanan WhatsApp

- Tombol **Tambah** ada di setiap kartu menu (halaman Menu dan Menu Andalan di Beranda) dan di detail produk (dengan pilihan jumlah).
- Ikon tas di navbar membuka keranjang dari halaman mana pun, dengan angka jumlah item.
- Di keranjang: ubah jumlah (+/−, maks. 20 per item), hapus item, kosongkan keranjang, subtotal per item, dan total otomatis.
- Pemesan mengisi nama (wajib), jenis pesanan (Makan di tempat / Bawa pulang), dan catatan. **Pesan via WhatsApp** membuka chat ke nomor di `js/config.js` → `whatsapp` dengan pesan berisi daftar produk, jumlah, subtotal, dan total.
- Menu tanpa harga (Kopi Nusantara, makanan) tetap bisa dipesan, ditandai "harga dikonfirmasi kasir", dan tidak dihitung dalam total.
- Jika `whatsapp` dikosongkan, checkout menampilkan pesan "Fitur pemesanan via WhatsApp masih dalam tahap konfigurasi".
- Keranjang disimpan di localStorage browser pengunjung (kunci `msc52:cart:v1`), tidak dikirim ke server. Saat halaman Menu dibuka, nama dan harga di keranjang otomatis disamakan dengan `data/menu.json`, dan item yang sudah dihapus dari menu ikut keluar dari keranjang.

## Deploy ke GitHub Pages

Repository: **https://github.com/esternumbre/msc-52-cafe** · Website: **https://esternumbre.github.io/msc-52-cafe/**

Berikut langkah lengkap bila ingin mengulang dari awal di komputer sendiri (butuh akun GitHub dan [Git](https://git-scm.com/downloads)).

**1. Buat repository.** Di github.com → **New repository** → nama `msc-52-cafe` → *Public* → jangan centang "Add a README" → **Create repository**.

**2. Hubungkan folder proyek dan unggah.** Buka terminal di folder `msc-52-cafe`:

```bash
git init
git add .
git commit -m "Website MSC 5.2 Cafe"
git branch -M main
git remote add origin https://github.com/esternumbre/msc-52-cafe.git
git push -u origin main
```

(Saat diminta login, gunakan akun GitHub atau *personal access token*.) Tanpa terminal, Anda juga bisa memakai **GitHub Desktop**, atau di halaman repository pilih **Add file → Upload files** lalu seret seluruh isi folder.

**3. Aktifkan GitHub Pages.** Repository → **Settings → Pages** → *Build and deployment* → Source: **Deploy from a branch** → Branch: **main**, folder **/(root)** → **Save**.

**4. Buka website.** Setelah 1–3 menit, alamatnya muncul di halaman Settings → Pages: `https://esternumbre.github.io/msc-52-cafe/`.

**5. Alamat SEO.** Canonical, Open Graph, `sitemap.xml`, `robots.txt`, dan `js/config.js` → `site_url` sudah memakai `https://esternumbre.github.io/msc-52-cafe/`. Ubah hanya bila nama repository atau domain berganti (Find & Replace di VS Code), lalu commit dan push:

```bash
git add .
git commit -m "Perbarui alamat website"
git push
```

**6. Daftarkan di Google.** Kirim `sitemap.xml` di Google Search Console, dan tambahkan alamat website di Google Business Profile.

Setiap perubahan berikutnya (menu, harga, foto) cukup di-*commit* dan di-*push*; GitHub Pages memperbarui website otomatis. Semua path aset relatif, tanpa backend dan tanpa API key, jadi website berjalan di subfolder `/msc-52-cafe/` maupun di domain sendiri.

Untuk domain sendiri (misalnya `msc52cafe.com`), tambahkan file `CNAME` berisi nama domain, atur DNS sesuai panduan GitHub Pages, lalu ganti alamat seperti langkah 5.

## SEO

- Judul & deskripsi unik per halaman, canonical, Open Graph, Twitter Card (`assets/images/branding/og-image.png`).
- JSON-LD `CafeOrCoffeeShop` (alamat, jam buka, link peta, menu) di Beranda & Kontak. Breadcrumb di halaman lain.
- Setelah data terverifikasi, tambahkan ke JSON-LD di `index.html` dan `contact.html`: `"telephone"`, `"geo"`, `"sameAs": ["https://instagram.com/..."]`.
- Kata kunci lokal: MSC 5.2 Cafe, cafe di Angkasa Jayapura, coffee shop Jayapura, cafe Jayapura Papua, tempat nongkrong Jayapura.

## Design system (tema gelap)

| Token | Warna | Pemakaian |
|---|---|---|
| Dark Coffee | `#2B1F18` | Latar utama |
| Coffee 2 / Surface | `#35271F` / `#3F2F25` | Section selang-seling, kartu |
| Deep | `#1E150F` | Announcement bar, footer, kolom isian |
| Warm Beige | `#DFC8B0` | Judul, band terang (ulasan, ajakan) |
| Caramel Brown | `#B4825A` | Tombol utama, aksen, ikon |
| Deep Coffee Brown | `#7A4E2D` | Band cokelat, tombol di band beige |
| Teks / Muted | `#F5EDE4` / `#CDB9A6` | Teks utama / sekunder |
| Border | `#56433A` | Garis & border kartu |

Kontras: teks utama di latar = 14:1, teks muted = 8,6:1, teks gelap di tombol caramel = 5,4:1. Di band beige teks memakai `#2B1F18`.

Komponen: `.btn` (`-primary`, `-outline`, `-light`, `-wa`), `.card`, `.chip`, `.badge`, `.pill`, `.field`, `.empty`, `.skeleton`, `.sample-note`. Lihat `css/style.css`.

## Produksi (opsional, untuk performa lebih baik)

Tailwind Play CDN praktis untuk pengembangan, tetapi menyusun CSS di browser. Untuk situs produksi, CSS bisa dikompilasi sekali:

```bash
npx tailwindcss@3 -c tailwind.config.cjs -i input.css -o css/tailwind.css --minify
```

(Salin isi `js/tailwind-config.js` ke `tailwind.config.cjs` dengan `content: ['./*.html','./js/*.js']`.) Lalu ganti `<script src="https://cdn.tailwindcss.com…">` dan `tailwind-config.js` di setiap halaman dengan `<link rel="stylesheet" href="css/tailwind.css">`.
