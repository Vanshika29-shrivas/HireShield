"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  CopyX,
  FileWarning,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

type RiskBand = "low" | "medium" | "high";

interface RiskProfile {
  band: RiskBand;
  label: string;
  score: number;
  verdictClass: string;
  barColor: string;
  documentRef: string;
  summary: string;
  indicators: {
    key: string;
    title: string;
    status: "pass" | "warn" | "fail";
    detail: string;
  }[];
  reportNotes: string[];
}

const RISK_PROFILES: Record<RiskBand, RiskProfile> = {
  low: {
    band: "low",
    label: "Low Risk",
    score: 12,
    verdictClass: "hs-v-ok",
    barColor: "#358A2D",
    documentRef: "DEMO-DOC-04417",
    summary:
      "Document structure, signatory metadata, compensation values, and issuing domain align with archived company standards.",
    indicators: [
      {
        key: "signature",
        title: "Signature authenticity",
        status: "pass",
        detail: "Authorized HR signatory pattern matches issuing employer profile.",
      },
      {
        key: "compensation",
        title: "Compensation integrity",
        status: "pass",
        detail: "No numeric font anomalies or post-export editing detected.",
      },
      {
        key: "duplicate",
        title: "Duplicate document check",
        status: "pass",
        detail: "SHA-256 digest is unique to one candidate record.",
      },
      {
        key: "company",
        title: "Company metadata match",
        status: "pass",
        detail: "Corporate domain, CIN reference, and letterhead match verified company.",
      },
    ],
    reportNotes: [
      "PDF metadata shows consistent creation toolchain and intact font embedding.",
      "No duplicate template collisions found across submitted offers.",
      "Eligible for standard issuing-HR confirmation.",
    ],
  },
  medium: {
    band: "medium",
    label: "Medium Risk",
    score: 54,
    verdictClass: "hs-v-warn",
    barColor: "#8F6419",
    documentRef: "DEMO-DOC-05104",
    summary:
      "One or more document fields diverge from the employer’s standard template. Manual HR review is recommended before drawing conclusions.",
    indicators: [
      {
        key: "signature",
        title: "Signature authenticity",
        status: "pass",
        detail: "Signatory name corresponds to an active HR representative.",
      },
      {
        key: "compensation",
        title: "Compensation integrity",
        status: "warn",
        detail: "Base pay line shows secondary PDF object edit compared to template.",
      },
      {
        key: "duplicate",
        title: "Duplicate document check",
        status: "pass",
        detail: "No duplicate candidate submission detected for this SHA-256.",
      },
      {
        key: "company",
        title: "Company metadata match",
        status: "warn",
        detail: "Joining location code differs slightly from archived company branch list.",
      },
    ],
    reportNotes: [
      "Secondary PDF stream modification detected on compensation summary block.",
      "Discrepancy may reflect an amended offer revision; confirm with issuing HR.",
      "Per HireShield policy, medium-risk flags alone are not proof of fraud.",
    ],
  },
  high: {
    band: "high",
    label: "High Risk",
    score: 89,
    verdictClass: "hs-v-bad",
    barColor: "#B3262E",
    documentRef: "DEMO-DOC-00192",
    summary:
      "Multiple severe forgery and duplication signals detected. Escalate to the issuing company and Platform Admin evidence review.",
    indicators: [
      {
        key: "signature",
        title: "Suspicious signature",
        status: "fail",
        detail: "Raster signature image matches a previously flagged unrelated template.",
      },
      {
        key: "compensation",
        title: "Altered compensation",
        status: "fail",
        detail: "Font weight and baseline offset in compensation table differ from document body.",
      },
      {
        key: "duplicate",
        title: "Duplicate document",
        status: "fail",
        detail: "Near-identical template hash submitted across multiple candidate accounts.",
      },
      {
        key: "company",
        title: "Mismatched company info",
        status: "fail",
        detail: "Sender email domain and listed registration number do not match verified employer.",
      },
    ],
    reportNotes: [
      "Embedded signature bitmap exhibits clipping artifacts and mismatched DPI.",
      "Sender domain uses a lookalike suffix rather than the verified corporate domain.",
      "Submit supporting email headers and payment requests for Admin evidence review.",
    ],
  },
};

