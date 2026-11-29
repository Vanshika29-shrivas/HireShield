"use client";

import { useState, useRef, useEffect } from "react";
import { Bell, ShieldCheck, KeyRound, Flag, UserCheck, Building2, X } from "lucide-react";

interface DemoNotification {
  id: number;
  type: "verification" | "consent" | "fraud" | "account";
  icon: React.ReactNode;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const DEMO_NOTIFICATIONS: DemoNotification[] = [
  {
    id: 1,
    type: "verification",
    icon: <ShieldCheck className="w-4 h-4" style={{ color: "var(--green)" }} />,
    title: "Offer verified as genuine",
    body: "Offer ref OFFER-2026-0041 matched the original archive with no anomalies detected.",
    time: "2 min ago",
    read: false,
  },
  {
    id: 2,
    type: "consent",
    icon: <KeyRound className="w-4 h-4" style={{ color: "var(--blue)" }} />,
    title: "Consent request received",
    body: "TechNova Hiring Co. has requested access to your compensation record (June 2026 offer).",
    time: "14 min ago",
    read: false,
  },
  {
    id: 3,
    type: "fraud",
    icon: <Flag className="w-4 h-4" style={{ color: "var(--amber)" }} />,
    title: "Fraud report under review",
    body: "Report #FR-2026-009 has been escalated to a senior investigator.",
    time: "1 h ago",
    read: false,
  },
  {
    id: 4,
    type: "account",
    icon: <UserCheck className="w-4 h-4" style={{ color: "var(--green)" }} />,
    title: "HR account approved",
    body: "Your account was approved by Acme Corp Ltd. You may now access the HR dashboard.",
    time: "3 h ago",
    read: true,
  },
  {
    id: 5,
    type: "account",
    icon: <Building2 className="w-4 h-4" style={{ color: "var(--blue)" }} />,
    title: "Company passkey issued",
    body: "Platform Admin has issued a passkey for Acme Corp Ltd. Store it securely.",
    time: "Yesterday",
    read: true,
  },
];

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);
  const ref = useRef<HTMLDivElement>(null);

  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function dismiss(id: number) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label={`Notifications — ${unread} unread`}
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 36,
          height: 36,
          borderRadius: 8,
          border: "1px solid var(--line)",
          background: "var(--paper)",
          cursor: "pointer",
          color: "var(--ink)",
        }}
      >
        <Bell className="w-[18px] h-[18px]" />
        {unread > 0 && (
          <span
            style={{
              position: "absolute",
              top: -4,
              right: -4,
              background: "var(--red)",
              color: "#fff",
              fontSize: 10,
              fontWeight: 700,
              lineHeight: 1,
              minWidth: 16,
              height: 16,
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 3px",
              fontFamily: "var(--bd)",
            }}
          >
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            right: 0,
            width: 360,
            maxHeight: 480,
            overflowY: "auto",
            background: "var(--paper)",
            border: "1px solid var(--line)",
            borderRadius: 10,
            boxShadow: "0 4px 20px rgba(20,36,58,0.12)",
            zIndex: 200,
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 16px 10px",
              borderBottom: "1px solid var(--line)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--bd)",
                fontWeight: 600,
                fontSize: "var(--sm)",
                color: "var(--ink)",
              }}
            >
              Notifications
            </span>
            {unread > 0 && (
              <button
                onClick={markAllRead}
                style={{
                  fontSize: "var(--xs)",
                  color: "var(--blue)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "var(--bd)",
                }}
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Demo label */}
          <div
            style={{
              padding: "6px 16px",
              background: "var(--sand)",
              borderBottom: "1px solid var(--line)",
              fontSize: "var(--xs)",
              color: "var(--amber)",
              fontFamily: "var(--bd)",
              fontWeight: 500,
            }}
          >
            Prototype Demonstration Data — not real notifications
          </div>

          {/* Notification list */}
          {notifications.length === 0 ? (
            <div
              style={{
                padding: "32px 16px",
                textAlign: "center",
                color: "var(--mute)",
                fontSize: "var(--sm)",
                fontFamily: "var(--bd)",
              }}
            >
              All caught up!
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                style={{
                  display: "flex",
                  gap: 12,
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--line)",
                  background: n.read ? "var(--paper)" : "var(--tint)",
                  alignItems: "flex-start",
                }}
              >
                <div
                  style={{
                    flexShrink: 0,
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    border: "1px solid var(--line)",
                    background: "var(--paper)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 2,
                  }}
                >
                  {n.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      marginBottom: 2,
                    }}
                  >
                    {!n.read && (
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: "var(--blue)",
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <span
                      style={{
                        fontFamily: "var(--bd)",
                        fontWeight: 600,
                        fontSize: "var(--sm)",
                        color: "var(--ink)",
                      }}
                    >
                      {n.title}
                    </span>
                  </div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "var(--xs)",
                      color: "var(--mute)",
                      lineHeight: 1.5,
                      fontFamily: "var(--bd)",
                    }}
                  >
                    {n.body}
                  </p>
                  <span
                    style={{
                      display: "block",
                      marginTop: 4,
                      fontSize: "var(--xs)",
                      color: "var(--mute)",
                      fontFamily: "var(--bd)",
                    }}
                  >
                    {n.time}
                  </span>
                </div>
                <button
                  onClick={() => dismiss(n.id)}
                  aria-label="Dismiss"
                  style={{
                    flexShrink: 0,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--mute)",
                    padding: 2,
                    marginTop: 2,
                  }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}

          {/* Footer */}
          <div
            style={{
              padding: "10px 16px",
              textAlign: "center",
            }}
          >
            <a
              href="/dashboard/notifications"
              style={{
                fontSize: "var(--xs)",
                color: "var(--blue)",
                fontFamily: "var(--bd)",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              View all notifications →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
