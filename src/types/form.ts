export interface Form {
  id: number;
  name: string;
  json_schema: Record<string, unknown> | string;
  created_at: string;
  updated_at: string;
}

export interface FormInput {
  name: string;
  json_schema: Record<string, unknown> | string;
}

export interface FormListResponse {
  data: Form[];
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
}

// Laravel API Response Wrapper
export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}
