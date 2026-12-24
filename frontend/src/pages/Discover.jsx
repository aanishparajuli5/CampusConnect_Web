import { useState } from "react";
import { Search, Users } from "lucide-react";
import Card from "../components/ui/Card";
import StudentCard from "../components/ui/StudentCard";
import Modal from "../components/ui/Modal";
import Avatar from "../components/ui/Avatar";
import Chip from "../components/ui/Chip";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { useCampus } from "../hooks/useCampus";
import { INTEREST_OPTIONS, SAMPLE_STUDENTS } from "../data/campusData";

const COURSES = ["All courses", "BCA", "BSc CSIT", "BBA", "BE Civil"];
const YEARS = ["Any year", "1", "2", "3", "4"];
const MATCH_OPTIONS = [
  { label: "Any match %", value: 0 },
  { label: "20%+ match", value: 20 },
  { label: "50%+ match", value: 50 },
  { label: "75%+ match", value: 75 },
];

export default function Discover() {
  const { user } = useAuth();
  const { connections, toggleConnection } = useCampus();
  const userInterests =
    user?.interests && user.interests.length > 0
      ? user.interests
      : ["Coding", "Football", "Gaming"];

  const [search, setSearch] = useState("");
  const [interestFilter, setInterestFilter] = useState("All interests");
  const [courseFilter, setCourseFilter] = useState("All courses");
  const [yearFilter, setYearFilter] = useState("Any year");
  const [minMatch, setMinMatch] = useState(0);
  const [commonOnly, setCommonOnly] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const enriched = SAMPLE_STUDENTS.map((student) => {
    const shared = student.interests.filter((tag) =>
      userInterests.includes(tag)
    );
    const total = new Set([...student.interests, ...userInterests]).size || 1;
    const match = Math.max(5, Math.round((shared.length / total) * 100));
    return { ...student, shared, match };
  });

  const filtered = enriched.filter((student) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      student.name.toLowerCase().includes(q) ||
      student.course.toLowerCase().includes(q) ||
      student.interests.some((i) => i.toLowerCase().includes(q)) ||
      student.skills.some((s) => s.toLowerCase().includes(q));

    const matchesInterest =
      interestFilter === "All interests" ||
      student.interests.includes(interestFilter);
    const matchesCourse =
      courseFilter === "All courses" || student.course === courseFilter;
    const matchesYear = yearFilter === "Any year" || student.year === yearFilter;
    const matchesMin = student.match >= minMatch;
    const matchesCommon = !commonOnly || student.shared.length > 0;

    return (
      matchesSearch &&
      matchesInterest &&
      matchesCourse &&
      matchesYear &&
      matchesMin &&
      matchesCommon
    );
  });

  function resetFilters() {
    setSearch("");
    setInterestFilter("All interests");
    setCourseFilter("All courses");
    setYearFilter("Any year");
    setMinMatch(0);
    setCommonOnly(false);
  }

  const selectClass =
    "min-h-9 rounded-lg border border-[#DDD9F2] bg-white px-3 text-xs font-medium text-[#181743] outline-none focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20";

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#181743]">Discover People</h1>
        <p className="mt-1 text-xs text-[#5D5C7E]">
          Find students who share your interests, skills, course or goals.
        </p>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5D5C7E]"
            strokeWidth={1.8}
          />
          <input
            type="search"
            aria-label="Search students"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, interest, skill or course..."
            className="min-h-10 w-full rounded-lg border border-[#DDD9F2] bg-white pr-4 pl-10 text-sm text-[#181743] outline-none placeholder:text-[#5D5C7E]/75 focus:border-[#5948DC] focus:ring-2 focus:ring-[#5948DC]/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by interest"
            value={interestFilter}
            onChange={(e) => setInterestFilter(e.target.value)}
            className={selectClass}
          >
            <option>All interests</option>
            {INTEREST_OPTIONS.map((tag) => (
              <option key={tag}>{tag}</option>
            ))}
          </select>

          <select
            aria-label="Filter by course"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className={selectClass}
          >
            {COURSES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <select
            aria-label="Filter by year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className={selectClass}
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y === "Any year" ? y : `Year ${y}`}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by match percentage"
            value={minMatch}
            onChange={(e) => setMinMatch(Number(e.target.value))}
            className={selectClass}
          >
            {MATCH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <label className="ml-1 flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#5D5C7E]">
            <input
              type="checkbox"
              checked={commonOnly}
              onChange={(e) => setCommonOnly(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#5948DC]"
            />
            Common interests
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center py-12 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F0EFFD] text-[#5948DC]">
            <Users className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <h2 className="mt-3 text-base font-bold text-[#181743]">
            No matching students found
          </h2>
          <p className="mt-1 max-w-sm text-xs text-[#5D5C7E]">
            No peers matched your current filters. Clear filters to browse all
            students across campus.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={resetFilters}
            className="mt-4"
          >
            Reset filters
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              connectionStatus={connections[student.id] || "none"}
              onConnect={() => toggleConnection(student.id)}
              onViewProfile={() => setSelectedStudent(student)}
            />
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name || "Student Profile"}
      >
        {selectedStudent && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar
                name={selectedStudent.name}
                colorIndex={selectedStudent.colorIndex}
                size="lg"
                online={selectedStudent.online}
              />
              <div>
                <p className="text-sm font-bold text-[#181743]">
                  {selectedStudent.course} • Year {selectedStudent.year}
                </p>
                <p className="text-xs text-[#5D5C7E]">
                  {selectedStudent.studentId} • {selectedStudent.match}% Match
                </p>
              </div>
            </div>

            <p className="text-sm text-[#5D5C7E]">{selectedStudent.bio}</p>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-[#181743]">
                Goals
              </p>
              <p className="text-xs text-[#5D5C7E]">{selectedStudent.goals}</p>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-[#181743]">
                Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedStudent.skills.map((skill) => (
                  <Chip key={skill} variant="neutral">
                    {skill}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedStudent(null)}
              >
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  toggleConnection(selectedStudent.id);
                  setSelectedStudent(null);
                }}
              >
                {connections[selectedStudent.id] === "connected"
                  ? "Connected"
                  : connections[selectedStudent.id] === "pending"
                    ? "Confirm Connection"
                    : "Connect"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
