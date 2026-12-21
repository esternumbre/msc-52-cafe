/* Token Tailwind (Play CDN) MSC 5.2 Cafe — muat tepat setelah script cdn.tailwindcss.com */
if (window.tailwind) tailwind.config = {
  // Reset dasar ditulis di css/style.css. Preflight dimatikan karena Play CDN
  // menyuntikkan CSS-nya setelah style.css dan akan menimpa gaya tombol.
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        cafe: '#2B1B14',       // latar utama (dark coffee)
        surface: '#402C22',    // kartu & panel
        ivory: '#FAF9F6',
        beige: '#DFC8B0',      // judul & band terang
        caramel: '#B4825A',    // tombol & aksen
        coffee: '#7A4E2D',     // band cokelat
        ink: '#F5EDE4',        // teks utama (terang di atas latar gelap)
        muted: '#C8B9AA',      // teks sekunder
        line: '#56413A'        // border
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        num: ['Inter', '"DM Sans"', 'system-ui', 'sans-serif']
      },
      maxWidth: { site: '1240px' }
    }
  }
};
