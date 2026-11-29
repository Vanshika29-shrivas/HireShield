"use client";

import { useState } from "react";
import {
  Building2,
  FileSearch,
  CheckCircle2,
  Clock,
  XCircle,
  Globe,
  FileText,
  AlertTriangle,
  ChevronDown,
} from "lucide-react";

type VerificationStatus = "pending" | "verified" | "rejected";

interface CompanyRequest {
  id: string;
  name: string;
  cin: string;
  gstin: string;
  domain: string;
  domainVerified: boolean;
  status: VerificationStatus;
  submittedAt: string;
  documents: { name: string; size: string; status: "pending" | "accepted" | "rejected" }[];
}

const DEMO_COMPANIES: CompanyRequest[] = [
  {
    id: "CR-2026-001",
    name: "Acme Corp Ltd.",
    cin: "U72900MH2019PLC123456",
    gstin: "27AABCU9603R1ZX",
    domain: "acmecorp.in",
    domainVerified: true,
    status: "verified",
    submittedAt: "2026-11-20",
    documents: [
      { name: "Certificate_of_Incorporation.pdf", size: "1.2 MB", status: "accepted" },
      { name: "PAN_Card.pdf", size: "0.4 MB", status: "accepted" },
      { name: "Company_Bank_Statement.pdf", size: "2.1 MB", status: "accepted" },
    ],
  },
  {
    id: "CR-2026-002",
    name: "TechNova Pvt. Ltd.",
    cin: "U72300KA2021PTC234567",
    gstin: "29AABCT4567M1ZY",
    domain: "technova.io",
    domainVerified: false,
    status: "pending",
    submittedAt: "2026-11-27",
    documents: [
      { name: "Certificate_of_Incorporation.pdf", size: "0.9 MB", status: "pending" },
      { name: "GST_Certificate.pdf", size: "0.6 MB", status: "pending" },
    ],
  },
  {
    id: "CR-2026-003",
    name: "BlueWave Solutions",
    cin: "U67190DL2020PLC345678",
    gstin: "07AABCB8901P1ZK",
    domain: "bluewavesolutions.com",
    domainVerified: false,
    status: "rejected",
    submittedAt: "2026-11-15",
    documents: [
      { name: "Certificate_of_Incorporation.pdf", size: "1.1 MB", status: "rejected" },
      { name: "PAN_Card.pdf", size: "0.3 MB", status: "rejected" },
    ],
  },
];

const STATUS_LABEL: Record<VerificationStatus, string> = {
  pending: "Pending review",
  verified: "Verified",
  rejected: "Rejected",
};

const STATUS_CLASS: Record<VerificationStatus, string> = {
  pending: "hs-v-warn",
  verified: "hs-v-ok",
  rejected: "hs-v-bad",
};

const STATUS_ICON: Record<VerificationStatus, React.ReactNode> = {
  pending: <Clock className="w-4 h-4" style={{ color: "var(--amber)" }} />,
  verified: <CheckCircle2 className="w-4 h-4" style={{ color: "var(--green)" }} />,
  rejected: <XCircle className="w-4 h-4" style={{ color: "var(--red)" }} />,
};

const DOC_STATUS_COLOR: Record<string, string> = {
  pending: "var(--amber)",
  accepted: "var(--green)",
  rejected: "var(--red)",
};

