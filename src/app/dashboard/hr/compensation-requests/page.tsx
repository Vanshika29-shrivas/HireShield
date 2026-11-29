"use client";

import { FormEvent, useState } from "react";
import {
  EmptyTableScaffold,
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";
import { HR_SUBPAGES } from "@/lib/dashboard-pages";

export default function HrCompensationRequestsPage() {
  const cfg = HR_SUBPAGES["compensation-requests"];
  const [candidateEmail, setCandidateEmail] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const handleRequest = (e: FormEvent) => {
    e.preventDefault();
    if (!candidateEmail.trim()) {
      setNotice("Enter the candidate’s email address first.");
      return;
    }
    setNotice(
      "Consent request form validated. Candidate approval notifications activate once Supabase is connected."
    );
    setCandidateEmail("");
  };

  return (
    <>
      <PageHeader
        eyebrow={cfg.eyebrow}
        title={cfg.title}
        description={cfg.description}
      />

      <PolicyBanner
        variant="success"
        title={cfg.policyBanner!.title}
        description={cfg.policyBanner!.description}
      />

      <form onSubmit={handleRequest} className="hs-card hs-pad hs-inv">
        <div>
          <label htmlFor="cand-consent-email" className="hs-field-label mt-0">
            Candidate email
          </label>
          <input
            id="cand-consent-email"
            type="email"
            className="hs-input"
            placeholder="candidate@example.com"
            value={candidateEmail}
            onChange={(e) => setCandidateEmail(e.target.value)}
          />
        </div>
        <button type="submit" className="hs-btn">
          Request consent
        </button>
      </form>

      {notice && <p className="hs-note mt-0">{notice}</p>}

      <EmptyTableScaffold
        columns={cfg.columns}
        emptyTitle={cfg.emptyTitle}
        emptyDescription={cfg.emptyDescription}
      />
    </>
  );
}
