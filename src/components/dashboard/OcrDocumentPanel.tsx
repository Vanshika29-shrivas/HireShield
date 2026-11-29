"use client";

import { useState } from "react";
import { CheckCircle2, FileText, FileUp, PencilLine } from "lucide-react";

interface ExtractedFields {
  candidateName: string;
  companyName: string;
  designation: string;
  compensation: string;
  joiningDate: string;
  offerReference: string;
}

const SAMPLE_EXTRACTION: ExtractedFields = {
  candidateName: "Sample Candidate",
  companyName: "Sample Issuing Employer Ltd.",
  designation: "Software Engineer",
  compensation: "Sample Package (Demo)",
  joiningDate: "2026-12-15",
  offerReference: "DEMO-2026-04417",
};

const EMPTY_EXTRACTION: ExtractedFields = {
  candidateName: "",
  companyName: "",
  designation: "",
  compensation: "",
  joiningDate: "",
  offerReference: "",
};

const PIPELINE_STEPS = [
  "SHA-256 hash computed",
  "PDF layout & text OCR",
  "Entity & pay extraction",
  "Ready for review",
];

interface OcrDocumentPanelProps {
  audienceLabel?: string;
}

export function OcrDocumentPanel({
  audienceLabel = "Offer Letter OCR & Field Extraction",
}: OcrDocumentPanelProps) {
  const [fileName, setFileName] = useState<string>("sample-offer-demo.pdf");
  const [stage, setStage] = useState<number>(4);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fields, setFields] = useState<ExtractedFields>(SAMPLE_EXTRACTION);
  const [editedKeys, setEditedKeys] = useState<Set<keyof ExtractedFields>>(
    new Set()
  );
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const runSimulatedOcr = (nextName: string) => {
    setFileName(nextName);
    setSavedMessage(null);
    setEditedKeys(new Set());
    setIsProcessing(true);
    setStage(1);

    setTimeout(() => setStage(2), 220);
    setTimeout(() => setStage(3), 460);
    setTimeout(() => {
      setStage(4);
      setFields(SAMPLE_EXTRACTION);
      setIsProcessing(false);
    }, 720);
  };

  const handleFieldChange = (key: keyof ExtractedFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setEditedKeys((prev) => new Set(prev).add(key));
    setSavedMessage(null);
  };

  const handleConfirm = () => {
    setSavedMessage(
      "Edited OCR fields validated in UI state. Persistence to Supabase PostgreSQL will connect in the backend phase."
    );
  };

  const handleReset = () => {
    setFields(EMPTY_EXTRACTION);
    setEditedKeys(new Set());
    setStage(0);
    setFileName("No file selected");
    setSavedMessage(null);
  };

  const progressPct = stage === 0 ? 0 : Math.min(stage * 25, 100);

  return (
    <section className="hs-card overflow-hidden">
      <div className="px-6 py-4 border-b border-[#E3E8EC] bg-[#F4F7F5] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3>{audienceLabel}</h3>
          <p className="text-[13px] text-[#5C6A80]">
            Prototype Demonstration Data — Simulated OCR extraction (review and
            edit fields manually before submission)
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => runSimulatedOcr("sample-offer-demo.pdf")}
            className="hs-btn sm navy"
          >
            Simulate OCR extraction
          </button>
          <button type="button" onClick={handleReset} className="hs-btn sm alt">
            Clear fields
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Upload Dropzone + Processing Progress */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6 hs-drop p-5">
            <FileUp
              className="w-7 h-7 mx-auto mb-1.5 text-[#3E5F8A]"
              aria-hidden="true"
            />
            <p className="font-medium text-[#1B2B4A]">
              Upload offer letter PDF or scan
            </p>
            <p className="text-[13px] mt-0.5">
              Active file: <span className="font-mono">{fileName}</span>
            </p>
            <div className="mt-3 max-w-xs mx-auto">
              <input
                type="file"
                accept=".pdf,image/*"
                className="hs-input"
                onChange={(e) => {
                  const chosen = e.target.files?.[0];
                  if (chosen) runSimulatedOcr(chosen.name);
                }}
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between text-[15px]">
              <span className="font-semibold text-[#1B2B4A]">
                Document processing progress
              </span>
              <span className="text-[13px] font-semibold text-[#358A2D]">
                {isProcessing ? "Extracting..." : `${progressPct}%`}
              </span>
            </div>

            <div
              className="w-full h-2.5 bg-[#E3E8EC] rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#358A2D] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="hs-trk">
              {PIPELINE_STEPS.map((label, idx) => (
                <div key={label} className={stage >= idx + 1 ? "d" : ""}>
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Split Document Preview & Editable Extracted Information */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Document Preview */}
          <div className="lg:col-span-5 hs-card overflow-hidden">
            <div className="hs-rep-h">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-4 h-4" aria-hidden="true" />
                Document preview (demo)
              </span>
              <span className="hs-verdict hs-v-ok">OCR Ready</span>
            </div>

            <div className="hs-doc border-r-0">
              <div className="co">
                {fields.companyName || "Issuing Company Name"}
              </div>
              <p className="text-[13px] text-[#5C6A80] mt-1">
                Ref: {fields.offerReference || "—"}
              </p>
              <div className="ln" style={{ width: "62%" }} />

              <p className="text-[13px] text-[#1B2B4A] mt-3">
                Recipient:{" "}
                <strong>{fields.candidateName || "Candidate Name"}</strong>
              </p>
              <p className="text-[13px] text-[#5C6A80]">
                Role: {fields.designation || "Designation"} · Joining:{" "}
                {fields.joiningDate || "—"}
              </p>

              <div className="hl">
                Annual compensation
                <b>{fields.compensation || "—"}</b>
              </div>

              <div className="ln" />
              <div className="ln" style={{ width: "80%" }} />
              <div className="sig">Authorised HR Signatory</div>
            </div>
          </div>

          {/* Editable Extracted Fields */}
          <div className="lg:col-span-7 border border-[#E3E8EC] rounded-[10px] p-5 bg-white">
            <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-[#E3E8EC]">
              <div className="flex items-center gap-2">
                <PencilLine
                  className="w-4 h-4 text-[#3E5F8A]"
                  aria-hidden="true"
                />
                <h4>Extracted information (editable)</h4>
              </div>
              {editedKeys.size > 0 && (
                <span className="text-[13px] text-[#8F6419] font-medium">
                  {editedKeys.size} field{editedKeys.size > 1 ? "s" : ""} edited
                  manually
                </span>
              )}
            </div>

            <div className="hs-two mt-2">
              {(
                [
                  ["candidateName", "Candidate name", "text"],
                  ["companyName", "Company name", "text"],
                  ["designation", "Designation", "text"],
                  ["compensation", "Compensation", "text"],
                  ["joiningDate", "Joining date", "date"],
                  ["offerReference", "Offer reference number", "text"],
                ] as const
              ).map(([key, label, type]) => (
                <div key={key}>
                  <label htmlFor={`ocr-${key}`} className="hs-field-label">
                    {label}
                    {editedKeys.has(key) && (
                      <span className="ml-1.5 text-[12px] text-[#8F6419]">
                        (Edited)
                      </span>
                    )}
                  </label>
                  <input
                    id={`ocr-${key}`}
                    type={type}
                    className="hs-input"
                    value={fields[key]}
                    onChange={(e) => handleFieldChange(key, e.target.value)}
                  />
                </div>
              ))}
            </div>

            {savedMessage && (
              <div className="hs-note flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-[#358A2D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{savedMessage}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleConfirm}
                className="hs-btn sm"
              >
                Confirm extracted fields
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
