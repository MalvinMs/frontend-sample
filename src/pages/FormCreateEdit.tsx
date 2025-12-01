import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Button,
  Card,
  Label,
  TextInput,
  Textarea,
  Spinner,
  Alert,
} from "flowbite-react";
import { formService } from "../services/formService";
import type { FormInput } from "../types/form";

export default function FormCreateEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState<FormInput>({
    name: "",
    json_schema: "",
  });
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEditMode);
  const [error, setError] = useState<string | null>(null);
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    if (isEditMode && id) {
      loadFormData(parseInt(id));
    }
  }, [id, isEditMode]);

  const loadFormData = async (formId: number) => {
    try {
      setLoadingData(true);
      const form = await formService.getFormById(formId);
      setFormData({
        name: form.name,
        json_schema:
          typeof form.json_schema === "string"
            ? form.json_schema
            : JSON.stringify(form.json_schema, null, 2),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load form");
    } finally {
      setLoadingData(false);
    }
  };

  const validateJsonSchema = (value: string): boolean => {
    if (!value.trim()) {
      setJsonError("JSON Schema is required");
      return false;
    }

    try {
      JSON.parse(value);
      setJsonError(null);
      return true;
    } catch {
      setJsonError("Invalid JSON format");
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }

    const schemaStr =
      typeof formData.json_schema === "string"
        ? formData.json_schema
        : JSON.stringify(formData.json_schema);

    if (!validateJsonSchema(schemaStr)) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (isEditMode && id) {
        await formService.updateForm(parseInt(id), formData);
      } else {
        await formService.createForm(formData);
      }

      navigate("/forms");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save form");
    } finally {
      setLoading(false);
    }
  };

  const handleJsonSchemaChange = (value: string) => {
    setFormData({ ...formData, json_schema: value });
    if (value.trim()) {
      validateJsonSchema(value);
    }
  };

  const formatJson = () => {
    const schemaStr =
      typeof formData.json_schema === "string"
        ? formData.json_schema
        : JSON.stringify(formData.json_schema);

    try {
      const parsed = JSON.parse(schemaStr);
      setFormData({
        ...formData,
        json_schema: JSON.stringify(parsed, null, 2),
      });
      setJsonError(null);
    } catch {
      setJsonError("Invalid JSON format - cannot format");
    }
  };

  if (loadingData) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {isEditMode ? "Edit Form" : "Create New Form"}
        </h1>
      </div>

      {error && (
        <Alert color="failure" className="mb-4">
          {error}
        </Alert>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <div className="mb-2 block">
              <Label htmlFor="name">Form Name</Label>
            </div>
            <TextInput
              id="name"
              type="text"
              placeholder="Enter form name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label htmlFor="json_schema">JSON Schema</Label>
              <Button
                type="button"
                size="xs"
                color="light"
                onClick={formatJson}
              >
                Format JSON
              </Button>
            </div>
            <Textarea
              id="json_schema"
              placeholder='{"type": "object", "properties": {}}'
              rows={12}
              value={
                typeof formData.json_schema === "string"
                  ? formData.json_schema
                  : JSON.stringify(formData.json_schema, null, 2)
              }
              onChange={(e) => handleJsonSchemaChange(e.target.value)}
              className={`font-mono ${jsonError ? "border-red-500" : ""}`}
              required
            />
            {jsonError && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-500">
                {jsonError}
              </p>
            )}
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Enter a valid JSON schema. Example:{" "}
              {`{"type": "object", "properties": {"field1": {"type": "string"}}}`}
            </p>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  {isEditMode ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>{isEditMode ? "Update Form" : "Create Form"}</>
              )}
            </Button>
            <Button
              type="button"
              color="gray"
              onClick={() => navigate("/forms")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
