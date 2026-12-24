import { useState } from "react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { validateStudent } from "../../utils/validators";

export default function StudentForm({
  initial,
  title,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    course: initial?.course ?? "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (serverError) {
      setServerError("");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateStudent(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        course: form.course.trim(),
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="space-y-4 p-5">
      <div className="flex items-center justify-between border-b border-[#E5E3F3] pb-3">
        <h2 className="text-base font-bold text-[#181743]">{title}</h2>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-semibold text-[#5D5C7E] hover:text-[#181743]"
        >
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Alert>{serverError}</Alert>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="student-name"
            name="name"
            label="Student Name"
            placeholder="e.g. Aayusha Adhikari"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
          />
          <Input
            id="student-course"
            name="course"
            label="Course"
            placeholder="e.g. Computing"
            value={form.course}
            onChange={handleChange}
            error={errors.course}
          />
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" size="sm" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={submitting}>
            {submitting ? "Saving..." : submitLabel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
