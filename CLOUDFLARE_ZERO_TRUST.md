# Cloudflare Zero Trust Integration

Dokumentasi integrasi Cloudflare Zero Trust JWT authentication untuk frontend React.

## 🔐 Cara Kerja

1. **User mengakses aplikasi** → Cloudflare Zero Trust mengecek autentikasi
2. **Jika belum login** → Redirect ke halaman login Cloudflare
3. **Setelah login berhasil** → Cloudflare set cookie `CF_Authorization` dengan JWT token
4. **Frontend membaca cookie** → Menyertakan token dalam setiap request ke backend
5. **Backend Laravel memvalidasi** → JWT token dari Cloudflare

## 📋 Setup Frontend

### 1. Cookie Handling

File `src/utils/cookies.ts` berisi utility functions:

```typescript
// Mengambil Cloudflare auth token
const token = getCloudflareAuthToken();

// Decode JWT token (tanpa verifikasi)
const payload = decodeJWT(token);

// Cookie utilities lainnya
getCookie(name);
setCookie(name, value, days);
deleteCookie(name);
```

### 2. Axios Interceptor

File `src/services/formService.ts` sudah dikonfigurasi untuk:

- **`withCredentials: true`** → Mengirim cookies cross-origin
- **Request Interceptor** → Menambahkan CF token ke header
- **Response Interceptor** → Handle 401/403 errors

```typescript
api.interceptors.request.use((config) => {
  const cfAuthToken = getCloudflareAuthToken();
  if (cfAuthToken) {
    // Kirim token sebagai header
    config.headers["CF-Access-JWT-Assertion"] = cfAuthToken;
  }
  return config;
});
```

### 3. Cookie Names

Cloudflare Zero Trust bisa menggunakan berbagai nama cookie:

- `CF_Authorization` (paling umum)
- `cf-authorization`
- `CF-Authorization`
- `cf_authorization`

Utility function `getCloudflareAuthToken()` akan mencoba semua variasi ini.

## 🛠️ Setup Backend Laravel

Backend Laravel harus memvalidasi JWT token dari Cloudflare.

### 1. Install JWT Library

```bash
composer require firebase/php-jwt
```

### 2. Middleware untuk Validasi Cloudflare JWT

Buat middleware: `app/Http/Middleware/CloudflareAccessAuth.php`

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;

class CloudflareAccessAuth
{
    public function handle(Request $request, Closure $next)
    {
        // Ambil JWT token dari header atau cookie
        $token = $request->header('CF-Access-JWT-Assertion')
                 ?? $request->cookie('CF_Authorization');

        if (!$token) {
            return response()->json([
                'status' => 'error',
                'message' => 'Cloudflare authentication required'
            ], 401);
        }

        try {
            // Ambil JWK dari Cloudflare
            $teamDomain = env('CLOUDFLARE_TEAM_DOMAIN'); // e.g., yourteam.cloudflareaccess.com
            $jwksUrl = "https://{$teamDomain}/cdn-cgi/access/certs";

            // Download dan cache JWKs
            $jwks = $this->getJWKs($jwksUrl);

            // Decode dan validasi JWT
            $decoded = JWT::decode($token, $jwks);

            // Simpan user info ke request
            $request->attributes->add(['cf_user' => $decoded]);

            return $next($request);

        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid Cloudflare token: ' . $e->getMessage()
            ], 401);
        }
    }

    private function getJWKs($url)
    {
        // Cache JWKs untuk performance (1 hour)
        return cache()->remember('cloudflare_jwks', 3600, function () use ($url) {
            $response = file_get_contents($url);
            $jwks = json_decode($response, true);

            $keys = [];
            foreach ($jwks['keys'] as $key) {
                $keys[$key['kid']] = new Key(
                    $this->convertJWKToPEM($key),
                    'RS256'
                );
            }
            return $keys;
        });
    }

    private function convertJWKToPEM($jwk)
    {
        // Convert JWK to PEM format
        // Implementation depends on the key type
        // Atau gunakan library seperti CoderCat/JWKToPEM
    }
}
```

### 3. Register Middleware

Di `app/Http/Kernel.php` atau `bootstrap/app.php`:

```php
protected $routeMiddleware = [
    // ...
    'cloudflare.auth' => \App\Http\Middleware\CloudflareAccessAuth::class,
];
```

### 4. Apply Middleware ke Routes

Di `routes/api.php`:

```php
Route::middleware('cloudflare.auth')->group(function () {
    Route::apiResource('forms', FormController::class);
});
```

### 5. Environment Variables

Di `.env` backend:

```env
CLOUDFLARE_TEAM_DOMAIN=yourteam.cloudflareaccess.com
```

## ⚙️ Environment Variables Frontend

Di `.env`:

```env
# Backend API URL
VITE_API_BASE_URL=https://api.yourdomain.com

