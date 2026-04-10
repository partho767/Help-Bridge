import { useEffect } from "react";
import { Link } from "wouter";
import { Bell, X, MessageSquare, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type NotificationItem } from "@/hooks/use-message-notifications";

type Props = {
  notifications: NotificationItem[];
  onDismiss: (id: string) => void;
  onDismissAll: () => void;
};

export function NotificationBanner({ notifications, onDismiss, onDismissAll }: Props) {
  // Auto-dismiss each notification after 12 seconds
  useEffect(() => {
    if (notifications.length === 0) return;
    const timers = notifications.map(n =>
      setTimeout(() => onDismiss(n.id), 12000)
    );
    return () => timers.forEach(clearTimeout);
  }, [notifications.map(n => n.id).join(",")]);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-[200] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {notifications.slice(0, 3).map((notif, index) => (
        <div
          key={notif.id}
          className="pointer-events-auto bg-card border border-border rounded-xl shadow-xl overflow-hidden animate-in slide-in-from-right-5 fade-in duration-300"
          style={{ animationDelay: `${index * 60}ms` }}
        >
          {/* Colored top accent bar */}
          <div className="h-1 w-full bg-gradient-to-r from-primary to-primary/50" />

          <div className="p-4">
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className="shrink-0 w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                <MessageSquare className="h-4 w-4 text-primary" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <p className="text-sm font-semibold text-foreground leading-snug truncate">
                    {notif.count > 1
                      ? `${notif.senderName} and others`
                      : notif.senderName}
                  </p>
                  <button
                    onClick={() => onDismiss(notif.id)}
                    className="shrink-0 text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="text-xs text-primary font-medium truncate mb-1">
                  {notif.count > 1 ? `${notif.count} new messages` : "wants to help"} on:
                  <span className="ml-1 text-foreground">{notif.requestTitle}</span>
                </p>

                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3">
                  {notif.preview}
                </p>

                <Link
                  href={`/requests/${notif.requestId}`}
                  onClick={() => onDismiss(notif.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
                >
                  View request
                  <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      {notifications.length > 1 && (
        <div className="pointer-events-auto flex justify-end">
          <button
            onClick={onDismissAll}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 bg-background/80 backdrop-blur rounded-md border border-border"
          >
            Dismiss all ({notifications.length})
          </button>
        </div>
      )}
    </div>
  );
}
