import { useEffect, useState } from "react";
import { MapPin, Clock, Users, Plus, Pencil, Trash2, Check } from "lucide-react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Chip from "../components/ui/Chip";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { useCampus } from "../hooks/useCampus";
import { validateEventForm } from "../utils/validators";
import { SAMPLE_EVENTS } from "../data/campusData";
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

function toDateTimeLocal(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function getDateParts(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return { month: "TBD", day: "--", time: "Time TBD" };
  }
  return {
    month: d.toLocaleDateString(undefined, { month: "short" }).toUpperCase(),
    day: d.toLocaleDateString(undefined, { day: "2-digit" }),
    time: d.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}

export default function Events() {
  const { user } = useAuth();
  const { registeredEvents, toggleEventRegistration } = useCampus();
  const role = user?.role?.toLowerCase() || "student";
  const isAdmin = role === "admin";

  const [events, setEvents] = useState(SAMPLE_EVENTS);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [feedback, setFeedback] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    fetchEvents({ search, category: selectedCategory })
      .then((data) => {
        if (!active) return;
        setEvents(data.events || []);
        setErrorMsg("");
      })
      .catch(() => {
        if (!active) return;
        const filtered = SAMPLE_EVENTS.filter((item) => {
          const matchesCat =
            selectedCategory === "All" || item.category === selectedCategory;
          const q = search.trim().toLowerCase();
          const matchesSearch =
            !q ||
            item.title.toLowerCase().includes(q) ||
            item.location.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q);
          return matchesCat && matchesSearch;
        });
        setEvents(filtered);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, selectedCategory]);

  async function reloadEvents() {
    try {
      const data = await fetchEvents({ search, category: selectedCategory });
      setEvents(data.events || []);
    } catch {
      // Keep current local events if backend is unavailable
    }
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setErrorMsg("");
    setShowForm(true);
  }

  function openEditForm(item) {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      category: item.category || "Academic",
      location: item.location || "",
      eventDate: toDateTimeLocal(item.event_date),
      capacity: String(item.capacity ?? 50),
      description: item.description || "",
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
    setFeedback("");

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
        setFeedback("Event updated successfully.");
      } else {
        await createEvent(payload);
        setFeedback("Event created successfully.");
      }
      closeForm();
      await reloadEvents();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(item) {
    setErrorMsg("");
    setFeedback("");
    try {
      await deleteEvent(item.id);
      setFeedback(`Deleted "${item.title}".`);
      if (editingId === item.id) closeForm();
      await reloadEvents();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#181743]">Campus Events</h1>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            {isAdmin
              ? "Admin view: full Create, Retrieve, Update, and Delete permissions."
              : "Student view: browse upcoming workshops and register your seat."}
          </p>
        </div>

        {isAdmin && (
          <Button
            size="sm"
            onClick={showForm ? closeForm : openCreateForm}
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            <span>{showForm ? "Close Form" : "Create Event"}</span>
          </Button>
        )}
      </div>

      {feedback && <Alert type="success">{feedback}</Alert>}
      {errorMsg && <Alert type="error">{errorMsg}</Alert>}

      {showForm && isAdmin && (
        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between border-b border-[#E5E3F3] pb-3">
            <h2 className="text-base font-bold text-[#181743]">
              {editingId ? "Edit Event" : "Create New Event"}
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
                  className="text-xs font-semibold text-[#181743]"
                >
                  Category
                </label>
                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                  className="min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white px-3 text-sm text-[#181743] outline-none focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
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
                label="Venue"
                placeholder="Innovation Lab 204"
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
                className="text-xs font-semibold text-[#181743]"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                placeholder="Describe what students will learn or do..."
                value={form.description}
                onChange={handleFormChange}
                className={`w-full rounded-lg border bg-white p-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20 ${
                  formErrors.description ? "border-red-500" : "border-[#DDD9F2]"
                }`}
              />
              {formErrors.description && (
                <p className="text-xs text-red-600">{formErrors.description}</p>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={closeForm}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Event"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          aria-label="Search events"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events by title, venue, or topic..."
          className="min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white px-3.5 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20 sm:max-w-sm"
        />

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <Chip
              key={category}
              selected={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Chip>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="py-10 text-center text-sm text-[#5D5C7E]">
          Loading campus events...
        </Card>
      ) : events.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="font-bold text-[#181743]">No events found</p>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            Try clearing your search or selecting another category.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((item) => {
            const { month, day, time } = getDateParts(item.event_date);
            const registered = registeredEvents.includes(item.id);
            const baseAttendees = item.attendees ?? Math.min(item.capacity, 18);
            const attendeeCount = baseAttendees + (registered ? 1 : 0);

            return (
              <Card
                key={item.id}
                hoverable
                className="flex flex-col justify-between p-5"
              >
                <div className="flex gap-4">
                  <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-[#E2DFFB] bg-[#F0EFFD] text-center">
                    <span className="text-[10px] font-bold tracking-wider text-[#5948DC]">
                      {month}
                    </span>
                    <span className="font-display text-lg leading-none font-bold text-[#181743] tabular-nums">
                      {day}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Chip>{item.category}</Chip>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5D5C7E] tabular-nums">
                        <Users className="h-3.5 w-3.5" strokeWidth={1.8} />
                        {attendeeCount} / {item.capacity}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-[#181743]">
                      {item.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-[#5D5C7E]">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-[#5D5C7E]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.8} />
                        {time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" strokeWidth={1.8} />
                        {item.location}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E3F3] pt-3">
                  <Button
                    size="sm"
                    variant={registered ? "outline" : "primary"}
                    onClick={() => toggleEventRegistration(item.id)}
                  >
                    {registered ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[#15803D]"
                          strokeWidth={2}
                        />
                        <span>Registered</span>
                      </>
                    ) : (
                      <span>Register</span>
                    )}
                  </Button>

                  {isAdmin && (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`Edit ${item.title}`}
                        onClick={() => openEditForm(item)}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <span>Edit</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <span>Delete</span>
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
