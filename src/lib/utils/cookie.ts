// Baca satu cookie by name dari document.cookie.
// Dipakai khusus untuk membaca cookie `XSRF-TOKEN` (sengaja di-set
// httpOnly: false oleh backend, supaya bisa dibaca JS di sini) --
// LIHAT: src/lib/api/axios.ts untuk konteks pola double-submit cookie.
export const getCookie = (name: string): string | null => {
  const escapedName = name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1");
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${escapedName}=([^;]*)`),
  );
  return match ? decodeURIComponent(match[1]) : null;
};
