"use client";

import { useState } from "react";
import {
  Search,
  Filter,
  Download,
  ChevronDown,
  ChevronUp,
  Info,
  Clock,
} from "lucide-react";

type AuditFilter = "all" | "verification" | "consent" | "fraud" | "admin";

interface AuditEntry {
  id: string;
  timestamp: string;
  actorRole: string;
  actorName: string;
  action: string;
  target: string;
  outcome: "success" | "warning" | "failure";
  category: Exclude<AuditFilter, "all">;
}

const DEMO_AUDIT_LOGS: AuditEntry[] = [
  { id: "AL-001", timestamp: "2026-11-29 09:12:03", actorRole: "HR", actorName: "Priya Nair", action: "Submitted offer for verification", target: "OFFER-2026-0041", outcome: "success", category: "verification" },
  { id: "AL-002", timestamp: "2026-11-29 09:12:04", actorRole: "System", actorName: "HireShield Engine", action: "SHA-256 hash matched original archive", target: "OFFER-2026-0041", outcome: "success", category: "verification" },
  { id: "AL-003", timestamp: "2026-11-29 09:15:30", actorRole: "Candidate", actorName: "Arjun Mehta", action: "Uploaded offer letter", target: "OFFER-2026-0045 (candidate copy)", outcome: "success", category: "verification" },
  { id: "AL-004", timestamp: "2026-11-29 09:33:11", actorRole: "HR", actorName: "Priya Nair", action: "Requested compensation consent", target: "Arjun Mehta · June 2026 offer", outcome: "success", category: "consent" },
  { id: "AL-005", timestamp: "2026-11-29 10:03:44", actorRole: "Candidate", actorName: "Arjun Mehta", action: "Approved compensation consent", target: "TechNova Hiring Co. — 30-day access", outcome: "success", category: "consent" },
  { id: "AL-006", timestamp: "2026-11-29 10:22:19", actorRole: "Candidate", actorName: "Meera Pillai", action: "Submitted fraud report", target: "#FR-2026-009", outcome: "success", category: "fraud" },
  { id: "AL-007", timestamp: "2026-11-29 10:23:00", actorRole: "System", actorName: "HireShield Engine", action: "Flagged high-risk document (score 82/100)", target: "OFFER-2026-0033 (Meera Pillai)", outcome: "warning", category: "fraud" },
  { id: "AL-008", timestamp: "2026-11-29 11:00:12", actorRole: "Admin", actorName: "Platform Admin", action: "Approved company registration", target: "Acme Corp Ltd. (CR-2026-001)", outcome: "success", category: "admin" },
  { id: "AL-009", timestamp: "2026-11-29 11:01:35", actorRole: "Admin", actorName: "Platform Admin", action: "Issued company passkey", target: "Acme Corp Ltd.", outcome: "success", category: "admin" },
  { id: "AL-010", timestamp: "2026-11-28 15:44:08", actorRole: "System", actorName: "HireShield Engine", action: "Duplicate document detected (SHA-256 collision)", target: "OFFER-2026-0033", outcome: "warning", category: "verification" },
  { id: "AL-011", timestamp: "2026-11-28 14:10:00", actorRole: "Company", actorName: "Acme Corp Ltd.", action: "Approved HR account request", target: "Priya Nair", outcome: "success", category: "admin" },
  { id: "AL-012", timestamp: "2026-11-27 11:21:44", actorRole: "Candidate", actorName: "Rohan Das", action: "Revoked compensation consent", target: "BlueWave Solutions — access terminated", outcome: "success", category: "consent" },
  { id: "AL-013", timestamp: "2026-11-26 14:15:33", actorRole: "Admin", actorName: "Platform Admin", action: "Closed fraud case — offer confirmed genuine", target: "#FR-2026-007", outcome: "success", category: "fraud" },
  { id: "AL-014", timestamp: "2026-11-25 09:00:00", actorRole: "HR", actorName: "Kavitha Rajan", action: "Login failed — invalid credentials", target: "hr@acmecorp.in", outcome: "failure", category: "admin" },
  { id: "AL-015", timestamp: "2026-11-24 16:40:00", actorRole: "Admin", actorName: "Platform Admin", action: "Rejected company registration", target: "BlueWave Solutions (CR-2026-003)", outcome: "failure", category: "admin" },
];

const FILTER_TABS: { key: AuditFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "verification", label: "Verification" },
  { key: "consent", label: "Consent" },
  { key: "fraud", label: "Fraud" },
  { key: "admin", label: "Admin" },
];

const OUTCOME_STYLE: Record<AuditEntry["outcome"], { color: string; label: string }> = {
  success: { color: "var(--green)", label: "Success" },
  warning: { color: "var(--amber)", label: "Warning" },
  failure: { color: "var(--red)", label: "Failure" },
};

type SortField = "timestamp" | "actorRole" | "outcome";

