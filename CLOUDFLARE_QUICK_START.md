# Cloudflare Zero Trust - Quick Setup Guide

## 🚀 Quick Start

### Frontend (React + Vite)

Sudah dikonfigurasi! Cookie Cloudflare akan otomatis diambil dan dikirim ke backend.

**Yang sudah dilakukan:**

- ✅ Axios interceptor untuk ambil cookie `CF_Authorization`
- ✅ Header `CF-Access-JWT-Assertion` ditambahkan otomatis
- ✅ `withCredentials: true` untuk CORS cookies
- ✅ Error handling untuk 401/403

### Backend (Laravel)

**1. Install JWT Library**

```bash
composer require firebase/php-jwt
```

**2. Copy Middleware**
Copy file `CloudflareAccessAuth.example.php` ke:

```
app/Http/Middleware/CloudflareAccessAuth.php
```

**3. Register Middleware**

Di `bootstrap/app.php` (Laravel 11+):

```php
->withMiddleware(function (Middleware $middleware) {
    $middleware->alias([
        'cloudflare.auth' => \App\Http\Middleware\CloudflareAccessAuth::class,
    ]);
})
```

Atau di `app/Http/Kernel.php` (Laravel 10):

```php
protected $middlewareAliases = [
    'cloudflare.auth' => \App\Http\Middleware\CloudflareAccessAuth::class,
];
```

**4. Apply ke Routes**

Di `routes/api.php`:

```php
Route::middleware('cloudflare.auth')->group(function () {
    Route::apiResource('forms', FormController::class);
});
```

**5. Environment Variables**

Di `.env`:

```env
CLOUDFLARE_TEAM_DOMAIN=yourteam.cloudflareaccess.com
```

**6. CORS Configuration**

Copy `laravel-cors-config.example.php` ke `config/cors.php` atau update:

```php
'supports_credentials' => true,
'allowed_origins' => ['https://yourdomain.com'],
```

## 📝 Environment Variables

### Frontend `.env`

```env
VITE_API_BASE_URL=https://api.yourdomain.com
```

### Backend `.env`

```env
CLOUDFLARE_TEAM_DOMAIN=yourteam.cloudflareaccess.com
```

## 🧪 Testing

### 1. Check Cookie (Browser Console)

```javascript
document.cookie.split(";").find((c) => c.includes("CF_Authorization"));
```

### 2. Check Request Headers (DevTools Network)

Look for: `CF-Access-JWT-Assertion` header

### 3. Test API Call

```bash
curl -H "CF-Access-JWT-Assertion: YOUR_TOKEN" \
     https://api.yourdomain.com/api/forms
```

## 🐛 Troubleshooting

| Problem          | Solution                                    |
| ---------------- | ------------------------------------------- |
| Cookie not sent  | Check `withCredentials: true` in axios      |
| 401 Unauthorized | Token expired or invalid - reload page      |
| CORS error       | Set `supports_credentials: true` in Laravel |
| Token not found  | Check Cloudflare Access is configured       |

## 📚 Full Documentation

- **Cloudflare Setup**: See `CLOUDFLARE_ZERO_TRUST.md`
- **API Response**: See `API_RESPONSE_HANDLER.md`
- **General**: See `FORMS_CRUD_README.md`

## ✅ Checklist

### Cloudflare Zero Trust

- [ ] Application created in Cloudflare dashboard
- [ ] Access Policy configured
- [ ] Domain protected with authentication

### Frontend

- [ ] `.env` configured with API URL
- [ ] Build and deploy to EC2
- [ ] Test cookie is received after login

### Backend

- [ ] firebase/php-jwt installed
- [ ] Middleware created and registered
- [ ] Routes protected with middleware
- [ ] CORS configured with credentials
- [ ] Test JWT validation works

## 🔐 Security Notes

- Cookies are `httpOnly` and `secure` (set by Cloudflare)
- JWT validation happens on every request
- Token expiration checked automatically
- Use HTTPS in production
- JWKs cached for performance (1 hour)

---

**Need help?** Check the detailed docs in `CLOUDFLARE_ZERO_TRUST.md`
