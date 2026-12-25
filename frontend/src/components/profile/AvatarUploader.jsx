import { useEffect, useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { useAuth } from "../../hooks/useAuth";
import { removeAvatar, uploadAvatar } from "../../api/profile";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024;

export default function AvatarUploader() {
  const { user, updateUser } = useAuth();
  const isAdmin = user?.role === "admin";
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [inputKey, setInputKey] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function clearFile() {
    setFile(null);
    setPreview("");
  }

  async function performUpload(chosenFile) {
    if (!chosenFile) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const form = new FormData();
      form.append("avatar", chosenFile);
      const data = await uploadAvatar(form);
      updateUser(data.user);
      clearFile();
      setInputKey((k) => k + 1);
      setNotice("Profile picture updated and saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleChoose(e) {
    const chosen = e.target.files?.[0];
    setError("");
    setNotice("");

    if (!chosen) {
      clearFile();
      return;
    }

    if (!ALLOWED_TYPES.includes(chosen.type)) {
      clearFile();
      setInputKey((k) => k + 1);
      setError("Choose a JPG, PNG or WebP image.");
      return;
    }

    if (chosen.size > MAX_SIZE) {
      clearFile();
      setInputKey((k) => k + 1);
      setError("The image must be smaller than 2 MB.");
      return;
    }

    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
    await performUpload(chosen);
  }

  async function handleRemove() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const data = await removeAvatar();
      updateUser(data.user);
      clearFile();
      setNotice("Profile picture removed.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {notice && <Alert type="success">{notice}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        {preview ? (
          <img
            src={preview}
            alt="Preview of chosen profile picture"
            className="h-20 w-20 shrink-0 rounded-full object-cover ring-2 ring-[#5948DC]"
          />
        ) : (
          <Avatar
            name={user?.name}
            src={user?.avatar_path}
            size="xl"
            online
          />
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <input
            key={inputKey}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChoose}
            disabled={busy}
            aria-label="Choose a profile picture"
            className="w-full text-xs text-[#5D5C7E] file:mr-3 file:min-h-9 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#5948DC] file:px-3.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#4A39C9] disabled:opacity-60"
          />
          <p className="text-[11px] text-[#5D5C7E]">
            {busy
              ? "Uploading profile picture..."
              : `Selecting an image saves automatically. JPG, PNG or WebP up to 2 MB. ${
                  isAdmin
                    ? "Optional for admin accounts."
                    : "Required for student accounts (you can replace it anytime)."
                }`}
          </p>
        </div>
      </div>

      {(file || (isAdmin && user?.avatar_path)) && (
        <div className="flex flex-wrap gap-2">
          {file && (
            <Button
              size="sm"
              onClick={() => performUpload(file)}
              disabled={busy}
            >
              <Upload className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{busy ? "Uploading..." : "Retry Upload"}</span>
            </Button>
          )}

          {isAdmin && user?.avatar_path && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleRemove}
              disabled={busy}
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Remove Picture</span>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
