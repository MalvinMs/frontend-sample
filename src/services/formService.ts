import axios from "axios";
import type {
  Form,
  FormInput,
  FormListResponse,
  ApiResponse,
} from "../types/form";

// Sesuaikan dengan URL backend Laravel Anda
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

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
