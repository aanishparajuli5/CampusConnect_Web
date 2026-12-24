import { Bell, CheckCheck } from "lucide-react";
import Card from "../components/ui/Card";
import Chip from "../components/ui/Chip";
import Button from "../components/ui/Button";
import { useCampus } from "../hooks/useCampus";

export default function Notifications() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCampus();

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#181743]">Notifications</h1>
          <p className="mt-1 text-xs text-[#5D5C7E]">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}.`
              : "All caught up."}
          </p>
        </div>

        <Button
          size="sm"
          variant="outline"
          disabled={unreadCount === 0}
          onClick={markAllNotificationsRead}
        >
          <CheckCheck className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Mark all as read</span>
        </Button>
      </div>

      <Card className="divide-y divide-[#E5E3F3] overflow-hidden p-0">
        {notifications.map((item) => (
          <div
            key={item.id}
            className={`flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
              item.unread ? "bg-[#F0EFFD]/60" : "bg-white"
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  item.unread
                    ? "bg-[#5948DC] text-white"
                    : "bg-[#F4F3FC] text-[#5D5C7E]"
                }`}
              >
                <Bell className="h-4 w-4" strokeWidth={1.8} />
              </span>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {item.unread && (
                    <span
                      aria-label="Unread"
                      className="h-2 w-2 rounded-full bg-[#E11D48]"
                    />
                  )}
                  <p className="text-sm font-bold text-[#181743]">
                    {item.title}
                  </p>
                  <Chip variant={item.unread ? "default" : "neutral"}>
                    {item.category}
                  </Chip>
                </div>
                <p className="text-xs text-[#5D5C7E]">{item.detail}</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
              <span className="text-[11px] text-[#5D5C7E] tabular-nums">
                {item.time}
              </span>
              <button
                type="button"
                onClick={() => markNotificationRead(item.id)}
                className="text-xs font-semibold text-[#5948DC] hover:text-[#4A39C9]"
              >
                {item.unread ? "Mark read" : "Mark unread"}
              </button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