# Optional: Cloudflare Team Domain (jika perlu untuk debugging)
VITE_CF_TEAM_DOMAIN=yourteam.cloudflareaccess.com
```

## 🔍 Debugging

### 1. Check Cookie di Browser

Buka DevTools → Application → Cookies → Cari `CF_Authorization`

```javascript
// Di Console browser
document.cookie.split(";").forEach((c) => console.log(c.trim()));
```

### 2. Decode JWT Token

```javascript
// Di Console browser
const token = document.cookie.match(/CF_Authorization=([^;]+)/)?.[1];
if (token) {
  const payload = JSON.parse(atob(token.split(".")[1]));
  console.log("CF Token Payload:", payload);
}
```

### 3. Check Network Requests

DevTools → Network → Pilih request → Headers

Cari:

- **Request Headers** → `CF-Access-JWT-Assertion` atau `Cookie`
- **Response Headers** → Status code (401 = auth failed)

### 4. Common Issues

#### Cookie tidak terkirim

- **Penyebab**: `withCredentials` tidak diset atau CORS tidak dikonfigurasi
- **Solusi**:
  - Set `withCredentials: true` di axios
  - Backend Laravel harus allow credentials di CORS config

#### Token invalid

- **Penyebab**: JWT expired atau signature verification gagal
- **Solusi**:
  - Cek expiry time token (`exp` claim)
  - Pastikan backend download JWK terbaru dari Cloudflare
  - Reload halaman untuk trigger re-authentication

#### 401 Unauthorized

- **Penyebab**: Token tidak ada atau backend tidak menerima token
- **Solusi**:
  - Cek cookie ada atau tidak
  - Cek header request dikirim dengan benar
  - Pastikan middleware terpasang di route

## 🌐 CORS Configuration

Backend Laravel harus mengizinkan credentials dan origin dari frontend.

### config/cors.php

```php
return [
    'paths' => ['api/*'],

    'allowed_origins' => [
        'https://yourdomain.com',
        'http://localhost:5173', // Development
    ],

    'allowed_methods' => ['*'],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true, // PENTING!
];
```

## 🚀 Deployment Checklist

### Frontend (AWS EC2)

- [ ] Set environment variable `VITE_API_BASE_URL`
- [ ] Build: `npm run build`
- [ ] Deploy dist folder ke EC2
- [ ] Setup Nginx/Apache dengan SSL
- [ ] Daftarkan domain di Cloudflare Zero Trust
- [ ] Configure Access Policy di Cloudflare

### Backend (Laravel)

- [ ] Install firebase/php-jwt
- [ ] Setup Middleware CloudflareAccessAuth
- [ ] Set `CLOUDFLARE_TEAM_DOMAIN` di .env
- [ ] Apply middleware ke API routes
- [ ] Configure CORS dengan `supports_credentials: true`
- [ ] Test JWT validation

### Cloudflare Zero Trust

1. **Application Settings**:
   - Add Application → Self-hosted
   - Application domain: `yourdomain.com`
   - Session Duration: pilih sesuai kebutuhan

2. **Access Policies**:
   - Allow: berdasarkan email, group, atau identity provider
   - Configure authentication methods

3. **CORS Settings**:
   - Enable CORS if needed
   - Allow credentials

## 📚 Resources

- [Cloudflare Zero Trust Docs](https://developers.cloudflare.com/cloudflare-one/)
- [JWT Authentication](https://jwt.io/)
- [Axios Interceptors](https://axios-http.com/docs/interceptors)

## 🔐 Security Best Practices

1. **Always validate JWT** on the backend
2. **Use HTTPS** in production
3. **Set secure cookie flags** (httpOnly, secure, sameSite)
4. **Rotate JWKs** regularly (Cloudflare handles this)
5. **Handle token expiration** gracefully
6. **Log authentication attempts** for security monitoring
