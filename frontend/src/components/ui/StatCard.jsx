import Card from "./Card";

export default function StatCard({ label, value, hint, Icon }) {
  return (
    <Card className="flex items-start justify-between gap-3 p-4">
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-medium text-[#5D5C7E]">{label}</p>
        <p className="truncate font-display text-xl font-bold text-[#181743] tabular-nums">
          {value}
        </p>
        {hint && <p className="text-[11px] text-[#5D5C7E]">{hint}</p>}
      </div>
      {Icon && (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0EFFD] text-[#5948DC]">
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </span>
      )}
    </Card>
  );
}
