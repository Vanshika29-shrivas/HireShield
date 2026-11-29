"use client";

import { useState } from "react";
import {
  EmptyTableScaffold,
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";
import { CANDIDATE_SUBPAGES } from "@/lib/dashboard-pages";

const SAMPLE_CONSENT_POLICIES = [
  {
    id: "policy-1",
    title: "Require explicit approval per employer request (Sample Preference)",
    detail: "Default privacy lock · Unrelated employers cannot auto-view pay",
    defaultOn: true,
  },
  {
    id: "policy-2",
    title: "Automatic expiration window (7 days)",
    detail: "Approved third-party access expires automatically after 7 days",
    defaultOn: true,
  },
  {
    id: "policy-3",
    title: "Allow summary-only disclosure when approved",
    detail: "Share total compensation only unless full breakdown is granted",
    defaultOn: false,
  },
];

export default function CandidateConsentManagementPage() {
  const cfg = CANDIDATE_SUBPAGES["consent-management"];
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    "policy-1": true,
    "policy-2": true,
    "policy-3": false,
  });
  const [lastAction, setLastAction] = useState<string | null>(null);

  const flipToggle = (id: string, title: string) => {
    setToggles((prev) => {
      const next = !prev[id];
      setLastAction(
        `${title}: ${next ? "Enabled" : "Disabled"} (UI preview state)`
      );
      return { ...prev, [id]: next };
    });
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
        title="Granular Consent Lifecycle"
        description="Supports explicit approval, denial, time-bound expiration, and immediate revocation at any time."
      />

      <div className="hs-card hs-pad max-w-[720px]">
        <div className="flex items-center justify-between gap-3 mb-2">
          <h3>Consent &amp; disclosure controls</h3>
          <span className="text-[13px] text-[#5C6A80]">Interactive UI</span>
        </div>

        {SAMPLE_CONSENT_POLICIES.map((item) => {
          const checked = toggles[item.id];
          return (
            <div key={item.id} className="hs-sw">
              <div>
                <h4>{item.title}</h4>
                <p>{item.detail}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={item.title}
                onClick={() => flipToggle(item.id, item.title)}
                className="hs-tg"
              />
            </div>
          );
        })}

        {lastAction && (
          <p className="hs-note mt-4">{lastAction}</p>
        )}
      </div>

      <EmptyTableScaffold
        columns={cfg.columns}
        emptyTitle={cfg.emptyTitle}
        emptyDescription={cfg.emptyDescription}
      />
    </>
  );
}
