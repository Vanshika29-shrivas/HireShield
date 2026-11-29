"use client";

import { useState } from "react";
import { VerificationStatus } from "@/lib/types";

interface SampleReport {
  id: Extract<VerificationStatus, "genuine" | "duplicate" | "suspicious">;
  label: string;
  refCode: string;
  company: string;
  compensation: string;
  signatory: string;
  verdictText: string;
  verdictClass: string;
  hlStyle: string;
  checks: { state: "ok" | "warn" | "bad"; text: string }[];
}

const SAMPLES: Record<
  Extract<VerificationStatus, "genuine" | "duplicate" | "suspicious">,
  SampleReport
> = {
  genuine: {
    id: "genuine",
    label: "Genuine",
    refCode: "DEMO-2026-04417",
    company: "Sample Issuing Employer",
    compensation: "Sample Verified Package",
    signatory: "Authorised HR Signatory",
    verdictText: "Genuine",
    verdictClass: "hs-v-ok",
    hlStyle: "border-left:3px solid var(--green);background:var(--mint)",
    checks: [
      { state: "ok", text: "SHA-256 fingerprint matches HR’s original upload" },
      { state: "ok", text: "Sent from a verified employer domain" },
      { state: "ok", text: "Signer is an approved HR representative" },
      { state: "ok", text: "Used by one candidate only" },
    ],
  },
  suspicious: {
    id: "suspicious",
    label: "Suspicious",
    refCode: "DEMO-2026-05104",
    company: "Sample Issuing Employer",
    compensation: "Mismatch Flagged",
    signatory: "Unconfirmed Signatory",
    verdictText: "Suspicious mismatch",
    verdictClass: "hs-v-warn",
    hlStyle: "border-left:3px solid var(--amber);background:var(--sand)",
    checks: [
      { state: "ok", text: "Company identity is verified on HireShield" },
      { state: "warn", text: "Document SHA-256 differs from archived original" },
      { state: "warn", text: "Pay or start date differs from HR’s record" },
      { state: "ok", text: "Flagged for review — not sole proof of fraud" },
    ],
  },
  duplicate: {
    id: "duplicate",
    label: "Duplicate",
    refCode: "DEMO-2026-00192",
    company: "Sample Unverified Sender",
    compensation: "Duplicate Hash Alert",
    signatory: "Unverified Signatory",
    verdictText: "Duplicate hash",
    verdictClass: "hs-v-bad",
    hlStyle: "border-left:3px solid var(--red);background:var(--rose)",
    checks: [
      { state: "bad", text: "Identical SHA-256 submitted by multiple candidates" },
      { state: "bad", text: "No matching offer in employer’s private vault" },
      { state: "warn", text: "Email domain does not match registered company" },
      { state: "bad", text: "Eligible for formal evidence-backed fraud report" },
    ],
  },
};

export function VerificationIllustration() {
  const [activeKey, setActiveKey] = useState<
    Extract<VerificationStatus, "genuine" | "duplicate" | "suspicious">
  >("genuine");

  const active = SAMPLES[activeKey];

  return (
    <div className="hs-card hs-rep" aria-label="Illustrative document verification sample">
      {/* Header */}
      <div className="hs-rep-h">
        <span>Illustrative sample · {active.refCode}</span>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-[6px] border border-[#E3E8EC] bg-white p-0.5">
            {(["genuine", "suspicious", "duplicate"] as const).map((k) => {
              const item = SAMPLES[k];
              const isSelected = activeKey === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setActiveKey(k)}
                  className={`px-2 py-0.5 rounded-[4px] text-[13px] font-medium cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#1B2B4A] text-white"
                      : "text-[#5C6A80] hover:text-[#1B2B4A]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <span className={`hs-verdict ${active.verdictClass}`}>
            {active.verdictText}
          </span>
        </div>
      </div>

      {/* Split Document Preview & Checks */}
      <div className="hs-rep-b">
        <div className="hs-doc">
          <div className="co">{active.company}</div>
          <div className="ln" style={{ width: "55%" }} />
          <div
            className="hl"
            style={
              active.id === "genuine"
                ? undefined
                : active.id === "suspicious"
                ? { background: "var(--sand)", borderLeftColor: "var(--amber)" }
                : { background: "var(--rose)", borderLeftColor: "var(--red)" }
            }
          >
            Annual compensation
            <b>{active.compensation}</b>
          </div>
          <div className="ln" />
          <div className="ln" style={{ width: "88%" }} />
          <div className="ln" style={{ width: "70%" }} />
          <div className="sig">{active.signatory}</div>
        </div>

        <div className="hs-chk">
          {active.checks.map((c) => (
            <div key={c.text} className="hs-check">
              <span className={`hs-dot ${c.state}`}>
                {c.state === "ok" ? "✓" : c.state === "bad" ? "✕" : "!"}
              </span>
              <span>{c.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
