import axios from "axios";
import type {
  Form,
  FormInput,
  FormListResponse,
  ApiResponse,
} from "../types/form";
import { getCloudflareAuthToken } from "../utils/cookies";

// Sesuaikan dengan URL backend Laravel Anda
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true, // Penting: untuk mengirim cookies cross-origin
});

// Interceptor untuk menambahkan Cloudflare Authorization cookie ke setiap request
api.interceptors.request.use(
  (config) => {
    // Ambil Cloudflare Authorization token dari cookie
    const cfAuthToken = getCloudflareAuthToken();

    if (cfAuthToken) {
      // Method 1: Tambahkan sebagai custom header (jika backend Laravel membaca dari header)
      config.headers["CF-Access-JWT-Assertion"] = cfAuthToken;

      // Method 2: Tambahkan sebagai Authorization Bearer token (alternatif)
      // Uncomment jika backend Laravel menggunakan Authorization header
      // config.headers["Authorization"] = `Bearer ${cfAuthToken}`;

      // Method 3: Cookie akan otomatis terkirim karena withCredentials: true
    }

    // Log untuk debugging (hapus di production)
    if (import.meta.env.DEV) {
      console.log("[API Request]", config.method?.toUpperCase(), config.url);
      if (cfAuthToken) {
        console.log("[Cloudflare Auth] Token attached to request");
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Interceptor untuk handle response errors
api.interceptors.response.use(
  (response) => {
    // Log response untuk debugging (hapus di production)
    if (import.meta.env.DEV) {
      console.log("[API Response]", response.status, response.config.url);
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Jika unauthorized, mungkin token Cloudflare expired atau invalid
      console.error("Unauthorized: Cloudflare authentication required");

      // Optional: Redirect ke halaman login atau reload untuk trigger CF auth
      // window.location.href = "/";
    } else if (error.response?.status === 403) {
      console.error("Forbidden: Access denied by Cloudflare");
    }

    return Promise.reject(error);
  },
);

export const formService = {
  // GET api/forms - Get all forms
  async getAllForms(): Promise<FormListResponse> {
    const response = await api.get<ApiResponse<FormListResponse>>("/api/forms");
    // Response dari Laravel: {status, message, data: {data: [], current_page, ...}}
    return response.data.data;
  },

  // GET api/forms/{id} - Get single form
  async getFormById(id: number): Promise<Form> {
    const response = await api.get<ApiResponse<Form>>(`/api/forms/${id}`);
    return response.data.data;
  },

  // GET api/forms/create - Get create form (optional, jika ada data tambahan dari backend)
  async getCreateForm(): Promise<unknown> {
    const response = await api.get("/api/forms/create");
    return response.data;
  },

  // POST api/forms - Create new form
  async createForm(data: FormInput): Promise<Form> {
    // Pastikan json_schema dalam format string JSON jika masih object
    const payload = {
      ...data,
      json_schema:
        typeof data.json_schema === "string"
          ? data.json_schema
          : JSON.stringify(data.json_schema),
    };
    const response = await api.post<ApiResponse<Form>>("/api/forms", payload);
    return response.data.data;
  },

  // PUT/PATCH api/forms/{id} - Update form
  async updateForm(id: number, data: FormInput): Promise<Form> {
    // Pastikan json_schema dalam format string JSON jika masih object
    const payload = {
      ...data,
      json_schema:
        typeof data.json_schema === "string"
          ? data.json_schema
          : JSON.stringify(data.json_schema),
    };
    const response = await api.put<ApiResponse<Form>>(
      `/api/forms/${id}`,
      payload,
    );
    return response.data.data;
  },

  // DELETE api/forms/{id} - Delete form
  async deleteForm(id: number): Promise<void> {
    await api.delete(`/api/forms/${id}`);
  },
};
