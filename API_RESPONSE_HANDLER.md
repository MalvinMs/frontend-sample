# API Response Handler

## Struktur Response Laravel

Backend Laravel mengembalikan response dengan format wrapper:

```json
{
  "status": "success",
  "message": "Forms retrieved successfully",
  "data": {
    // Data sebenarnya ada di sini
  }
}
```

## Perubahan yang Dilakukan

### 1. Update Type Definition (`src/types/form.ts`)

Menambahkan interface untuk API Response wrapper:

```typescript
export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}
```

### 2. Update Service (`src/services/formService.ts`)

Semua method sekarang mengextract `data` dari response wrapper:

**Sebelum:**

```typescript
async getAllForms(): Promise<FormListResponse> {
  const response = await api.get<FormListResponse>("/api/forms");
  return response.data; // Ini mengambil seluruh wrapper
}
```

**Sesudah:**

```typescript
async getAllForms(): Promise<FormListResponse> {
  const response = await api.get<ApiResponse<FormListResponse>>("/api/forms");
  return response.data.data; // Ini mengambil data sebenarnya dari wrapper
}
```

### 3. Update FormList Component (`src/pages/FormList.tsx`)

Memastikan forms array diambil dari `response.data`:

```typescript
const response = await formService.getAllForms();
// response sudah berupa {data: Form[], current_page, ...}
setForms(response.data || []);
```

## Mapping Response

### GET /api/forms

```
Laravel Response:
{
  status: "success",
  message: "...",
  data: {
    data: [...],          ← Array of forms
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0
  }
}

Service Returns:
{
  data: [...],           ← Array of forms
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0
}

Component Uses:
forms = response.data   ← Array of forms
```

### GET /api/forms/{id}

```
Laravel Response:
{
  status: "success",
  message: "...",
  data: {
    id: 1,
    name: "...",
    json_schema: "...",
    created_at: "...",
    updated_at: "..."
  }
}

Service Returns:
{
  id: 1,
  name: "...",
  json_schema: "...",
  created_at: "...",
  updated_at: "..."
}
```

### POST /api/forms

```
Laravel Response:
{
  status: "success",
  message: "Form created successfully",
  data: {
    id: 1,
    name: "...",
    json_schema: "...",
    created_at: "...",
    updated_at: "..."
  }
}

Service Returns: Form object
```

### PUT /api/forms/{id}

```
Laravel Response:
{
  status: "success",
  message: "Form updated successfully",
  data: {
    id: 1,
    name: "...",
    json_schema: "...",
    created_at: "...",
    updated_at: "..."
  }
}

Service Returns: Form object
```

### DELETE /api/forms/{id}

```
Laravel Response:
{
  status: "success",
  message: "Form deleted successfully",
  data: null
}

Service Returns: void
```

## Testing

Untuk memverifikasi bahwa perubahan bekerja:

1. **Jalankan backend Laravel** di `http://localhost:8000` (atau sesuai config)
2. **Jalankan frontend** dengan `npm run dev`
3. **Buka browser** ke `http://localhost:5173`
4. **Cek console** browser untuk melihat request/response
5. **Test semua operasi**:
   - View list (akan menampilkan "No forms found" jika data kosong)
   - Create form
   - View detail
   - Edit form
   - Delete form

## Troubleshooting

### Data masih tidak muncul

1. **Cek Network Tab** di DevTools:
   - Apakah request ke `/api/forms` berhasil (200)?
   - Lihat response body, apakah struktur sesuai?

2. **Cek Console** untuk error:
   - Apakah ada error saat parsing response?
   - Apakah ada CORS error?

3. **Cek Backend**:
   - Pastikan Laravel backend berjalan
   - Cek route `php artisan route:list | grep forms`
   - Test manual dengan Postman/curl

4. **Cek .env**:
   - Pastikan `VITE_API_BASE_URL` benar
   - Jangan lupa restart dev server setelah ubah .env

### CORS Error

Jika ada CORS error, tambahkan di Laravel:

```php
// config/cors.php
'paths' => ['api/*'],
'allowed_origins' => ['http://localhost:5173'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
```

Dan aktifkan middleware di `bootstrap/app.php` atau `app/Http/Kernel.php`.
