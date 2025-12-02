import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Card, Spinner, Alert } from "flowbite-react";
import { formService } from "../services/formService";
import type { Form } from "../types/form";
import CloudflareAuthDebug from "../components/CloudflareAuthDebug";

export default function FormList() {
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

  const loadForms = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await formService.getAllForms();
      // response sudah berupa {data: Form[], current_page, ...}
      setForms(response.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load forms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForms();
  }, []);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete form "${name}"?`)) {
      return;
    }

    try {
      setDeleteLoading(id);
      await formService.deleteForm(id);
      await loadForms();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete form");
    } finally {
      setDeleteLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Forms Management
        </h1>
        <Link to="/forms/create">
          <Button>Create New Form</Button>
        </Link>
      </div>

      {/* Cloudflare Auth Debug - Hanya muncul di development mode */}
      <CloudflareAuthDebug />

      {error && (
        <Alert color="failure" className="mb-4">
          {error}
        </Alert>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
            <thead className="bg-gray-50 text-xs text-gray-700 uppercase dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">
                  ID
                </th>
                <th scope="col" className="px-6 py-3">
                  Name
                </th>
                <th scope="col" className="px-6 py-3">
                  Created At
                </th>
                <th scope="col" className="px-6 py-3">
                  Updated At
                </th>
                <th scope="col" className="px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {forms.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    No forms found. Create your first form!
                  </td>
                </tr>
              ) : (
                forms.map((form) => (
                  <tr
                    key={form.id}
                    className="border-b bg-white dark:border-gray-700 dark:bg-gray-800"
                  >
                    <td className="px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:text-white">
                      {form.id}
                    </td>
                    <td className="px-6 py-4">{form.name}</td>
                    <td className="px-6 py-4">
                      {new Date(form.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      {new Date(form.updated_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Link to={`/forms/${form.id}`}>
                          <Button size="xs" color="info">
                            View
                          </Button>
                        </Link>
                        <Link to={`/forms/${form.id}/edit`}>
                          <Button size="xs" color="warning">
                            Edit
                          </Button>
                        </Link>
                        <Button
                          size="xs"
                          color="failure"
                          onClick={() => handleDelete(form.id, form.name)}
                          disabled={deleteLoading === form.id}
                        >
                          {deleteLoading === form.id ? (
                            <Spinner size="xs" />
                          ) : (
                            "Delete"
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
