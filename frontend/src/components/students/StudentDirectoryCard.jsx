import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import Card from "../ui/Card";
import Avatar from "../ui/Avatar";
import Chip from "../ui/Chip";
import Button from "../ui/Button";

export default function StudentDirectoryCard({
  student,
  canManage,
  onEdit,
  onDelete,
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <Card hoverable className="flex flex-col justify-between p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={student.name} colorIndex={student.id} />
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[#181743]">
              {student.name}
            </h2>
            <p className="mt-0.5 text-xs text-[#5D5C7E]">#{student.id}</p>
          </div>
        </div>
        <Chip>{student.course}</Chip>
      </div>

      {canManage && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E5E3F3] pt-3">
          {confirming ? (
            <>
              <Button
                size="sm"
                variant="danger"
                onClick={() => onDelete(student)}
              >
                Yes, delete
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setConfirming(false)}
              >
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onEdit(student)}
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>Edit</span>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirming(true)}
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>Delete</span>
              </Button>
            </>
          )}
        </div>
      )}
    </Card>
  );
}
