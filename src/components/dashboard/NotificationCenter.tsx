"use client";

import { useState } from "react";
import {
  ShieldCheck,
  KeyRound,
  Flag,
  UserCheck,
  Bell,
  Mail,
  MessageSquare,
  ToggleLeft as Toggle,
} from "lucide-react";

type TabKey = "all" | "verification" | "consent" | "fraud" | "account";
type Category = "verification" | "consent" | "fraud" | "account";

interface NotifItem {
  id: number;
  type: Category;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const ALL_NOTIFICATIONS: NotifItem[] = [
  {
    id: 1,
    type: "verification",
    title: "Offer verified as genuine",
    body: "Offer ref OFFER-2026-0041 matched the original archive. No anomalies detected. Verification certificate available.",
    time: "2026-11-29 · 09:12",
    read: false,
  },
  {
    id: 2,
    type: "verification",
    title: "Duplicate document detected",
    body: "Offer ref OFFER-2026-0033 shares the same SHA-256 hash as a previously archived document from TechNova Pvt. Ltd.",
    time: "2026-11-28 · 15:44",
    read: true,
  },
  {
    id: 3,
    type: "consent",
    title: "Consent request received",
    body: "TechNova Hiring Co. (HR: Priya Nair) has requested access to your June 2026 compensation record. Requires your approval.",
    time: "2026-11-29 · 10:03",
    read: false,
  },
  {
    id: 4,
    type: "consent",
    title: "Consent approved",
    body: "You approved access to your compensation record for TechNova Hiring Co. Access expires in 30 days.",
    time: "2026-11-27 · 11:21",
    read: true,
  },
  {
    id: 5,
    type: "fraud",
    title: "Fraud report under review",
    body: "Report #FR-2026-009 has been escalated to a senior investigator. Expected resolution within 5 business days.",
    time: "2026-11-29 · 08:30",
    read: false,
  },
  {
    id: 6,
    type: "fraud",
    title: "Fraud case closed",
    body: "Report #FR-2026-007 has been closed after review. The referenced offer letter was confirmed as genuine.",
    time: "2026-11-26 · 14:15",
    read: true,
  },
  {
    id: 7,
    type: "account",
    title: "HR account approved",
    body: "Your account was approved by Acme Corp Ltd. You may now access the full HR dashboard and upload offers.",
    time: "2026-11-25 · 09:00",
    read: true,
  },
  {
    id: 8,
    type: "account",
    title: "Company passkey issued",
    body: "Platform Admin has issued a passkey for Acme Corp Ltd. Store it securely — it cannot be regenerated.",
    time: "2026-11-24 · 16:40",
    read: true,
  },
];

const TYPE_ICON: Record<Category, React.ReactNode> = {
  verification: <ShieldCheck className="w-4 h-4" style={{ color: "var(--green)" }} />,
  consent: <KeyRound className="w-4 h-4" style={{ color: "var(--blue)" }} />,
  fraud: <Flag className="w-4 h-4" style={{ color: "var(--amber)" }} />,
  account: <UserCheck className="w-4 h-4" style={{ color: "var(--blue)" }} />,
};

interface PreferenceRow {
  category: Category;
  label: string;
  email: boolean;
  sms: boolean;
}

const DEFAULT_PREFS: PreferenceRow[] = [
  { category: "verification", label: "Offer verification results", email: true, sms: false },
  { category: "consent", label: "Consent requests and responses", email: true, sms: true },
  { category: "fraud", label: "Fraud reports and updates", email: true, sms: true },
  { category: "account", label: "Account and access changes", email: true, sms: false },
];

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "verification", label: "Verification" },
  { key: "consent", label: "Consent" },
  { key: "fraud", label: "Fraud" },
  { key: "account", label: "Account" },
];

function ToggleSwitch({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onChange}
      style={{
        width: 40,
        height: 22,
        borderRadius: 11,
        border: "none",
        cursor: "pointer",
        background: on ? "var(--green)" : "var(--line)",
        position: "relative",
        transition: "background 0.2s",
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 3,
          left: on ? 21 : 3,
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "#fff",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
          transition: "left 0.2s",
        }}
      />
    </button>
  );
}

