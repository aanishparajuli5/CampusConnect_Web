import { useEffect, useState } from "react";
import { Plus, Search, GraduationCap } from "lucide-react";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import StudentDirectoryCard from "../components/students/StudentDirectoryCard";
import StudentForm from "../components/students/StudentForm";
import { useDebounce } from "../hooks/useDebounce";
import { useAuth } from "../hooks/useAuth";
import {
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
} from "../api/student";

export default function Students() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    let ignore = false;
    getStudents(debouncedSearch.trim())
      .then((data) => {
        if (ignore) return;
        setStudents(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [debouncedSearch]);

  function openForm(student = {}) {
    setNotice("");
    setError("");
    setEditing(student);
  }

  async function handleCreate(data) {
    const created = await createStudent(data);
    setStudents((prev) => [...prev, created]);
    setEditing(null);
    setNotice("Student added to directory.");
  }

  async function handleUpdate(data) {
    const updated = await updateStudent(editing.id, data);
    setStudents((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
    setEditing(null);
    setNotice("Student updated.");
  }

  async function handleDelete(student) {
    setNotice("");
    setError("");
    try {
      await deleteStudent(student.id);
      setStudents((prev) => prev.filter((s) => s.id !== student.id));
      setNotice(`Deleted ${student.name}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  const isEditingExisting = Boolean(editing && editing.id);

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#181743]">
            Students Directory
          </h1>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            {students.length} enrolled student
            {students.length === 1 ? "" : "s"} shown
            {isAdmin ? " • Admin can add, edit, or delete records" : ""}
          </p>
        </div>

        {isAdmin && (
          <Button size="sm" onClick={() => openForm()}>
            <Plus className="h-4 w-4" strokeWidth={2} />
            <span>Add Student</span>
          </Button>
        )}
      </div>

      {notice && <Alert type="success">{notice}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      {isAdmin && editing && (
        <StudentForm
          key={editing.id ?? "new"}
          initial={isEditingExisting ? editing : null}
          title={isEditingExisting ? "Edit Student" : "Add a Student"}
          submitLabel={isEditingExisting ? "Save Changes" : "Add Student"}
          onSubmit={isEditingExisting ? handleUpdate : handleCreate}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="relative sm:max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5D5C7E]"
          strokeWidth={1.8}
        />
        <input
          id="student-search"
          type="search"
          aria-label="Search students by name or course"
          placeholder="Search by name or course..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white pr-4 pl-10 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
        />
      </div>

      {loading ? (
        <Card className="py-10 text-center text-sm text-[#5D5C7E]">
          Loading students...
        </Card>
      ) : students.length === 0 ? (
        <Card className="flex flex-col items-center py-12 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F0EFFD] text-[#5948DC]">
            <GraduationCap className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <h2 className="mt-3 text-base font-bold text-[#181743]">
            No students found
          </h2>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            Try clearing your search filter
            {isAdmin ? " or add a student above." : "."}
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((student) => (
            <StudentDirectoryCard
              key={student.id}
              student={student}
              canManage={isAdmin}
              onEdit={openForm}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