export function AuditLogPanel() {
  const [filter, setFilter] = useState<AuditFilter>("all");
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("timestamp");
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = DEMO_AUDIT_LOGS
    .filter((e) => filter === "all" || e.category === filter)
    .filter((e) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        e.action.toLowerCase().includes(q) ||
        e.actorName.toLowerCase().includes(q) ||
        e.target.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });

  function handleSort(field: SortField) {
    if (field === sortField) setSortAsc((p) => !p);
    else { setSortField(field); setSortAsc(true); }
  }

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return null;
    return sortAsc
      ? <ChevronUp className="w-3 h-3 inline ml-1" />
      : <ChevronDown className="w-3 h-3 inline ml-1" />;
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <p style={{ fontSize: "var(--xs)", color: "var(--mute)", marginBottom: 4, fontFamily: "var(--bd)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Admin · Audit
          </p>
          <h2 style={{ fontFamily: "var(--hd)", fontSize: "var(--xl)", color: "var(--ink)", margin: 0 }}>
            Activity audit log
          </h2>
          <p style={{ color: "var(--mute)", marginTop: 8, fontSize: "var(--base)", fontFamily: "var(--bd)" }}>
            Searchable, filterable record of all platform actions.
          </p>
        </div>
        <button
          className="hs-btn alt sm"
          type="button"
          disabled
          title="Connects to backend in next phase"
          style={{ display: "flex", alignItems: "center", gap: 6 }}
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      {/* Demo notice */}
      <div
        className="hs-card"
        style={{ padding: "10px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10, background: "var(--sand)", borderColor: "var(--amber)" }}
      >
        <Info className="w-4 h-4 shrink-0" style={{ color: "var(--amber)" }} />
        <span style={{ fontSize: "var(--xs)", color: "var(--amber)", fontFamily: "var(--bd)", fontWeight: 500 }}>
          Prototype Demonstration Data — {DEMO_AUDIT_LOGS.length} illustrative log entries shown. Live audit trail connects in the backend phase.
        </span>
      </div>

      {/* Filter tabs + search */}
      <div className="hs-card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", borderBottom: "1px solid var(--line)", flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex" }}>
            {FILTER_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilter(t.key)}
                style={{
                  padding: "12px 14px 10px",
                  background: "none",
                  border: "none",
                  borderBottom: filter === t.key ? "2px solid var(--red)" : "2px solid transparent",
                  fontFamily: "var(--bd)",
                  fontSize: "var(--sm)",
                  fontWeight: filter === t.key ? 600 : 400,
                  color: filter === t.key ? "var(--ink)" : "var(--mute)",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0" }}>
            <div style={{ position: "relative" }}>
              <Search className="w-3.5 h-3.5" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--mute)" }} />
              <input
                type="text"
                placeholder="Search logs…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="hs-input"
                style={{ paddingLeft: 30, width: 220, fontSize: "var(--xs)" }}
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--tint)" }}>
                {[
                  { label: "Timestamp", field: "timestamp" as SortField, width: 160 },
                  { label: "Actor", field: "actorRole" as SortField, width: 120 },
                  { label: "Action", field: null, width: "auto" },
                  { label: "Target", field: null, width: 180 },
                  { label: "Outcome", field: "outcome" as SortField, width: 100 },
                ].map((col) => (
                  <th
                    key={col.label}
                    onClick={col.field ? () => handleSort(col.field!) : undefined}
                    style={{
                      padding: "10px 16px",
                      textAlign: "left",
                      fontSize: "var(--xs)",
                      fontFamily: "var(--bd)",
                      fontWeight: 600,
                      color: "var(--mute)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      borderBottom: "1px solid var(--line)",
                      cursor: col.field ? "pointer" : "default",
                      userSelect: "none",
                      width: col.width,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {col.label}
                    {col.field && <SortIcon field={col.field} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "40px 16px", textAlign: "center", color: "var(--mute)", fontFamily: "var(--bd)", fontSize: "var(--sm)" }}>
                    No log entries match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((entry, idx) => (
                  <tr
                    key={entry.id}
                    style={{ background: idx % 2 === 0 ? "var(--paper)" : "var(--tint)" }}
                  >
                    <td style={{ padding: "11px 16px", borderBottom: "1px solid var(--line)", whiteSpace: "nowrap" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <Clock className="w-3 h-3 shrink-0" style={{ color: "var(--mute)" }} />
                        <span style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", color: "var(--ink)" }}>{entry.timestamp}</span>
                      </div>
                    </td>
                    <td style={{ padding: "11px 16px", borderBottom: "1px solid var(--line)" }}>
                      <div>
                        <span style={{ display: "block", fontSize: "var(--xs)", fontFamily: "var(--bd)", fontWeight: 600, color: "var(--ink)" }}>{entry.actorRole}</span>
                        <span style={{ display: "block", fontSize: "var(--xs)", fontFamily: "var(--bd)", color: "var(--mute)" }}>{entry.actorName}</span>
                      </div>
                    </td>
                    <td style={{ padding: "11px 16px", borderBottom: "1px solid var(--line)" }}>
                      <span style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", color: "var(--ink)" }}>{entry.action}</span>
                    </td>
                    <td style={{ padding: "11px 16px", borderBottom: "1px solid var(--line)" }}>
                      <span style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", color: "var(--mute)", fontStyle: "italic" }}>{entry.target}</span>
                    </td>
                    <td style={{ padding: "11px 16px", borderBottom: "1px solid var(--line)" }}>
                      <span
                        style={{
                          fontSize: "var(--xs)",
                          fontFamily: "var(--bd)",
                          fontWeight: 600,
                          color: OUTCOME_STYLE[entry.outcome].color,
                        }}
                      >
                        {OUTCOME_STYLE[entry.outcome].label}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ padding: "10px 16px", borderTop: "1px solid var(--line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)" }}>
            {filtered.length} of {DEMO_AUDIT_LOGS.length} entries
          </span>
          <span style={{ fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)", fontStyle: "italic" }}>
            Prototype Demonstration Data
          </span>
        </div>
      </div>
    </div>
  );
}