export function NotificationCenter() {
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [notifications, setNotifications] = useState(ALL_NOTIFICATIONS);
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const filtered =
    activeTab === "all" ? notifications : notifications.filter((n) => n.type === activeTab);

  const unread = notifications.filter((n) => !n.read).length;

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function togglePref(idx: number, field: "email" | "sms") {
    setPrefs((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: !p[field] } : p))
    );
  }

  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: 24 }}>
        <p style={{ fontSize: "var(--xs)", color: "var(--mute)", marginBottom: 4, fontFamily: "var(--bd)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Notifications
        </p>
        <h2 style={{ fontFamily: "var(--hd)", fontSize: "var(--xl)", color: "var(--ink)", margin: 0 }}>
          Notification centre
        </h2>
        <p style={{ color: "var(--mute)", marginTop: 8, fontSize: "var(--base)", fontFamily: "var(--bd)" }}>
          Verification results, consent requests, fraud updates and account changes.
        </p>
      </div>

      {/* Demo data banner */}
      <div
        className="hs-card"
        style={{
          padding: "10px 16px",
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: "var(--sand)",
          borderColor: "var(--amber)",
        }}
      >
        <Bell className="w-4 h-4 shrink-0" style={{ color: "var(--amber)" }} />
        <span style={{ fontSize: "var(--xs)", color: "var(--amber)", fontFamily: "var(--bd)", fontWeight: 500 }}>
          Prototype Demonstration Data — real notifications connect to backend email and SMS delivery in the next phase.
        </span>
      </div>

      <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
        {/* Main notification panel */}
        <div className="hs-card" style={{ flex: 1, minWidth: 0 }}>
          {/* Tabs + actions */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 20px",
              borderBottom: "1px solid var(--line)",
              gap: 12,
              overflowX: "auto",
            }}
          >
            <div style={{ display: "flex", gap: 0 }}>
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  style={{
                    padding: "13px 14px 11px",
                    background: "none",
                    border: "none",
                    borderBottom: activeTab === t.key ? "2px solid var(--red)" : "2px solid transparent",
                    fontFamily: "var(--bd)",
                    fontSize: "var(--sm)",
                    fontWeight: activeTab === t.key ? 600 : 400,
                    color: activeTab === t.key ? "var(--ink)" : "var(--mute)",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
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
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                  }}
                >
                  Mark all read
                </button>
              )}
            </div>
          </div>

          {/* List */}
          {filtered.length === 0 ? (
            <div style={{ padding: "48px 24px", textAlign: "center", color: "var(--mute)", fontFamily: "var(--bd)", fontSize: "var(--sm)" }}>
              No notifications in this category.
            </div>
          ) : (
            filtered.map((n) => (
              <div
                key={n.id}
                style={{
                  display: "flex",
                  gap: 14,
                  padding: "16px 20px",
                  borderBottom: "1px solid var(--line)",
                  background: n.read ? "var(--paper)" : "var(--tint)",
                  alignItems: "flex-start",
                }}
              >
                <div
                  style={{
                    flexShrink: 0,
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    border: "1px solid var(--line)",
                    background: "var(--paper)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 2,
                  }}
                >
                  {TYPE_ICON[n.type]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
                    {!n.read && (
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--blue)", flexShrink: 0 }} />
                    )}
                    <span style={{ fontFamily: "var(--bd)", fontWeight: 600, fontSize: "var(--sm)", color: "var(--ink)" }}>
                      {n.title}
                    </span>
                    <span
                      style={{
                        marginLeft: "auto",
                        fontSize: "var(--xs)",
                        color: "var(--mute)",
                        fontFamily: "var(--bd)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {n.time}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "var(--xs)", color: "var(--mute)", lineHeight: 1.55, fontFamily: "var(--bd)" }}>
                    {n.body}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Preferences panel */}
        <div style={{ width: 280, flexShrink: 0 }}>
          <div className="hs-card" style={{ padding: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <Bell className="w-4 h-4" style={{ color: "var(--blue)" }} />
              <span style={{ fontFamily: "var(--bd)", fontWeight: 600, fontSize: "var(--sm)", color: "var(--ink)" }}>
                Preferences
              </span>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "0 0 8px", borderBottom: "1px solid var(--line)", marginBottom: 10 }}>
                <span style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", fontWeight: 600, color: "var(--mute)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Category</span>
                <div style={{ display: "flex", gap: 24 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)", fontWeight: 600 }}>
                    <Mail className="w-3 h-3" /> Email
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)", fontWeight: 600 }}>
                    <MessageSquare className="w-3 h-3" /> SMS
                  </div>
                </div>
              </div>

              {prefs.map((p, i) => (
                <div key={p.category} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--line)" }}>
                  <span style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", color: "var(--ink)", flex: 1, lineHeight: 1.4 }}>
                    {p.label}
                  </span>
                  <div style={{ display: "flex", gap: 20, flexShrink: 0, marginLeft: 12 }}>
                    <ToggleSwitch on={p.email} onChange={() => togglePref(i, "email")} />
                    <ToggleSwitch on={p.sms} onChange={() => togglePref(i, "sms")} />
                  </div>
                </div>
              ))}
            </div>
            <p style={{ margin: "12px 0 0", fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)", lineHeight: 1.5 }}>
              Delivery preferences save to your account profile. Email and SMS delivery activate in the backend phase.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