function CinGstinForm({ onSearch }: { onSearch: (cin: string, gstin: string) => void }) {
  const [cin, setCin] = useState("");
  const [gstin, setGstin] = useState("");

  return (
    <div className="hs-card hs-pad" style={{ maxWidth: 520, marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <Building2 className="w-4 h-4" style={{ color: "var(--blue)" }} />
        <span style={{ fontFamily: "var(--bd)", fontWeight: 600, fontSize: "var(--sm)", color: "var(--ink)" }}>
          Government registration lookup
        </span>
      </div>
      <div className="hs-two" style={{ marginBottom: 14 }}>
        <div>
          <label className="hs-field-label">CIN (Company Identification Number)</label>
          <input
            className="hs-input"
            type="text"
            placeholder="U72900MH2019PLC123456"
            value={cin}
            onChange={(e) => setCin(e.target.value.toUpperCase())}
            maxLength={21}
          />
          <p style={{ fontSize: "var(--xs)", color: "var(--mute)", marginTop: 4, fontFamily: "var(--bd)" }}>
            21-character MCA-issued company identifier
          </p>
        </div>
        <div>
          <label className="hs-field-label">GSTIN (GST Identification Number)</label>
          <input
            className="hs-input"
            type="text"
            placeholder="27AABCU9603R1ZX"
            value={gstin}
            onChange={(e) => setGstin(e.target.value.toUpperCase())}
            maxLength={15}
          />
          <p style={{ fontSize: "var(--xs)", color: "var(--mute)", marginTop: 4, fontFamily: "var(--bd)" }}>
            15-character GST registration number
          </p>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button
          className="hs-btn"
          type="button"
          onClick={() => onSearch(cin, gstin)}
        >
          Look up registration
        </button>
        <button
          className="hs-btn alt"
          type="button"
          onClick={() => { setCin(""); setGstin(""); }}
        >
          Clear
        </button>
      </div>
      <p style={{ marginTop: 12, fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)", lineHeight: 1.5 }}>
        In production, this connects to the MCA21 and GSTN government APIs. Currently shows prototype demonstration data.
      </p>
    </div>
  );
}

function CompanyVerificationCard({ company, onStatusChange }: {
  company: CompanyRequest;
  onStatusChange: (id: string, status: VerificationStatus) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [localDomain, setLocalDomain] = useState(company.domainVerified);

  return (
    <div className="hs-card" style={{ marginBottom: 12 }}>
      {/* Header row */}
      <div
        style={{
          padding: "16px 20px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          cursor: "pointer",
          borderBottom: expanded ? "1px solid var(--line)" : "none",
        }}
        onClick={() => setExpanded((p) => !p)}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "var(--bd)", fontWeight: 600, fontSize: "var(--sm)", color: "var(--ink)" }}>
              {company.name}
            </span>
            <span className={`hs-verdict ${STATUS_CLASS[company.status]}`}>
              {STATUS_ICON[company.status]}&nbsp;{STATUS_LABEL[company.status]}
            </span>
          </div>
          <div style={{ display: "flex", gap: 20, marginTop: 5, flexWrap: "wrap" }}>
            <span style={{ fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)" }}>
              ID: {company.id}
            </span>
            <span style={{ fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)" }}>
              CIN: {company.cin}
            </span>
            <span style={{ fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)" }}>
              Submitted: {company.submittedAt}
            </span>
          </div>
        </div>
        <ChevronDown
          className="w-4 h-4 shrink-0"
          style={{ color: "var(--mute)", transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}
        />
      </div>

      {expanded && (
        <div style={{ padding: "20px" }}>
          <div className="hs-two" style={{ marginBottom: 20 }}>
            {/* CIN / GSTIN info */}
            <div>
              <p style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", fontWeight: 600, color: "var(--mute)", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 10px" }}>
                Registration details
              </p>
              <div style={{ display: "grid", gap: 8 }}>
                {[
                  { label: "CIN", value: company.cin },
                  { label: "GSTIN", value: company.gstin },
                  { label: "Official domain", value: company.domain },
                ].map((row) => (
                  <div key={row.label} style={{ display: "flex", justifyContent: "space-between", padding: "7px 10px", background: "var(--tint)", borderRadius: 6, border: "1px solid var(--line)" }}>
                    <span style={{ fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)" }}>{row.label}</span>
                    <span style={{ fontSize: "var(--xs)", color: "var(--ink)", fontFamily: "var(--bd)", fontWeight: 600 }}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Domain verification */}
            <div>
              <p style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", fontWeight: 600, color: "var(--mute)", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 10px" }}>
                Domain verification
              </p>
              <div
                style={{
                  padding: "14px",
                  borderRadius: 8,
                  border: `1px solid ${localDomain ? "var(--green)" : "var(--line)"}`,
                  background: localDomain ? "var(--mint)" : "var(--paper)",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                {localDomain ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--green)" }} />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--amber)" }} />
                )}
                <div>
                  <p style={{ margin: 0, fontSize: "var(--xs)", fontFamily: "var(--bd)", fontWeight: 600, color: "var(--ink)" }}>
                    {localDomain ? "Domain ownership confirmed" : "Domain not yet verified"}
                  </p>
                  <p style={{ margin: "3px 0 0", fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)", lineHeight: 1.5 }}>
                    {localDomain
                      ? `DNS TXT record confirmed for ${company.domain}.`
                      : `A DNS TXT record must be added to ${company.domain} to confirm ownership.`}
                  </p>
                </div>
              </div>
              {!localDomain && (
                <button
                  className="hs-btn sm"
                  type="button"
                  onClick={() => setLocalDomain(true)}
                  style={{ display: "flex", alignItems: "center", gap: 6 }}
                >
                  <Globe className="w-3.5 h-3.5" />
                  Mark domain verified (demo)
                </button>
              )}
            </div>
          </div>

          {/* Documents */}
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: "var(--xs)", fontFamily: "var(--bd)", fontWeight: 600, color: "var(--mute)", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 10px" }}>
              Supporting documents
            </p>
            <div style={{ display: "grid", gap: 8 }}>
              {company.documents.map((doc) => (
                <div
                  key={doc.name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 14px",
                    border: "1px solid var(--line)",
                    borderRadius: 7,
                    background: "var(--paper)",
                  }}
                >
                  <FileText className="w-4 h-4 shrink-0" style={{ color: "var(--blue)" }} />
                  <span style={{ flex: 1, fontSize: "var(--xs)", fontFamily: "var(--bd)", color: "var(--ink)" }}>
                    {doc.name}
                  </span>
                  <span style={{ fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)" }}>{doc.size}</span>
                  <span
                    style={{
                      fontSize: "var(--xs)",
                      fontFamily: "var(--bd)",
                      fontWeight: 600,
                      color: DOC_STATUS_COLOR[doc.status],
                      textTransform: "capitalize",
                    }}
                  >
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Admin actions */}
          {company.status === "pending" && (
            <div style={{ display: "flex", gap: 10, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
              <button
                className="hs-btn"
                type="button"
                onClick={() => onStatusChange(company.id, "verified")}
              >
                <CheckCircle2 className="w-4 h-4" /> Approve company
              </button>
              <button
                className="hs-btn alt"
                type="button"
                onClick={() => onStatusChange(company.id, "rejected")}
                style={{ color: "var(--red)", borderColor: "var(--red)" }}
              >
                <XCircle className="w-4 h-4" /> Reject
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function GovVerificationPanel() {
  const [companies, setCompanies] = useState(DEMO_COMPANIES);
  const [searchNotice, setSearchNotice] = useState<string | null>(null);

  function handleSearch(cin: string, gstin: string) {
    if (!cin && !gstin) {
      setSearchNotice("Please enter a CIN or GSTIN to search.");
      return;
    }
    setSearchNotice(
      `Prototype: Government API lookup for CIN "${cin || "—"}" / GSTIN "${gstin || "—"}" would run here. Showing all queued requests below.`
    );
  }

  function handleStatusChange(id: string, status: VerificationStatus) {
    setCompanies((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <p style={{ fontSize: "var(--xs)", color: "var(--mute)", marginBottom: 4, fontFamily: "var(--bd)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Admin · Company verification
        </p>
        <h2 style={{ fontFamily: "var(--hd)", fontSize: "var(--xl)", color: "var(--ink)", margin: 0 }}>
          Government company verification
        </h2>
        <p style={{ color: "var(--mute)", marginTop: 8, fontSize: "var(--base)", fontFamily: "var(--bd)" }}>
          Verify CIN and GSTIN registration, confirm domain ownership, and review supporting documents before approving companies.
        </p>
      </div>

      {/* Demo notice */}
      <div
        className="hs-card"
        style={{ padding: "10px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10, background: "var(--sand)", borderColor: "var(--amber)" }}
      >
        <AlertTriangle className="w-4 h-4 shrink-0" style={{ color: "var(--amber)" }} />
        <span style={{ fontSize: "var(--xs)", color: "var(--amber)", fontFamily: "var(--bd)", fontWeight: 500 }}>
          Prototype Demonstration Data — MCA21 and GSTN government API integrations connect in the backend phase.
        </span>
      </div>

      <CinGstinForm onSearch={handleSearch} />

      {searchNotice && (
        <p className="hs-note" style={{ marginBottom: 20, background: "var(--sky)", borderColor: "var(--blue)", color: "var(--blue)" }}>
          {searchNotice}
        </p>
      )}

      {/* Summary stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 12,
          marginBottom: 20,
        }}
      >
        {[
          { label: "Pending review", count: companies.filter((c) => c.status === "pending").length, color: "var(--amber)" },
          { label: "Verified", count: companies.filter((c) => c.status === "verified").length, color: "var(--green)" },
          { label: "Rejected", count: companies.filter((c) => c.status === "rejected").length, color: "var(--red)" },
        ].map((s) => (
          <div key={s.label} className="hs-card hs-pad" style={{ textAlign: "center" }}>
            <span style={{ display: "block", fontSize: "var(--xl)", fontFamily: "var(--hd)", color: s.color, lineHeight: 1.1 }}>
              {s.count}
            </span>
            <span style={{ fontSize: "var(--xs)", color: "var(--mute)", fontFamily: "var(--bd)" }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Company cards */}
      <div>
        {companies.map((c) => (
          <CompanyVerificationCard key={c.id} company={c} onStatusChange={handleStatusChange} />
        ))}
      </div>
    </div>
  );
}
