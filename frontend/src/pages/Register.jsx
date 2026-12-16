import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import Logo from "../components/ui/Logo";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Chip from "../components/ui/Chip";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/validators";
import { INTEREST_OPTIONS } from "../data/campusData";

const YEARS = ["1", "2", "3", "4"];
const MAX_BIO = 300;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    studentId: "",
    email: "",
    password: "",
    confirmPassword: "",
    course: "",
    year: "1",
    bio: "",
    skills: "",
  });
  const [interests, setInterests] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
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

  function toggleInterest(tag) {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRegister(form);
    if (!acceptedTerms) {
      nextErrors.terms = "You must agree to the Terms and Conditions";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        studentId: form.studentId.trim(),
        email: form.email.trim(),
        password: form.password,
        course: form.course.trim(),
        year: form.year,
        bio: form.bio.trim(),
        interests,
        skills: form.skills,
      });
      navigate("/login", { state: { registered: true } });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white px-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-start justify-center bg-[#F4F3FC] px-4 py-8 sm:items-center sm:py-10">
      <div className="w-full max-w-lg rounded-xl border border-[#E5E3F3] bg-white p-6 shadow-[0_1px_3px_rgba(33,31,96,0.05)] sm:p-7">
        <div className="mb-3">
          <Logo />
        </div>
        <h1 className="text-2xl font-bold text-[#181743]">Create Account</h1>
        <p className="mt-1 text-xs text-[#5D5C7E]">
          Choose your interests so we can help you discover people you may
          connect with.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-5 flex flex-col gap-3"
        >
          <Alert>{serverError}</Alert>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <input
                name="name"
                aria-label="Full Name"
                placeholder="Full Name"
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                className={`${inputClass} ${errors.name ? "border-red-500" : ""}`}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600">{errors.name}</p>
              )}
            </div>
            <div>
              <input
                name="studentId"
                aria-label="Student ID"
                placeholder="Student ID"
                value={form.studentId}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <input
              name="email"
              type="email"
              aria-label="Email"
              placeholder="Email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              className={`${inputClass} ${errors.email ? "border-red-500" : ""}`}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email}</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  aria-label="Password"
                  placeholder="Password (8+ characters)"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  className={`${inputClass} pr-10 ${
                    errors.password ? "border-red-500" : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#5D5C7E] hover:text-[#181743]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.8} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.8} />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password}</p>
              )}
            </div>

            <div>
              <div className="relative">
                <input
                  name="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  aria-label="Confirm Password"
                  placeholder="Confirm Password"
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  className={`${inputClass} pr-10 ${
                    errors.confirmPassword ? "border-red-500" : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={
                    showConfirm
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#5D5C7E] hover:text-[#181743]"
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.8} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.8} />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              name="course"
              aria-label="Course"
              placeholder="Course (e.g. BCA)"
              value={form.course}
              onChange={handleChange}
              className={inputClass}
            />
            <select
              name="year"
              aria-label="Academic Year"
              value={form.year}
              onChange={handleChange}
              className={inputClass}
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  Year {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <textarea
              name="bio"
              rows={2}
              maxLength={MAX_BIO}
              aria-label="Short bio"
              placeholder="Short bio"
              value={form.bio}
              onChange={handleChange}
              className="w-full rounded-lg border border-[#DDD9F2] bg-white p-3 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
            />
            <p className="mt-0.5 text-right text-[11px] text-[#5D5C7E] tabular-nums">
              {form.bio.length}/{MAX_BIO}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#181743]">Interests</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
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

          <input
            name="skills"
            aria-label="Skills"
            placeholder="Skills, separated by commas (e.g. Python, Figma)"
            value={form.skills}
            onChange={handleChange}
            className={inputClass}
          />

          <div>
            <label className="flex items-start gap-2 text-xs text-[#5D5C7E]">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  if (errors.terms) {
                    setErrors((prev) => ({ ...prev, terms: "" }));
                  }
                }}
                className="mt-0.5 h-4 w-4 accent-[#5948DC]"
              />
              <span>
                I agree to the{" "}
                <Link
                  to="/terms"
                  className="font-semibold text-[#5948DC] hover:underline"
                >
                  Terms and Conditions
                </Link>
              </span>
            </label>
            {errors.terms && (
              <p className="mt-1 text-xs text-red-600">{errors.terms}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-[#5D5C7E]">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#5948DC] hover:text-[#4A39C9]"
          >
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
