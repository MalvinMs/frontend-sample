# Forms CRUD Management

Aplikasi frontend untuk mengelola forms yang terintegrasi dengan Laravel backend API.

## Fitur

- ✅ **List Forms** - Menampilkan semua forms dengan pagination
- ✅ **Create Form** - Membuat form baru dengan validasi JSON schema
- ✅ **Edit Form** - Mengupdate form yang sudah ada
- ✅ **View Detail** - Melihat detail lengkap form
- ✅ **Delete Form** - Menghapus form dengan konfirmasi
- ✅ **JSON Schema Validation** - Validasi dan format JSON schema
- ✅ **Dark Mode Support** - Dukungan tema terang dan gelap
- ✅ **Responsive Design** - Tampilan responsif di semua perangkat

## Teknologi

- **React 19** dengan **TypeScript**
- **Vite** untuk build tool
- **React Router** untuk routing
- **Axios** untuk HTTP client
- **Flowbite React** untuk UI components
- **Tailwind CSS** untuk styling

## Struktur Backend (Laravel)

Aplikasi ini mengharapkan backend Laravel dengan routes berikut:

```
GET|HEAD    api/forms ........................ forms.index › Api\FormController@index
POST        api/forms ........................ forms.store › Api\FormController@store
GET|HEAD    api/forms/create ................ forms.create › Api\FormController@create
GET|HEAD    api/forms/{form} .................... forms.show › Api\FormController@show
PUT|PATCH   api/forms/{form} ................ forms.update › Api\FormController@update
DELETE      api/forms/{form} ............... forms.destroy › Api\FormController@destroy
```

### Database Schema

```php
Schema::create('forms', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->json('json_schema');
    $table->timestamps();
});
```

## Instalasi

1. **Clone repository**

```bash
git clone <repository-url>
cd frontend-sample
```

2. **Install dependencies**

```bash
npm install
```

3. **Konfigurasi environment**

Copy file `.env.example` ke `.env` dan sesuaikan URL backend:

```bash
cp .env.example .env
```

Edit file `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

4. **Jalankan development server**

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173`

## Struktur Project

```
src/
├── types/
│   └── form.ts              # TypeScript interfaces untuk Form
├── services/
│   └── formService.ts       # API service untuk komunikasi dengan backend
├── pages/
│   ├── FormList.tsx         # Halaman daftar forms
│   ├── FormCreateEdit.tsx   # Halaman create/edit form
│   └── FormDetail.tsx       # Halaman detail form
├── routes/
│   └── index.tsx            # Konfigurasi routing
├── App.tsx                  # Main App component
└── main.tsx                 # Entry point
```

## API Service

Service API (`src/services/formService.ts`) menyediakan method:

- `getAllForms()` - Mengambil semua forms
- `getFormById(id)` - Mengambil form berdasarkan ID
- `createForm(data)` - Membuat form baru
- `updateForm(id, data)` - Update form
- `deleteForm(id)` - Hapus form

## Routes

- `/` - Redirect ke `/forms`
- `/forms` - Daftar semua forms
- `/forms/create` - Form untuk membuat form baru
- `/forms/:id` - Detail form
- `/forms/:id/edit` - Edit form

## Contoh JSON Schema

Contoh format JSON schema yang bisa digunakan:

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "title": "Full Name"
    },
    "email": {
      "type": "string",
      "format": "email",
      "title": "Email Address"
    },
    "age": {
      "type": "number",
      "minimum": 0,
      "title": "Age"
    }
  },
  "required": ["name", "email"]
}
```

## Build untuk Production

```bash
npm run build
```

File hasil build akan ada di folder `dist/`

## Scripts

- `npm run dev` - Jalankan development server
- `npm run build` - Build untuk production
- `npm run preview` - Preview build production
- `npm run lint` - Jalankan ESLint
- `npm run format` - Format code dengan Prettier

## CORS Configuration (Laravel)

Pastikan backend Laravel sudah dikonfigurasi untuk menerima request dari frontend:

```php
// config/cors.php
'allowed_origins' => ['http://localhost:5173'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
```

## Troubleshooting

### CORS Error

Jika terjadi CORS error, pastikan:

1. Laravel CORS sudah dikonfigurasi dengan benar
2. URL di `.env` sudah sesuai dengan backend

### API Connection Failed

Periksa:

1. Backend Laravel sudah berjalan
2. URL di `.env` sudah benar
3. Network browser tidak memblokir request

## License

MIT License
