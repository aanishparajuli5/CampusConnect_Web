import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { validateEventForm } from "../utils/validators";
import {
  createEvent,
  deleteEvent,
  fetchEvents,
  updateEvent,
} from "../api/events";

const CATEGORIES = [
  "All",
  "Academic",
  "Workshop",
  "Club",
  "Networking",
  "Sports",
  "Other",
];

const FORM_CATEGORIES = CATEGORIES.filter((c) => c !== "All");

const INITIAL_FORM = {
  title: "",
  category: "Academic",
  location: "",
  eventDate: "",
  capacity: "50",
  description: "",
};

const ROLE_PERMISSIONS = {
  admin: "Full CRUD access: view, create, edit, and delete any campus event.",
  teacher: "Manage access: view, create, and edit campus events (delete is admin-only).",
  student: "Read-only access: browse and search upcoming campus events.",
};

function toDateTimeLocal(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function formatEventDate(value) {
  if (!value) return "TBD";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "TBD";
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Events() {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase() || "student";
  const canWrite = role === "admin" || role === "teacher";
  const canDelete = role === "admin";

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [feedback, setFeedback] = useState({ type: "success", text: "" });
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    fetchEvents({ search, category: selectedCategory })
      .then((data) => {
        if (!active) return;
        setEvents(data.events || []);
        setErrorMsg("");
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, selectedCategory]);

  async function reloadEvents() {
    const data = await fetchEvents({ search, category: selectedCategory });
    setEvents(data.events || []);
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setErrorMsg("");
    setShowForm(true);
  }

  function openEditForm(eventItem) {
    setEditingId(eventItem.id);
    setForm({
      title: eventItem.title || "",
      category: eventItem.category || "Academic",
      location: eventItem.location || "",
      eventDate: toDateTimeLocal(eventItem.event_date),
      capacity: String(eventItem.capacity ?? 50),
      description: eventItem.description || "",
    });
    setFormErrors({});
    setErrorMsg("");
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
    setErrorMsg("");
    setFeedback({ type: "success", text: "" });

    const nextErrors = validateEventForm(form);
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      title: form.title.trim(),
      category: form.category,
      location: form.location.trim(),
      eventDate: form.eventDate,
      capacity: Number(form.capacity),
      description: form.description.trim(),
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await updateEvent(editingId, payload);
        setFeedback({ type: "success", text: "Event updated successfully." });
      } else {
        await createEvent(payload);
        setFeedback({ type: "success", text: "Event created successfully." });
      }
      closeForm();
      await reloadEvents();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(eventItem) {
    setErrorMsg("");
    setFeedback({ type: "success", text: "" });
    try {
      await deleteEvent(eventItem.id);
      setFeedback({
        type: "success",
        text: `Deleted event "${eventItem.title}".`,
      });
      if (editingId === eventItem.id) {
        closeForm();
      }
      await reloadEvents();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 py-10 sm:py-12">
      <Container className="max-w-5xl space-y-6">
        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-brand-600 uppercase">
              Groups &amp; Events • Live CRUD
            </p>
            <h1 className="mt-1 text-2xl font-bold text-navy-900">
              Campus Events
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              <span className="font-semibold capitalize text-navy-900">
                {role}
              </span>{" "}
              permissions: {ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.student}
            </p>
          </div>

          {canWrite && (
            <Button onClick={showForm ? closeForm : openCreateForm}>
              {showForm ? "Close Form" : "+ Create Event"}
            </Button>
          )}
        </Card>

        {feedback.text && <Alert type={feedback.type}>{feedback.text}</Alert>}
        {errorMsg && <Alert type="error">{errorMsg}</Alert>}

        {showForm && canWrite && (
          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-semibold text-navy-900">
                {editingId ? "Edit Event" : "Create New Event"}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                className="text-sm font-medium text-slate-500 hover:text-slate-700"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="title"
                  name="title"
                  label="Event title"
                  placeholder="React Architecture Workshop"
                  value={form.title}
                  onChange={handleFormChange}
                  error={formErrors.title}
                />

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="category"
                    className="text-sm font-medium text-slate-700"
                  >
                    Category
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                    className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
                  >
                    {FORM_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  id="location"
                  name="location"
                  label="Location"
                  placeholder="Main Auditorium / Room 204"
                  value={form.location}
                  onChange={handleFormChange}
                  error={formErrors.location}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    id="eventDate"
                    name="eventDate"
                    type="datetime-local"
                    label="Date & time"
                    value={form.eventDate}
                    onChange={handleFormChange}
                    error={formErrors.eventDate}
                  />
                  <Input
                    id="capacity"
                    name="capacity"
                    type="number"
                    min="1"
                    max="5000"
                    label="Capacity"
                    value={form.capacity}
                    onChange={handleFormChange}
                    error={formErrors.capacity}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="description"
                  className="text-sm font-medium text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  placeholder="Describe what students will learn or do at this event..."
                  value={form.description}
                  onChange={handleFormChange}
                  className={`w-full rounded-lg border bg-white p-3 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 ${
                    formErrors.description ? "border-red-500" : "border-slate-300"
                  }`}
                />
                {formErrors.description && (
                  <p className="text-sm text-red-600">
                    {formErrors.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                <Button type="button" variant="outline" onClick={closeForm}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting
                    ? editingId
                      ? "Saving..."
                      : "Creating..."
                    : editingId
                      ? "Save Changes"
                      : "Create Event"}
                </Button>
              </div>
            </form>
          </Card>
        )}

        <Card className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events by title, description, or location..."
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:max-w-sm"
            />

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    selectedCategory === category
                      ? "bg-brand-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-slate-600">
              Loading campus events...
            </p>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center">
              <p className="font-medium text-navy-900">No events found</p>
              <p className="mt-1 text-sm text-slate-600">
                Try clearing your search filter
                {canWrite ? " or create a new event above." : "."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {events.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex rounded-full border border-brand-100 bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                        {item.category}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        Capacity: {item.capacity}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-navy-900">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>

                    <div className="space-y-1 pt-1 text-xs text-slate-600">
                      <p>
                        <span className="font-semibold text-slate-800">
                          When:
                        </span>{" "}
                        {formatEventDate(item.event_date)}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-800">
                          Where:
                        </span>{" "}
                        {item.location}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-800">
                          Posted by:
                        </span>{" "}
                        {item.creator_name
                          ? `${item.creator_name} (${item.creator_role})`
                          : "CampusConnect Team"}
                      </p>
                    </div>
                  </div>

                  {(canWrite || canDelete) && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3">
                      {canWrite && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditForm(item)}
                        >
                          Edit
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleDelete(item)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </Container>
    </section>
  );
}
