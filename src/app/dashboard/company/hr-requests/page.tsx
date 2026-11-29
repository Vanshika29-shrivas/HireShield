"use client";

import { FormEvent, useState } from "react";
import {
  EmptyTableScaffold,
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";
import { COMPANY_SUBPAGES } from "@/lib/dashboard-pages";

export default function CompanyHrRequestsPage() {
  const cfg = COMPANY_SUBPAGES["hr-requests"];
  const [inviteEmail, setInviteEmail] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const handleInvite = (e: FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) {
      setNotice("Enter the HR professional's official work email first.");
      return;
    }
    setNotice(
      "HR invitation form validated. Email invitations and authorisation toggles activate once Supabase is connected."
    );
    setInviteEmail("");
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

      <form onSubmit={handleInvite} className="hs-card hs-pad hs-inv">
        <div>
          <label htmlFor="invite-hr-email" className="hs-field-label mt-0">
            Invite an HR professional
          </label>
          <input
            id="invite-hr-email"
            type="email"
            className="hs-input"
            placeholder="name@company.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
          />
        </div>
        <button type="submit" className="hs-btn">
          Send invite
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
