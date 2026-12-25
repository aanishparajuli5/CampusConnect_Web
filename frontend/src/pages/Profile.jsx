import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Check, Shield } from "lucide-react";
import Card from "../components/ui/Card";
import Avatar from "../components/ui/Avatar";
import Chip from "../components/ui/Chip";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { INTEREST_OPTIONS } from "../data/campusData";
import AvatarUploader from "../components/profile/AvatarUploader";

const YEARS = ["1", "2", "3", "4"];
const MAX_BIO = 300;

const ROLE_CAPABILITIES = [
  {
    action: "Browse Events, Discover People & Study Resources",
    student: true,
    admin: true,
  },
  {
    action: "Create, Edit & Delete Groups, Discussions & Uploaded Resources",
    student: true,
    admin: true,
  },
  {
    action: "Create, Edit & Delete Campus Events",
    student: false,
    admin: true,
  },
  {
    action: "Manage Users & Assign Roles (Admin Panel)",
    student: false,
    admin: true,
  },
];

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const role = user?.role?.toLowerCase() || "student";
  const isAdmin = role === "admin";

  const [editing, setEditing] = useState(false);
  const [course, setCourse] = useState(user?.course || "BCA");
  const [year, setYear] = useState(user?.year || "2");
  const [bio, setBio] = useState(user?.bio || "");
  const [interests, setInterests] = useState(
    user?.interests && user.interests.length > 0
      ? user.interests
      : ["Coding", "Football", "Gaming"]
  );
  const [skillsText, setSkillsText] = useState(
    Array.isArray(user?.skills) && user.skills.length > 0
      ? user.skills.join(", ")
      : "React, Figma"
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  function toggleInterest(tag) {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  }

  function handleCancelEdit() {
    setCourse(user?.course || "BCA");
    setYear(user?.year || "2");
    setBio(user?.bio || "");
    setInterests(
      user?.interests && user.interests.length > 0
        ? user.interests
        : ["Coding", "Football", "Gaming"]
    );
    setSkillsText(
      Array.isArray(user?.skills) && user.skills.length > 0
        ? user.skills.join(", ")
        : "React, Figma"
    );
    setEditing(false);
    setError("");
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback("");
    setError("");
    try {
      await updateProfile({
        course,
        year,
        bio,
        interests,
        skills: skillsText,
      });
      setFeedback("Profile updated and saved successfully.");
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const parsedSkills = skillsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const inputClass =
    "min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white px-3 text-sm text-[#181743] outline-none focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20";

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#181743]">My Profile</h1>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            Manage your course, bio, interests, and skills.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {role === "admin" && (
            <Button as={Link} to="/admin" variant="outline" size="sm">
              <Shield className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Admin Panel</span>
            </Button>
          )}
          <Button
            size="sm"
            variant={editing ? "outline" : "primary"}
            onClick={() => (editing ? handleCancelEdit() : setEditing(true))}
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>{editing ? "Cancel Edit" : "Edit Profile"}</span>
          </Button>
        </div>
      </div>

      {feedback && <Alert type="success">{feedback}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      <Card className="space-y-4 p-6">
        <div className="border-b border-[#E5E3F3] pb-3">
          <h2 className="text-base font-bold text-[#181743]">
            Profile Picture
          </h2>
            <p className="mt-0.5 text-xs text-[#5D5C7E]">
              {isAdmin
                ? "Upload an optional personal photo or keep your initials avatar."
                : "Profile picture is required for student accounts. Choose an image to save automatically."}
            </p>
        </div>
        <AvatarUploader />
      </Card>

      <Card className="space-y-6 p-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-[#E5E3F3] pb-5">
          <Avatar
            name={user?.name}
            src={user?.avatar_path}
            colorIndex={0}
            size="lg"
            online
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-[#181743]">{user?.name}</h2>
              <Chip variant={role === "admin" ? "warning" : "default"}>
                {role}
              </Chip>
            </div>
            <p className="mt-0.5 text-xs text-[#5D5C7E]">
              {user?.email}
              {user?.student_id ? ` • ${user.student_id}` : ""}
            </p>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="course"
                  className="text-xs font-semibold text-[#181743]"
                >
                  Course
                </label>
                <input
                  id="course"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="e.g. BCA / BSc CSIT"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="year"
                  className="text-xs font-semibold text-[#181743]"
                >
                  Year
                </label>
                <select
                  id="year"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className={inputClass}
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="bio"
                  className="text-xs font-semibold text-[#181743]"
                >
                  Short bio
                </label>
                <span className="text-[11px] text-[#5D5C7E] tabular-nums">
                  {bio.length}/{MAX_BIO}
                </span>
              </div>
              <textarea
                id="bio"
                rows={3}
                maxLength={MAX_BIO}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell other students a bit about yourself..."
                className="w-full rounded-lg border border-[#DDD9F2] bg-white p-3 text-sm text-[#181743] outline-none focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#181743]">Interests</p>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_OPTIONS.map((tag) => (
                  <Chip
                    key={tag}
                    selected={interests.includes(tag)}
                    onClick={() => toggleInterest(tag)}
                  >
                    {tag}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="skills"
                className="text-xs font-semibold text-[#181743]"
              >
                Skills (comma separated)
              </label>
              <input
                id="skills"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="Python, Figma, React"
                className={inputClass}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCancelEdit}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{saving ? "Saving..." : "Save Profile"}</span>
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-[#5D5C7E]">Course</p>
                <p className="mt-1 text-sm font-bold text-[#181743]">
                  {course || "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#5D5C7E]">Academic Year</p>
                <p className="mt-1 text-sm font-bold text-[#181743]">
                  Year {year || "1"}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#5D5C7E]">Short bio</p>
              <p className="mt-1 text-sm leading-relaxed text-[#181743]">
                {bio || "No bio added yet. Click Edit Profile to write one."}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-[#5D5C7E]">Interests</p>
              <div className="flex flex-wrap gap-1.5">
                {interests.map((tag) => (
                  <Chip key={tag}>{tag}</Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-[#5D5C7E]">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {parsedSkills.length > 0 ? (
                  parsedSkills.map((skill) => (
                    <Chip key={skill} variant="neutral">
                      {skill}
                    </Chip>
                  ))
                ) : (
                  <span className="text-xs text-[#5D5C7E]">No skills listed.</span>
                )}
              </div>
            </div>
          </div>
        )}
      </Card>

      <Card className="space-y-3 p-6">
        <h2 className="text-sm font-bold text-[#181743]">
          Role-Based Access Matrix ({role})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E3F3] font-semibold text-[#5D5C7E] uppercase">
              <tr>
                <th className="py-2 pr-4">Capability</th>
                <th className="px-3 py-2 text-center">Student</th>
                <th className="px-3 py-2 text-center">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E3F3]">
              {ROLE_CAPABILITIES.map((row) => (
                <tr key={row.action}>
                  <td className="py-2.5 pr-4 font-medium text-[#181743]">
                    {row.action}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    {row.student ? "Allowed" : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    {row.admin ? "Allowed" : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
