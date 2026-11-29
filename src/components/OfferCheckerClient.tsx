"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

type SampleKey = "good" | "dup" | "fake";

const SAMPLE_PRESETS: Record<
  SampleKey,
  {
    chip: string;
    ref: string;
    company: string;
    verdictClass: string;
    verdictText: string;
    pay: string;
    checks: { state: "ok" | "warn" | "bad"; text: string }[];
  }
> = {
  good: {
    chip: "Genuine",
    ref: "DEMO-REF-04417",
    company: "Sample Employer A (Demo)",
    verdictClass: "hs-v-ok",
    verdictText: "Genuine letter (Demo)",
    pay: "Sample Verified Compensation",
    checks: [
      {
        state: "ok",
        text: "SHA-256 fingerprint matches the original copy uploaded by HR.",
      },
      { state: "ok", text: "Sent from a verified employer domain." },
      { state: "ok", text: "Signer is an approved HR representative." },
      { state: "ok", text: "Used by one candidate only." },
    ],
  },
  dup: {
    chip: "Reused",
    ref: "DEMO-REF-00192",
    company: "Sample Employer B (Demo)",
    verdictClass: "hs-v-warn",
    verdictText: "Reused letter (Demo)",
    pay: "Discrepancy Flagged",
    checks: [
      {
        state: "ok",
        text: "Fingerprint matches an existing archived template.",
      },
      {
        state: "bad",
        text: "Identical document hash submitted across multiple candidate records.",
      },
      {
        state: "warn",
        text: "Candidate name differs from HR’s original record — review required.",
      },
      { state: "ok", text: "Company domain is verified on HireShield." },
    ],
  },
  fake: {
    chip: "Forged",
    ref: "DEMO-REF-77310",
    company: "Sample Unverified Sender (Demo)",
    verdictClass: "hs-v-bad",
    verdictText: "Mismatch / unverified (Demo)",
    pay: "Unverified Compensation",
    checks: [
      {
        state: "bad",
        text: "No offer with this reference exists in verified company records.",
      },
      {
        state: "bad",
        text: "Signature or letterhead does not match issuing HR records.",
      },
      {
        state: "warn",
        text: "Suspicious indicators trigger review and evidence submission.",
      },
      {
        state: "warn",
        text: "Letter requests upfront payment — eligible for fraud report.",
      },
    ],
  },
};

export function OfferCheckerClient() {
  const [sample, setSample] = useState<SampleKey>("good");
  const [refInput, setRefInput] = useState(SAMPLE_PRESETS.good.ref);
  const [companyInput, setCompanyInput] = useState(SAMPLE_PRESETS.good.company);
  const [hasRun, setHasRun] = useState(false);

  const selectSample = (key: SampleKey) => {
    setSample(key);
    setRefInput(SAMPLE_PRESETS[key].ref);
    setCompanyInput(SAMPLE_PRESETS[key].company);
  };

  const active = SAMPLE_PRESETS[sample];

  return (
    <div className="hs-g2">
      {/* Left Input Card */}
      <div className="hs-card hs-pad">
        <h3>Offer details</h3>
        <p className="text-[13px] text-[#5C6A80] mt-1">
          Interactive demonstration scenarios (not live database results).
        </p>

        <div className="hs-chips" role="group" aria-label="Sample letters">
          {(["good", "dup", "fake"] as const).map((key) => (
            <button
              key={key}
              type="button"
              className="hs-chip"
              aria-pressed={sample === key}
              onClick={() => selectSample(key)}
            >
              {SAMPLE_PRESETS[key].chip}
            </button>
          ))}
        </div>

        <label htmlFor="ref-num" className="hs-field-label">
          Reference number
        </label>
        <input
          id="ref-num"
          type="text"
          className="hs-input"
          value={refInput}
          onChange={(e) => setRefInput(e.target.value)}
        />

        <label htmlFor="co-name" className="hs-field-label">
          Company
        </label>
        <input
          id="co-name"
          type="text"
          className="hs-input"
          value={companyInput}
          onChange={(e) => setCompanyInput(e.target.value)}
        />

        <label htmlFor="offer-file" className="hs-field-label">
          Offer letter file
        </label>
        <input
          id="offer-file"
          type="file"
          accept=".pdf,image/*"
          className="hs-input"
        />

        <div className="mt-[22px]">
          <button
            type="button"
            onClick={() => setHasRun(true)}
            className="hs-btn navy"
          >
            Run sample checks
          </button>
        </div>
      </div>

      {/* Right Report Output Card */}
      <div className="hs-card overflow-hidden" aria-live="polite">
        {!hasRun ? (
          <div className="py-[70px] px-5 text-center text-[#5C6A80]">
            <ShieldCheck
              className="w-[34px] h-[34px] mx-auto mb-2.5 text-[#CBD5E1]"
              aria-hidden="true"
            />
            <p>
              Run the sample checks to inspect an illustrative verification
              report.
            </p>
            <p className="text-[13px] mt-2">
              To verify a real offer letter against live employer records,{" "}
              <Link href="/login/candidate" className="underline text-[#3E5F8A]">
                sign in as a Candidate
              </Link>
              .
            </p>
          </div>
        ) : (
          <>
            <div className="hs-rep-h">
              <span>Illustrative report · {refInput || active.ref}</span>
              <span className={`hs-verdict ${active.verdictClass}`}>
                {active.verdictText}
              </span>
            </div>

            <div className="hs-rep-b">
              <div className="hs-doc">
                <div className="co">{companyInput || active.company}</div>
                <div className="ln" style={{ width: "55%" }} />
                <div
                  className="hl"
                  style={
                    sample === "good"
                      ? undefined
                      : sample === "dup"
                      ? { background: "var(--sand)", borderLeftColor: "var(--amber)" }
                      : { background: "var(--rose)", borderLeftColor: "var(--red)" }
                  }
                >
                  Annual compensation
                  <b>{active.pay}</b>
                </div>
                <div className="ln" />
                <div className="ln" style={{ width: "85%" }} />
                <div className="sig">Authorised signatory</div>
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

                {sample !== "good" && (
                  <div className="mt-4">
                    <Link href="/report-fraud" className="hs-btn red sm">
                      Report this letter
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
