interface AuditEvent {
  id: string;
  eventType: string;
  eventMessage: string;
  createdAt: string;
}

const EVENT_ICONS: Record<string, string> = {
  lead_created: "📋",
  ai_reply_generated: "🤖",
  ai_reply_failed: "❌",
  admin_edited_reply: "✏️",
  status_changed: "🔄",
  followup_triggered: "📞",
};

const EVENT_COLORS: Record<string, string> = {
  lead_created: "bg-blue-100 text-blue-800",
  ai_reply_generated: "bg-purple-100 text-purple-800",
  ai_reply_failed: "bg-red-100 text-red-800",
  admin_edited_reply: "bg-yellow-100 text-yellow-800",
  status_changed: "bg-gray-100 text-gray-700",
  followup_triggered: "bg-green-100 text-green-800",
};

export default function AuditLog({ events }: { events: AuditEvent[] }) {
  if (!events || events.length === 0) {
    return <p className="text-gray-400 text-sm text-center py-4">No events yet.</p>;
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <div key={event.id} className="flex gap-3">
          <div className="text-lg shrink-0 mt-0.5">{EVENT_ICONS[event.eventType] ?? "📌"}</div>
          <div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${EVENT_COLORS[event.eventType] ?? "bg-gray-100 text-gray-600"}`}>
              {event.eventType.replace(/_/g, " ")}
            </span>
            <p className="text-gray-600 text-xs mt-1">{event.eventMessage}</p>
            <p className="text-gray-400 text-xs mt-0.5">
              {new Date(event.createdAt).toLocaleString("en-IE", {
                day: "numeric", month: "short",
                hour: "2-digit", minute: "2-digit",
              })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