export function AiFraudDetectionPanel() {
  const [selectedBand, setSelectedBand] = useState<RiskBand>("medium");
  const active = RISK_PROFILES[selectedBand];

  const indicatorIcon = (status: "pass" | "warn" | "fail", key: string) => {
    if (status === "pass") {
      return <CheckCircle2 className="w-4 h-4 text-[#358A2D] shrink-0 mt-0.5" />;
    }
    if (status === "warn") {
      return <AlertTriangle className="w-4 h-4 text-[#8F6419] shrink-0 mt-0.5" />;
    }
    if (key === "duplicate") {
      return <CopyX className="w-4 h-4 text-[#B3262E] shrink-0 mt-0.5" />;
    }
    if (key === "company") {
      return <Building2 className="w-4 h-4 text-[#B3262E] shrink-0 mt-0.5" />;
    }
    return <FileWarning className="w-4 h-4 text-[#B3262E] shrink-0 mt-0.5" />;
  };

  return (
    <section className="hs-card overflow-hidden">
      <div className="px-6 py-4 border-b border-[#E3E8EC] bg-[#F4F7F5] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-[#3E5F8A]" aria-hidden="true" />
          <div>
            <h3>AI Fraud Risk Analysis</h3>
            <p className="text-[13px] text-[#5C6A80]">
              Prototype Demonstration Data — Simulated AI scoring interface (not
              live inference)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(["low", "medium", "high"] as const).map((band) => (
            <button
              key={band}
              type="button"
              onClick={() => setSelectedBand(band)}
              className={`hs-chip ${
                selectedBand === band ? "" : ""
              }`}
              aria-pressed={selectedBand === band}
            >
              {RISK_PROFILES[band].label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Risk Score Header & Meter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pb-6 border-b border-[#E3E8EC]">
          <div className="lg:col-span-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold uppercase tracking-wider text-[#5C6A80]">
                Document Risk Score
              </span>
              <span className={`hs-verdict ${active.verdictClass}`}>
                {active.label}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span
                className="text-[32px] font-medium leading-none text-[#1B2B4A]"
                style={{ fontFamily: "var(--hd)" }}
              >
                {active.score}
              </span>
              <span className="text-[15px] text-[#5C6A80]">/ 100</span>
            </div>

            <div
              className="w-full h-2.5 bg-[#E3E8EC] rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={active.score}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Document risk score"
            >
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${active.score}%`,
                  backgroundColor: active.barColor,
                }}
              />
            </div>

            <p className="text-[13px] text-[#5C6A80]">
              Sample Ref: <span className="font-mono">{active.documentRef}</span>
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="p-4 rounded-[6px] border border-[#E3E8EC] bg-[#F4F7F5] space-y-1.5">
              <p className="text-[15px] font-semibold text-[#1B2B4A]">
                Automated Assessment Summary (Demonstration)
              </p>
              <p className="text-[15px] text-[#5C6A80]">{active.summary}</p>
            </div>
          </div>
        </div>

        {/* Four Indicator Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {active.indicators.map((ind) => (
            <div
              key={ind.key}
              className="p-4 rounded-[6px] border border-[#E3E8EC] bg-white flex items-start gap-3"
            >
              {indicatorIcon(ind.status, ind.key)}
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[15px] font-semibold text-[#1B2B4A]">
                    {ind.title}
                  </p>
                  <span
                    className={`text-[13px] font-semibold px-2 py-0.5 rounded-full ${
                      ind.status === "pass"
                        ? "bg-[#E9F5E6] text-[#358A2D]"
                        : ind.status === "warn"
                        ? "bg-[#F6EFDF] text-[#8F6419]"
                        : "bg-[#FBEAEA] text-[#B3262E]"
                    }`}
                  >
                    {ind.status === "pass"
                      ? "Clear"
                      : ind.status === "warn"
                      ? "Warning"
                      : "Flagged"}
                  </span>
                </div>
                <p className="text-[13px] text-[#5C6A80]">{ind.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Detailed Document Analysis Report */}
        <div className="border border-[#E3E8EC] rounded-[6px] p-5 bg-white space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h4>Detailed document analysis report</h4>
            <span className="text-[13px] text-[#5C6A80]">
              Illustrative forensic breakdown
            </span>
          </div>
          <ul className="space-y-2 text-[15px] text-[#5C6A80] list-disc pl-5">
            {active.reportNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <div className="hs-note flex items-start gap-2">
            <ShieldAlert
              className="w-4 h-4 text-[#3E5F8A] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              AI risk scores and indicator flags support human verification and
              are never treated alone as proof of fraud.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
