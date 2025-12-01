# Forms CRUD - React Frontend

Aplikasi CRUD untuk mengelola forms yang terintegrasi dengan Laravel backend API.

## 🚀 Fitur

- ✅ **List Forms** - Menampilkan semua forms dalam tabel
- ✅ **Create Form** - Membuat form baru (hanya `name` dan `json_schema`)
- ✅ **View Form** - Melihat detail form
- ✅ **Edit Form** - Mengupdate form yang sudah ada
- ✅ **Delete Form** - Menghapus form dengan konfirmasi

## 📋 Struktur Data

### Request Create/Update Form

Ketika membuat atau mengupdate form, hanya dikirim 2 field:

```json
{
  "name": "Form Name",
  "json_schema": "{\"type\": \"object\", \"properties\": {}}"
}
```

### Response dari Backend

Backend akan mengembalikan data lengkap termasuk ID dan timestamps:

```json
{
  "id": 1,
  "name": "Form Name",
  "json_schema": "{\"type\": \"object\", \"properties\": {}}",
  "created_at": "2025-12-01T10:00:00.000000Z",
  "updated_at": "2025-12-01T10:00:00.000000Z"
}
```

## 📁 Struktur File

```
src/
├── types/
│   └── form.ts                 # Interface TypeScript untuk Form
├── services/
│   └── formService.ts          # Service API untuk CRUD operations
├── pages/
│   ├── FormList.tsx            # Halaman list forms
│   ├── FormCreateEdit.tsx      # Halaman create/edit form
│   └── FormDetail.tsx          # Halaman detail form
├── routes/
│   └── index.tsx               # Konfigurasi routing
└── App.tsx                     # Root component
```

## ⚙️ Setup & Konfigurasi

### 1. Install Dependencies

```bash
npm install
```

### 2. Konfigurasi Backend API

Buat file `.env` di root project:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Sesuaikan URL dengan backend Laravel Anda.

### 3. Jalankan Development Server

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173`

## 🔌 Endpoint API Laravel

Backend harus menyediakan endpoint berikut:

| Method    | Endpoint          | Deskripsi       | Body                  |
| --------- | ----------------- | --------------- | --------------------- |
| GET       | `/api/forms`      | Get all forms   | -                     |
| GET       | `/api/forms/{id}` | Get single form | -                     |
| POST      | `/api/forms`      | Create form     | `{name, json_schema}` |
| PUT/PATCH | `/api/forms/{id}` | Update form     | `{name, json_schema}` |
| DELETE    | `/api/forms/{id}` | Delete form     | -                     |

## 🛠️ Technology Stack

- **React 19** - UI Framework
- **TypeScript** - Type Safety
- **React Router DOM** - Routing
- **Axios** - HTTP Client
- **Flowbite React** - UI Components
- **Tailwind CSS** - Styling
- **Vite** - Build Tool

## 📝 Validasi

- **Name**: Required, tidak boleh kosong
- **JSON Schema**:
  - Required
  - Harus berformat JSON yang valid
  - Akan di-format otomatis ketika menekan tombol "Format JSON"
  - Dikirim sebagai string ke backend

## 🎨 Fitur UI

- ✅ Dark mode support
- ✅ Responsive design
- ✅ Loading states
- ✅ Error handling & alerts
- ✅ Confirmation dialogs untuk delete
- ✅ JSON syntax validation
- ✅ JSON auto-formatting

## 📖 Cara Penggunaan

### Membuat Form Baru

1. Klik tombol "Create New Form"
2. Isi nama form
3. Isi JSON schema (contoh: `{"type": "object", "properties": {"field1": {"type": "string"}}}`)
4. Klik "Format JSON" untuk memformat (opsional)
5. Klik "Create Form"

### Mengedit Form

1. Pada list forms, klik tombol "Edit"
2. Ubah data yang diperlukan
3. Klik "Update Form"

### Melihat Detail

1. Pada list forms, klik tombol "View"
2. Detail form akan ditampilkan termasuk formatted JSON schema

### Menghapus Form

1. Pada list forms, klik tombol "Delete"
2. Konfirmasi penghapusan
3. Form akan dihapus dari database

## 🔧 Kustomisasi

### Mengubah Base URL API

Edit file `src/services/formService.ts`:

```typescript
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
```

### Menambah Field Baru

1. Update interface di `src/types/form.ts`
2. Update form di `src/pages/FormCreateEdit.tsx`
3. Update service jika diperlukan

## 📦 Build untuk Production

```bash
npm run build
```

Output akan berada di folder `dist/`

## 🐛 Troubleshooting

### CORS Error

Pastikan Laravel backend sudah mengaktifkan CORS. Tambahkan di `config/cors.php` atau middleware.

### Connection Refused

Pastikan:

- Backend Laravel sudah berjalan
- URL di `.env` sudah benar
- Port sesuai dengan backend

### JSON Validation Error

- Pastikan JSON schema valid
- Gunakan tombol "Format JSON" untuk memeriksa format
- Contoh valid: `{"type": "object"}`

## 📄 License

MIT License
