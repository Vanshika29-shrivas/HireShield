"use client";

import { FormEvent, useState } from "react";
import { FileText } from "lucide-react";
import {
  EmptyTableScaffold,
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";
import { HR_SUBPAGES } from "@/lib/dashboard-pages";

export default function HrUploadOfferPage() {
  const cfg = HR_SUBPAGES["upload-offer"];
  const [candidateName, setCandidateName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [refNumber, setRefNumber] = useState("");
  const [comp, setComp] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim() || !roleTitle.trim() || !refNumber.trim()) {
      setNotice(
        "Complete candidate name, role title, and offer reference number."
      );
      return;
    }
    setNotice(
      "Original offer upload form validated. SHA-256 archival and Supabase Storage upload connect in the backend phase."
    );
  };

  return (
    <>
      <PageHeader
        eyebrow={cfg.eyebrow}
        title={cfg.title}
        description={cfg.description}
      />

      <PolicyBanner
        variant="info"
        title={cfg.policyBanner!.title}
        description={cfg.policyBanner!.description}
      />

      <form onSubmit={handleSubmit} className="hs-card hs-pad max-w-[720px]">
        <div className="hs-two">
          <div>
            <label htmlFor="hr-up-name" className="hs-field-label">
              Candidate name
            </label>
            <input
              id="hr-up-name"
              type="text"
              className="hs-input"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="hr-up-role" className="hs-field-label">
              Role
            </label>
            <input
              id="hr-up-role"
              type="text"
              className="hs-input"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="hr-up-ref" className="hs-field-label">
              Reference number
            </label>
            <input
              id="hr-up-ref"
              type="text"
              className="hs-input"
              placeholder="OFFER-2026-..."
              value={refNumber}
              onChange={(e) => setRefNumber(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="hr-up-comp" className="hs-field-label">
              Annual compensation
            </label>
            <input
              id="hr-up-comp"
              type="text"
              className="hs-input"
              value={comp}
              onChange={(e) => setComp(e.target.value)}
            />
          </div>
        </div>

        <div className="hs-drop mt-5">
          <FileText
            className="w-[30px] h-[30px] mx-auto mb-1.5 text-[#3E5F8A]"
            aria-hidden="true"
          />
          <p>Attach the original offer letter (PDF)</p>
          <div className="mt-3 max-w-xs mx-auto">
            <input type="file" accept=".pdf" className="hs-input" />
          </div>
        </div>

        {notice && <p className="hs-note">{notice}</p>}

        <div className="mt-5">
          <button type="submit" className="hs-btn">
            Add to private archive
          </button>
        </div>
      </form>

      <EmptyTableScaffold
        columns={cfg.columns}
        emptyTitle={cfg.emptyTitle}
        emptyDescription={cfg.emptyDescription}
      />
    </>
  );
}
