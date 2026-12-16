import { useState } from "react";
import {
  FileText,
  Link2,
  Download,
  Upload,
  Plus,
  ChevronUp,
} from "lucide-react";
import Card from "../components/ui/Card";
import Chip from "../components/ui/Chip";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { useCampus } from "../hooks/useCampus";

const CATEGORIES = [
  "All",
  "Notes",
  "Projects",
  "Study Material",
  "Links",
  "Tutorials",
];
const UPLOAD_CATEGORIES = CATEGORIES.filter((c) => c !== "All");

export default function Resources() {
  const { user } = useAuth();
  const { resources, addResource } = useCampus();

  const [activeTab, setActiveTab] = useState("All");
  const [uploadOpen, setUploadOpen] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Notes");
  const [fileName, setFileName] = useState("");
  const [link, setLink] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const filtered = resources.filter(
    (item) => activeTab === "All" || item.category === activeTab
  );

  function handleUpload(e) {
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

    const newItem = {
      id: Date.now(),
      title: title.trim(),
      category,
      type: link.trim() && !fileName ? "Link" : "PDF",
      author: user?.name || "Campus Student",
      description: description.trim(),
      link: link.trim(),
    };

    addResource(newItem);
    setTitle("");
    setDescription("");
    setCategory("Notes");
    setFileName("");
    setLink("");
    setNotice(`Uploaded "${newItem.title}" to Student Resources.`);
  }

  function addSampleResource() {
    setError("");
    const sample = {
      id: Date.now(),
      title: "Operating Systems Deadlock Summary",
      category: "Study Material",
      type: "PDF",
      author: user?.name || "Nisha Tamang",
      description: "Banker's algorithm walkthrough and concurrency flashcards.",
      link: "",
    };
    addResource(sample);
    setNotice(`Added sample resource "${sample.title}".`);
  }

  function handleDownload(item) {
    setError("");
    if (item.link) {
      window.open(item.link, "_blank", "noopener,noreferrer");
      return;
    }
    setNotice(`Downloaded "${item.title}" (${item.type}).`);
  }

  const inputClass =
    "min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white px-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20";

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#181743]">
            Student Resources
          </h1>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            Share useful learning materials with other students.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={addSampleResource}>
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Add Sample Resource</span>
          </Button>
          <Button
            size="sm"
            onClick={() => setUploadOpen((prev) => !prev)}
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
      </div>

      {notice && <Alert type="success">{notice}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      {uploadOpen && (
        <Card className="space-y-3 p-5">
          <h2 className="text-sm font-bold text-[#181743]">Upload a resource</h2>
          <form onSubmit={handleUpload} className="space-y-3">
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
                type="file"
                aria-label="Choose file"
                onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
                className="flex min-h-10 w-full items-center rounded-lg border border-[#DDD9F2] bg-white px-3 py-1.5 text-xs text-[#5D5C7E] file:mr-3 file:rounded file:border file:border-[#DDD9F2] file:bg-[#F4F3FC] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#181743]"
              />
            </div>
            <input
              type="url"
              aria-label="Optional resource link"
              placeholder="...or paste a link (optional)"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className={inputClass}
            />
            <div>
              <Button type="submit" size="sm">
                <Upload className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Upload</span>
              </Button>
            </div>
          </form>
        </Card>
      )}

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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const isLink = item.type === "Link";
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

              <div className="mt-4">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDownload(item)}
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>{isLink ? "Open Link" : "Download"}</span>
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
