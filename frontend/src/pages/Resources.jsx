import { useEffect, useState } from "react";
import {
  FileText,
  Link2,
  Download,
  Upload,
  Pencil,
  Trash2,
  Search,
  ChevronUp,
} from "lucide-react";
import Card from "../components/ui/Card";
import Chip from "../components/ui/Chip";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";
import { SAMPLE_RESOURCES } from "../data/campusData";
import {
  createResource,
  deleteResource,
  fetchResources,
  resourceFileUrl,
  updateResource,
} from "../api/resources";

const CATEGORIES = [
  "All",
  "Notes",
  "Projects",
  "Study Material",
  "Links",
  "Tutorials",
];
const UPLOAD_CATEGORIES = CATEGORIES.filter((c) => c !== "All");
const MAX_PDF_BYTES = 5 * 1024 * 1024;

export default function Resources() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [resources, setResources] = useState(SAMPLE_RESOURCES);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [uploadOpen, setUploadOpen] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Notes");
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [link, setLink] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchResources({ category: activeTab, search: debouncedSearch })
      .then((data) => {
        if (!active) return;
        setResources(data.resources || []);
        setError("");
      })
      .catch(() => {
        if (!active) return;
        const q = debouncedSearch.trim().toLowerCase();
        setResources(
          SAMPLE_RESOURCES.filter((item) => {
            const matchesTab =
              activeTab === "All" || item.category === activeTab;
            const matchesSearch =
              !q ||
              item.title.toLowerCase().includes(q) ||
              item.description.toLowerCase().includes(q) ||
              item.author.toLowerCase().includes(q);
            return matchesTab && matchesSearch;
          })
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeTab, debouncedSearch]);

  function resetForm() {
    setEditingItem(null);
    setTitle("");
    setDescription("");
    setCategory("Notes");
    setFile(null);
    setFileKey((k) => k + 1);
    setLink("");
  }

  function startEdit(item) {
    setError("");
    setNotice("");
    setEditingItem(item);
    setTitle(item.title || "");
    setDescription(item.description || "");
    setCategory(item.category || "Notes");
    setLink(item.link || "");
    setFile(null);
    setFileKey((k) => k + 1);
    setUploadOpen(true);
  }

  function handleFileChange(e) {
    const chosen = e.target.files?.[0];
    setError("");
    if (!chosen) {
      setFile(null);
      return;
    }
    if (chosen.type !== "application/pdf") {
      setFile(null);
      setFileKey((k) => k + 1);
      setError("Only PDF files are allowed.");
      return;
    }
    if (chosen.size > MAX_PDF_BYTES) {
      setFile(null);
      setFileKey((k) => k + 1);
      setError("PDF file must be smaller than 5 MB.");
      return;
    }
    setFile(chosen);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (title.trim().length < 2) {
      setError("Please enter a resource title (at least 2 characters).");
      return;
    }
    if (description.trim().length < 4) {
      setError("Please enter a short description.");
      return;
    }
    if (!editingItem && !file && !link.trim()) {
      setError("Please choose a PDF file or paste a resource link.");
      return;
    }
    if (editingItem && !editingItem.has_file && !file && !link.trim()) {
      setError("Please attach a PDF file or provide a resource link.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("category", category);
    if (file) {
      formData.append("file", file);
    }
    formData.append("link", link.trim());

    setSubmitting(true);
    try {
      if (editingItem) {
        const data = await updateResource(editingItem.id, formData);
        if (data?.resource) {
          setResources((prev) =>
            prev.map((r) => (r.id === editingItem.id ? data.resource : r))
          );
        }
        setNotice(`Updated "${data?.resource?.title || title.trim()}".`);
        resetForm();
      } else {
        const data = await createResource(formData);
        if (data?.resource) {
          setResources((prev) => [data.resource, ...prev]);
        }
        setNotice("Resource uploaded to PostgreSQL.");
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(item) {
    setError("");
    setNotice("");
    try {
      await deleteResource(item.id);
      setResources((prev) => prev.filter((r) => r.id !== item.id));
      if (editingItem?.id === item.id) resetForm();
      setNotice(`Removed "${item.title}".`);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleOpenResource(item) {
    setError("");
    if (item.has_file) {
      window.open(resourceFileUrl(item.id), "_blank", "noopener,noreferrer");
      return;
    }
    if (item.link) {
      window.open(item.link, "_blank", "noopener,noreferrer");
      return;
    }
    setNotice(
      `"${item.title}" is a starter summary entry (no PDF attached yet).`
    );
  }

  const inputClass =
    "min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white px-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20";

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#181743]">
            Student Resources
          </h1>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            Upload verified PDF study notes (up to 5 MB) or share helpful links.
            Owners and admins can edit or remove entries.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            if (uploadOpen && editingItem) resetForm();
            setUploadOpen((prev) => !prev);
          }}
          aria-expanded={uploadOpen}
        >
          {uploadOpen ? (
            <ChevronUp className="h-3.5 w-3.5" strokeWidth={2} />
          ) : (
            <Upload className="h-3.5 w-3.5" strokeWidth={2} />
          )}
          <span>{uploadOpen ? "Hide Upload" : "Upload Resource"}</span>
        </Button>
      </div>

      {notice && <Alert type="success">{notice}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      {uploadOpen && (
        <Card className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#181743]">
              {editingItem
                ? `Edit Resource: ${editingItem.title}`
                : "Upload a resource"}
            </h2>
            {editingItem && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-[#5D5C7E] hover:text-[#181743]"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              aria-label="Resource title"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
            <textarea
              rows={2}
              aria-label="Resource description"
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[#DDD9F2] bg-white p-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                aria-label="Resource category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                {UPLOAD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                key={fileKey}
                type="file"
                accept="application/pdf"
                aria-label="Choose PDF file"
                onChange={handleFileChange}
                className="flex min-h-10 w-full items-center rounded-lg border border-[#DDD9F2] bg-white px-3 py-1.5 text-xs text-[#5D5C7E] file:mr-3 file:rounded file:border file:border-[#DDD9F2] file:bg-[#F4F3FC] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#181743]"
              />
            </div>
            <input
              type="url"
              aria-label="Optional resource link"
              placeholder="...or paste a link (https://...)"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className={inputClass}
            />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm" disabled={submitting}>
                <Upload className="h-3.5 w-3.5" strokeWidth={2} />
                <span>
                  {submitting
                    ? "Saving..."
                    : editingItem
                      ? "Save Changes"
                      : "Upload"}
                </span>
              </Button>
              {editingItem && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5D5C7E]"
            strokeWidth={1.8}
          />
          <input
            type="search"
            aria-label="Search resources"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resources by title or author..."
            className="min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white pr-4 pl-10 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((tab) => (
            <Chip
              key={tab}
              selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </Chip>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="py-10 text-center text-sm text-[#5D5C7E]">
          Loading study resources...
        </Card>
      ) : resources.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="font-bold text-[#181743]">No resources found</p>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            Try clearing your search or upload the first study guide above.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {resources.map((item) => {
            const isLink = item.type === "Link" && !item.has_file;
            const canManage =
              isAdmin || (item.created_by && item.created_by === user?.id);

            return (
              <Card
                key={item.id}
                hoverable
                className="flex flex-col justify-between p-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F0EFFD] text-[#5948DC]">
                        {isLink ? (
                          <Link2 className="h-3.5 w-3.5" strokeWidth={2} />
                        ) : (
                          <FileText className="h-3.5 w-3.5" strokeWidth={2} />
                        )}
                      </span>
                      <h3 className="text-[15px] font-bold text-[#181743]">
                        {item.title}
                      </h3>
                    </div>
                    <Chip>{item.type}</Chip>
                  </div>

                  <p className="text-[11px] font-medium text-[#5D5C7E]">
                    {item.category} • by {item.author}
                  </p>
                  <p className="text-xs leading-relaxed text-[#5D5C7E]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenResource(item)}
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>
                      {isLink
                        ? "Open Link"
                        : item.has_file
                          ? "Open PDF"
                          : "Preview"}
                    </span>
                  </Button>

                  {canManage && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`Edit ${item.title}`}
                        onClick={() => startEdit(item)}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => handleDelete(item)}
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
    </div>
  );
}
