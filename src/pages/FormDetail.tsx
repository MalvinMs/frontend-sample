import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Button, Card, Spinner, Alert, Badge } from "flowbite-react";
import { formService } from "../services/formService";
import type { Form } from "../types/form";

export default function FormDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState<Form | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadForm(parseInt(id));
    }
  }, [id]);

  const loadForm = async (formId: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await formService.getFormById(formId);
      setForm(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load form");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (
      !form ||
      !confirm(`Are you sure you want to delete form "${form.name}"?`)
    ) {
      return;
    }

    try {
      setDeleteLoading(true);
      await formService.deleteForm(form.id);
      navigate("/forms");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete form");
      setDeleteLoading(false);
    }
  };

  const formatJsonSchema = (schema: Record<string, unknown> | string) => {
    try {
      const parsed = typeof schema === "string" ? JSON.parse(schema) : schema;
      return JSON.stringify(parsed, null, 2);
    } catch {
      return typeof schema === "string" ? schema : JSON.stringify(schema);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="container mx-auto p-6">
        <Alert color="failure" className="mb-4">
          {error || "Form not found"}
        </Alert>
        <Link to="/forms">
          <Button>Back to Forms</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Form Details
        </h1>
        <div className="flex gap-2">
          <Link to="/forms">
            <Button color="gray">Back to List</Button>
          </Link>
          <Link to={`/forms/${form.id}/edit`}>
            <Button color="warning">Edit</Button>
          </Link>
          <Button
            color="failure"
            onClick={handleDelete}
            disabled={deleteLoading}
          >
            {deleteLoading ? <Spinner size="sm" /> : "Delete"}
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <Card>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                ID
              </label>
              <Badge color="info">{form.id}</Badge>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                Form Name
              </label>
              <p className="text-lg text-gray-900 dark:text-white">
                {form.name}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                Created At
              </label>
              <p className="text-gray-700 dark:text-gray-300">
                {new Date(form.created_at).toLocaleString()}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                Updated At
              </label>
              <p className="text-gray-700 dark:text-gray-300">
                {new Date(form.updated_at).toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
              JSON Schema
            </label>
            <pre className="overflow-x-auto rounded-lg bg-gray-50 p-4 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-200">
              {formatJsonSchema(form.json_schema)}
            </pre>
          </div>
        </Card>
      </div>
    </div>
  );
}
