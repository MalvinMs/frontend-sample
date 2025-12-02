/**
 * Utility functions untuk mengelola cookies
 */

/**
 * Mengambil nilai cookie berdasarkan nama
 * @param name - Nama cookie yang ingin diambil
 * @returns Nilai cookie atau null jika tidak ditemukan
 */
export function getCookie(name: string): string | null {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(";").shift() || null;
  }
  return null;
}

/**
 * Mengambil semua cookies sebagai object
 * @returns Object dengan key-value pairs dari semua cookies
 */
export function getAllCookies(): Record<string, string> {
  return document.cookie.split(";").reduce(
    (cookies, cookie) => {
      const [name, value] = cookie.split("=").map((c) => c.trim());
      if (name) {
        cookies[name] = value;
      }
      return cookies;
    },
    {} as Record<string, string>,
  );
}

/**
 * Set cookie dengan options
 * @param name - Nama cookie
 * @param value - Nilai cookie
 * @param days - Jumlah hari hingga expire (optional)
 * @param path - Path cookie (default: '/')
 */
export function setCookie(
  name: string,
  value: string,
  days?: number,
  path: string = "/",
): void {
  let expires = "";
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = `; expires=${date.toUTCString()}`;
  }
  document.cookie = `${name}=${value}${expires}; path=${path}`;
}

/**
 * Hapus cookie berdasarkan nama
 * @param name - Nama cookie yang akan dihapus
 * @param path - Path cookie (default: '/')
 */
export function deleteCookie(name: string, path: string = "/"): void {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}`;
}

/**
 * Cek apakah cookie dengan nama tertentu ada
 * @param name - Nama cookie
 * @returns true jika cookie ada, false jika tidak
 */
export function hasCookie(name: string): boolean {
  return getCookie(name) !== null;
}

/**
 * Mengambil Cloudflare Authorization token dari cookie
 * Mencoba beberapa variasi nama cookie yang mungkin digunakan Cloudflare
 * @returns Token CF Authorization atau null jika tidak ditemukan
 */
export function getCloudflareAuthToken(): string | null {
  // Cloudflare Zero Trust bisa menggunakan berbagai nama cookie
  const possibleNames = [
    "CF_Authorization",
    "cf-authorization",
    "CF-Authorization",
    "cf_authorization",
  ];

  for (const name of possibleNames) {
    const token = getCookie(name);
    if (token) {
      return token;
    }
  }

  return null;
}

/**
 * Decode JWT token (tanpa verifikasi signature)
 * Berguna untuk melihat payload dari token
 * @param token - JWT token
 * @returns Decoded payload atau null jika gagal
 */
export function decodeJWT(token: string): Record<string, unknown> | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Failed to decode JWT:", error);
    return null;
  }
}
