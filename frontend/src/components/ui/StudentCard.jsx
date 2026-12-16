import { Check, Clock, UserPlus } from "lucide-react";
import Card from "./Card";
import Avatar from "./Avatar";
import Chip from "./Chip";
import Button from "./Button";

export default function StudentCard({
  student,
  connectionStatus = "none",
  onConnect,
  onViewProfile,
}) {
  const { name, course, year, online, colorIndex, interests, shared, match } =
    student;

  function renderConnectButton() {
    if (connectionStatus === "connected") {
      return (
        <Button size="sm" variant="outline" onClick={onConnect}>
          <Check className="h-3.5 w-3.5 text-[#15803D]" strokeWidth={2} />
          <span>Connected</span>
        </Button>
      );
    }
    if (connectionStatus === "pending") {
      return (
        <Button size="sm" variant="outline" onClick={onConnect}>
          <Clock className="h-3.5 w-3.5 text-[#B45309]" strokeWidth={2} />
          <span>Pending</span>
        </Button>
      );
    }
    return (
      <Button size="sm" onClick={onConnect}>
        <UserPlus className="h-3.5 w-3.5" strokeWidth={2} />
        <span>Connect</span>
      </Button>
    );
  }

  return (
    <Card hoverable className="flex flex-col justify-between p-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar name={name} colorIndex={colorIndex} online={online} />
            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-bold text-[#181743]">
                {name}
              </h3>
              <p className="text-xs text-[#5D5C7E]">
                {course} • Year {year}
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-full bg-[#5948DC] px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
            {match}% Match
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F0EFFD]">
          <div
            className="h-full rounded-full bg-[#5948DC] transition-all duration-300"
            style={{ width: `${match}%` }}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {interests.map((tag) => (
            <Chip key={tag}>{tag}</Chip>
          ))}
        </div>

        <div className="min-h-10">
          {shared.length > 0 ? (
            <>
              <p className="text-[11px] font-medium text-[#5D5C7E]">
                You both like:
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {shared.map((tag) => (
                  <Chip key={tag} variant="success">
                    <Check className="h-3 w-3" strokeWidth={2.2} />
                    <span>{tag}</span>
                  </Chip>
                ))}
              </div>
            </>
          ) : (
            <p className="text-[11px] text-[#5D5C7E]">
              No shared interests yet.
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button size="sm" variant="outline" onClick={onViewProfile}>
          View Profile
        </Button>
        {renderConnectButton()}
      </div>
    </Card>
  );
}
