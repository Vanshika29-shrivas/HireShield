"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import {
  FileText,
  UploadCloud,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  X,
} from "lucide-react";

import {
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";

import { CANDIDATE_SUBPAGES } from "@/lib/dashboard-pages";

interface OfferResult {
  id: string;
  status: string;
  risk_score: number;
  risk_reasons: string[];
}

export default function CandidateUploadOfferPage() {
  const cfg = CANDIDATE_SUBPAGES["upload-offer"];

  const [file, setFile] = useState<File | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [reference, setReference] = useState("");
  const [salary, setSalary] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] =
    useState<OfferResult | null>(null);

  const selectFile = (selected: File | null) => {
    setError("");
    setResult(null);
    setFile(null);

    if (!selected) return;

    if (selected.type !== "application/pdf") {
      setError("Please select a PDF document.");
      return;
    }

    if (
      selected.size === 0 ||
      selected.size > 5 * 1024 * 1024
    ) {
      setError("PDF size must be between 1 byte and 5 MB.");
      return;
    }

    setFile(selected);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (busy) return;

    setError("");
    setResult(null);

    if (!file) {
      setError("Please select your offer letter.");
      return;
    }

    if (
      !companyName.trim() ||
      !jobTitle.trim() ||
      !salary ||
      !Number.isFinite(Number(salary)) ||
      Number(salary) <= 0
    ) {
      setError("Please enter valid offer details.");
      return;
    }

    setBusy(true);

    try {
      const form = new FormData();

      form.append("file", file);
      form.append("companyName", companyName.trim());
      form.append("jobTitle", jobTitle.trim());
      form.append("reference", reference.trim());
      form.append("salary", salary);

      const response = await fetch("/api/offers", {
        method: "POST",
        body: form,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to upload offer."
        );
      }

      setResult(data.offer);

      setFile(null);
      setCompanyName("");
      setJobTitle("");
      setReference("");
      setSalary("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const riskScore = result?.risk_score ?? 0;

  const riskColor =
    riskScore >= 60
      ? "#B3262E"
      : riskScore >= 30
        ? "#B7791F"
        : "#358A2D";

  return (
    <>
      <PageHeader
        eyebrow={cfg.eyebrow}
        title={cfg.title}
        description={cfg.description}
      />

      <PolicyBanner
        variant="info"
        title="Private and secure document submission"
        description="Your document is stored privately. HireShield checks its digital fingerprint for duplicate submissions and flags preliminary risk indicators."
      />

      <form
        onSubmit={handleSubmit}
        className="hs-card hs-pad space-y-6"
      >
        <div>
          <h3>Offer information</h3>

          <p className="text-[14px] text-[#5C6A80] mt-1">
            Enter the details exactly as they appear
            on your offer letter.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 p-4 rounded-lg bg-[#FBEAEA] border border-[#EFC0C3] text-[#B3262E]"
          >
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <fieldset
          disabled={busy}
          className="space-y-6"
        >
          <div className="hs-two">
            <div>
              <label
                htmlFor="offer-company"
                className="hs-field-label"
              >
                Company name *
              </label>

              <input
                id="offer-company"
                className="hs-input"
                placeholder="Enter company name"
                value={companyName}
                maxLength={200}
                onChange={(e) =>
                  setCompanyName(e.target.value)
                }
                required
              />
            </div>

            <div>
              <label
                htmlFor="offer-role"
                className="hs-field-label"
              >
                Job title *
              </label>

              <input
                id="offer-role"
                className="hs-input"
                placeholder="e.g. Software Engineer"
                value={jobTitle}
                maxLength={200}
                onChange={(e) =>
                  setJobTitle(e.target.value)
                }
                required
              />
            </div>

            <div>
              <label
                htmlFor="offer-reference"
                className="hs-field-label"
              >
                Offer reference number
              </label>

              <input
                id="offer-reference"
                className="hs-input"
                placeholder="e.g. OFFER-2026-001"
                value={reference}
                maxLength={150}
                onChange={(e) =>
                  setReference(e.target.value)
                }
              />
            </div>

            <div>
              <label
                htmlFor="offer-salary"
                className="hs-field-label"
              >
                Annual compensation (INR) *
              </label>

              <input
                id="offer-salary"
                type="number"
                min="1"
                max="999999999999"
                step="0.01"
                className="hs-input"
                placeholder="e.g. 650000"
                value={salary}
                onChange={(e) =>
                  setSalary(e.target.value)
                }
                required
              />

              <p className="text-xs text-[#5C6A80] mt-1">
                Enter the annual amount, not the LPA value.
              </p>
            </div>
          </div>

          <div
            className="hs-drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();

              if (!busy) {
                selectFile(
                  e.dataTransfer.files[0] ?? null
                );
              }
            }}
          >
            <UploadCloud
              className="w-10 h-10 mx-auto mb-3 text-[#3E5F8A]"
              aria-hidden="true"
            />

            <h3>Upload your offer letter</h3>

            <p className="text-[14px] text-[#5C6A80] mt-2">
              Drag and drop your PDF here or browse files.
            </p>

            <p className="text-xs text-[#5C6A80] mt-1">
              PDF only · Maximum 5 MB
            </p>

            <div className="mt-4 max-w-xs mx-auto">
              <label
                htmlFor="offer-document"
                className="hs-field-label"
              >
                Select document
              </label>

              <input
                key={file ? file.name : "empty"}
                id="offer-document"
                type="file"
                accept=".pdf,application/pdf"
                className="hs-input"
                onChange={(e) =>
                  selectFile(
                    e.target.files?.[0] ?? null
                  )
                }
              />
            </div>
          </div>

          {file && (
            <div className="flex items-center justify-between gap-3 border border-[#E3E8EC] rounded-lg p-4">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-8 h-8 shrink-0 text-[#3E5F8A]" />

                <div className="min-w-0">
                  <p className="font-semibold truncate">
                    {file.name}
                  </p>

                  <p className="text-xs text-[#5C6A80]">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Remove selected document"
                onClick={() => setFile(null)}
                className="p-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          <div className="rounded-lg bg-[#F4F7F5] p-4 flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-[#358A2D] shrink-0" />

            <div>
              <p className="font-semibold">
                Document privacy
              </p>

              <p className="text-[13px] text-[#5C6A80] mt-1">
                Your PDF is stored in a private storage
                bucket. Uploading a document does not
                authorize compensation sharing.
              </p>
            </div>
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={busy}
          aria-busy={busy}
          className="hs-btn flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {busy ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing document...
            </>
          ) : (
            <>
              <ShieldCheck className="w-5 h-5" />
              Upload and analyze offer
            </>
          )}
        </button>
      </form>

      {result && (
        <div
          aria-live="polite"
          className="hs-card hs-pad space-y-5"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-[#358A2D]" />

            <div>
              <h3>Document uploaded successfully</h3>

              <p className="text-sm text-[#5C6A80]">
                Your preliminary assessment is ready.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-[#E3E8EC] rounded-lg p-5">
              <p className="text-sm text-[#5C6A80]">
                Preliminary risk score
              </p>

              <p
                className="text-4xl font-bold mt-2"
                style={{ color: riskColor }}
              >
                {riskScore}
                <span className="text-lg">/100</span>
              </p>

              <div
                role="progressbar"
                aria-label="Preliminary risk score"
                aria-valuenow={riskScore}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-3 bg-[#E3E8EC] rounded-full mt-4 overflow-hidden"
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${riskScore}%`,
                    backgroundColor: riskColor,
                  }}
                />
              </div>
            </div>

            <div className="border border-[#E3E8EC] rounded-lg p-5">
              <p className="text-sm text-[#5C6A80]">
                Verification status
              </p>

              <span className="hs-verdict hs-v-warn mt-3">
                {result.status.toUpperCase()}
              </span>

              <p className="text-sm text-[#5C6A80] mt-3">
                Issuer confirmation is required before
                this offer can be considered verified.
              </p>
            </div>
          </div>

          <div>
            <h3>Risk assessment findings</h3>

            <div className="space-y-2 mt-3">
              <div className="flex items-center gap-2 text-[#358A2D]">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                SHA-256 fingerprint generated
              </div>

              <div className="flex items-center gap-2 text-[#358A2D]">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                No identical document found in your uploads
              </div>

              {result.risk_reasons?.map((reason, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 text-[#B7791F]"
                >
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-[#F4F7F5] p-4 text-sm text-[#5C6A80]">
            This is a rule-based preliminary assessment,
            not proof of authenticity or fraud. Final
            verification requires confirmation from the
            issuing company.
          </div>

          <Link
            href="/dashboard/candidate"
            className="hs-btn"
          >
            View dashboard
          </Link>
        </div>
      )}
    </>
  );
}