import { useEffect, useState } from "react";
import {
  BookOpen,
  FileText,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Users,
  Check,
  Download,
} from "lucide-react";
import Card from "../components/ui/Card";
import Chip from "../components/ui/Chip";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import Modal from "../components/ui/Modal";
import Avatar from "../components/ui/Avatar";
import { useAuth } from "../hooks/useAuth";
import { validateCourse } from "../utils/validators";
import {
  courseMaterialUrl,
  createCourse,
  deleteCourse,
  deleteCourseMaterial,
  enrollCourse,
  getCourses,
  getCourseStudents,
  unenrollCourse,
  updateCourse,
  uploadCourseMaterial,
} from "../api/courses";

const INITIAL_FORM = { code: "", title: "", credits: "3" };
const MAX_PDF_BYTES = 5 * 1024 * 1024;

export default function Courses() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isStudent = user?.role === "student";

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [busyId, setBusyId] = useState(null);
  const [rosterCourse, setRosterCourse] = useState(null);
  const [rosterUsers, setRosterUsers] = useState([]);
  const [rosterLoading, setRosterLoading] = useState(false);

  useEffect(() => {
    let active = true;
    getCourses()
      .then((data) => {
        if (!active) return;
        setCourses(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setShowForm(true);
  }

  function openEdit(course) {
    setEditingId(course.id);
    setForm({
      code: course.code || "",
      title: course.title || "",
      credits: String(course.credits ?? 3),
    });
    setFormErrors({});
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
  }

  function handleFormChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    const nextErrors = validateCourse(form);
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      credits: Number(form.credits),
    };

    setSubmitting(true);
    try {
      if (editingId) {
        const updated = await updateCourse(editingId, payload);
        setCourses((prev) =>
          prev.map((c) => (c.id === editingId ? { ...c, ...updated } : c))
        );
        setNotice(`Updated course ${updated.code}.`);
      } else {
        const created = await createCourse(payload);
        setCourses((prev) => [
          ...prev,
          { ...created, enrolled_count: 0, enrolled: false },
        ]);
        setNotice(`Created course ${created.code}.`);
      }
      closeForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(course) {
    setError("");
    setNotice("");
    setBusyId(course.id);
    try {
      await deleteCourse(course.id);
      setCourses((prev) => prev.filter((c) => c.id !== course.id));
      setNotice(`Deleted course ${course.code}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleMaterialUpload(course, e) {
    const chosen = e.target.files?.[0];
    e.target.value = "";
    if (!chosen) return;

    setError("");
    setNotice("");
    if (chosen.type !== "application/pdf") {
      setError("Course material must be a PDF file.");
      return;
    }
    if (chosen.size > MAX_PDF_BYTES) {
      setError("PDF file must be smaller than 5 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", chosen);
    setBusyId(course.id);
    try {
      const data = await uploadCourseMaterial(course.id, formData);
      setCourses((prev) =>
        prev.map((c) =>
          c.id === course.id ? { ...c, ...data.course } : c
        )
      );
      setNotice(`Uploaded PDF syllabus for ${course.code}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleMaterialDelete(course) {
    setError("");
    setNotice("");
    setBusyId(course.id);
    try {
      const data = await deleteCourseMaterial(course.id);
      setCourses((prev) =>
        prev.map((c) =>
          c.id === course.id ? { ...c, ...data.course } : c
        )
      );
      setNotice(`Removed PDF material from ${course.code}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleEnroll(course) {
    setError("");
    setNotice("");
    setBusyId(course.id);
    try {
      if (course.enrolled) {
        const res = await unenrollCourse(course.id);
        setCourses((prev) =>
          prev.map((c) =>
            c.id === course.id
              ? {
                  ...c,
                  enrolled: false,
                  enrolled_count: Math.max(0, (c.enrolled_count || 1) - 1),
                }
              : c
          )
        );
        setNotice(res.message);
      } else {
        const res = await enrollCourse(course.id);
        setCourses((prev) =>
          prev.map((c) =>
            c.id === course.id
              ? {
                  ...c,
                  enrolled: true,
                  enrolled_count: (c.enrolled_count || 0) + 1,
                }
              : c
          )
        );
        setNotice(res.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function openRoster(course) {
    setRosterCourse(course);
    setRosterLoading(true);
    setRosterUsers([]);
    try {
      const data = await getCourseStudents(course.id);
      setRosterUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setRosterCourse(null);
    } finally {
      setRosterLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#181743]">
            Courses &amp; Materials
          </h1>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            {isAdmin
              ? "Admin view: create courses, attach PDF syllabi, and view enrolled students."
              : "Enroll in a course to unlock its PDF syllabus and study materials."}
          </p>
        </div>

        {isAdmin && (
          <Button size="sm" onClick={showForm ? closeForm : openCreate}>
            <Plus className="h-4 w-4" strokeWidth={2} />
            <span>{showForm ? "Close Form" : "Add Course"}</span>
          </Button>
        )}
      </div>

      {notice && <Alert type="success">{notice}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      {showForm && isAdmin && (
        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between border-b border-[#E5E3F3] pb-3">
            <h2 className="text-base font-bold text-[#181743]">
              {editingId ? "Edit Course" : "Create Course"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="text-xs font-semibold text-[#5D5C7E] hover:text-[#181743]"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                id="course-code"
                name="code"
                label="Course code"
                placeholder="e.g. CS204"
                value={form.code}
                onChange={handleFormChange}
                error={formErrors.code}
              />
              <Input
                id="course-title"
                name="title"
                label="Course title"
                placeholder="e.g. Database Systems"
                value={form.title}
                onChange={handleFormChange}
                error={formErrors.title}
              />
              <Input
                id="course-credits"
                name="credits"
                type="number"
                min="1"
                max="6"
                label="Credits (1-6)"
                value={form.credits}
                onChange={handleFormChange}
                error={formErrors.credits}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={closeForm}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Course"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <Card className="py-10 text-center text-sm text-[#5D5C7E]">
          Loading courses...
        </Card>
      ) : courses.length === 0 ? (
        <Card className="py-10 text-center text-sm text-[#5D5C7E]">
          No courses available yet.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const canOpenMaterial =
              course.has_material && (isAdmin || course.enrolled);

            return (
              <Card
                key={course.id}
                hoverable
                className="flex flex-col justify-between p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Chip>{course.code}</Chip>
                    <span className="text-xs font-medium text-[#5D5C7E] tabular-nums">
                      {course.credits} Credits
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-[#181743]">
                      {course.title}
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#5D5C7E] tabular-nums">
                      <Users className="h-3.5 w-3.5" strokeWidth={1.8} />
                      {course.enrolled_count ?? 0} enrolled
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {course.has_material ? (
                      canOpenMaterial ? (
                        <a
                          href={courseMaterialUrl(course.id)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFFB] bg-[#F0EFFD] px-3 py-1.5 text-xs font-semibold text-[#5948DC] hover:bg-[#E2DFFB]"
                        >
                          <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                          <span>Open Syllabus PDF</span>
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-[#5D5C7E]">
                          <FileText className="h-3.5 w-3.5" strokeWidth={1.8} />
                          <span>PDF available (Enroll to view)</span>
                        </span>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-[#5D5C7E]">
                        <BookOpen className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <span>No PDF uploaded yet</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-[#E5E3F3] pt-3">
                  {isStudent && (
                    <Button
                      size="sm"
                      variant={course.enrolled ? "outline" : "primary"}
                      className="w-full"
                      disabled={busyId === course.id}
                      onClick={() => handleToggleEnroll(course)}
                    >
                      {course.enrolled ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-[#15803D]"
                            strokeWidth={2}
                          />
                          <span>Enrolled (Leave)</span>
                        </>
                      ) : (
                        <span>Enroll in Course</span>
                      )}
                    </Button>
                  )}

                  {isAdmin && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <label className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#E5E3F3] bg-white px-2.5 text-xs font-semibold text-[#181743] hover:border-[#5948DC] hover:text-[#5948DC]">
                        <Upload className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <span>{course.has_material ? "Replace PDF" : "PDF"}</span>
                        <input
                          type="file"
                          accept="application/pdf"
                          className="hidden"
                          onChange={(e) => handleMaterialUpload(course, e)}
                        />
                      </label>

                      {course.has_material && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busyId === course.id}
                          onClick={() => handleMaterialDelete(course)}
                        >
                          Remove PDF
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openRoster(course)}
                      >
                        Roster
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`Edit ${course.code}`}
                        onClick={() => openEdit(course)}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        aria-label={`Delete ${course.code}`}
                        disabled={busyId === course.id}
                        onClick={() => handleDelete(course)}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(rosterCourse)}
        onClose={() => setRosterCourse(null)}
        title={
          rosterCourse
            ? `${rosterCourse.code} — Enrolled Students`
            : "Enrolled Students"
        }
      >
        {rosterLoading ? (
          <p className="py-4 text-center text-xs text-[#5D5C7E]">
            Loading roster...
          </p>
        ) : rosterUsers.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#5D5C7E]">
            No students enrolled in this course yet.
          </p>
        ) : (
          <div className="max-h-72 divide-y divide-[#E5E3F3] overflow-y-auto">
            {rosterUsers.map((student) => (
              <div
                key={student.id}
                className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <Avatar
                  name={student.name}
                  src={student.avatar_path}
                  colorIndex={student.id}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#181743]">
                    {student.name}
                  </p>
                  <p className="truncate text-xs text-[#5D5C7E]">
                    {student.email}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
