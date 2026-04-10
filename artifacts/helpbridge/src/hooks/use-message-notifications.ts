import { useEffect, useRef, useState } from "react";
import { useGetUserInbox } from "@workspace/api-client-react";
import { useCurrentUser } from "@/contexts/user-context";

const STORAGE_KEY = "helpbridge_seen_msg_ids";
const POLL_INTERVAL = 8000;

export type NotificationItem = {
  id: string;
  requestId: number;
  requestTitle: string;
  senderName: string;
  preview: string;
  count: number;
  timestamp: string;
};

function getSeenIds(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as number[]);
  } catch {
    return new Set();
  }
}

function saveSeenIds(ids: Set<number>) {
  const arr = Array.from(ids).slice(-500);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

export function useMessageNotifications() {
  const { currentUserId } = useCurrentUser();
  const initializedRef = useRef(false);
  const seenIdsRef = useRef<Set<number>>(getSeenIds());
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const { data: inboxMessages } = useGetUserInbox(
    currentUserId!,
    undefined,
    {
      query: {
        enabled: !!currentUserId,
        refetchInterval: POLL_INTERVAL,
      },
    }
  );

  useEffect(() => {
    if (!inboxMessages || inboxMessages.length === 0) return;

    // On first data load, mark all existing messages as seen without notifying
    if (!initializedRef.current) {
      initializedRef.current = true;
      const seen = seenIdsRef.current;
      for (const msg of inboxMessages) seen.add(msg.id);
      saveSeenIds(seen);
      return;
    }

    const seen = seenIdsRef.current;
    const newMessages = inboxMessages.filter(msg => !seen.has(msg.id));
    if (newMessages.length === 0) return;

    for (const msg of newMessages) seen.add(msg.id);
    saveSeenIds(seen);

    // Group by request
    const byRequest = new Map<number, typeof newMessages>();
    for (const msg of newMessages) {
      const existing = byRequest.get(msg.helpRequestId) ?? [];
      existing.push(msg);
      byRequest.set(msg.helpRequestId, existing);
    }

    const newNotifications: NotificationItem[] = [];
    for (const [requestId, msgs] of byRequest.entries()) {
      const latest = msgs[0];
      const count = msgs.length;
      const preview = latest.content.length > 90
        ? latest.content.slice(0, 90) + "..."
        : latest.content;

      newNotifications.push({
        id: `${requestId}-${latest.id}`,
        requestId,
        requestTitle: latest.helpRequestTitle,
        senderName: latest.senderName,
        preview,
        count,
        timestamp: latest.createdAt,
      });
    }

    if (newNotifications.length > 0) {
      setNotifications(prev => [...newNotifications, ...prev].slice(0, 5));
    }
  }, [inboxMessages]);

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const dismissAll = () => setNotifications([]);

  return { notifications, dismissNotification, dismissAll };
}
