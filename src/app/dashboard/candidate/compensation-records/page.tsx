import { FileUp } from "lucide-react";
import {
  EmptyTableScaffold,
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";
import { CANDIDATE_SUBPAGES } from "@/lib/dashboard-pages";

export default function CandidateCompensationRecordsPage() {
  const cfg = CANDIDATE_SUBPAGES["compensation-records"];
  return (
    <>
      <PageHeader
        eyebrow={cfg.eyebrow}
        title={cfg.title}
        description={cfg.description}
      />

      <PolicyBanner
        variant="success"
        title="Strictly Consent-Protected Vault"
        description="Compensation figures verified from genuine offer letters remain private to you. Unrelated companies or HRs can inspect them only with your active consent."
      />

      {/* Reference Compensation Vault Visual Breakdown (Illustrative Structure) */}
      <div className="hs-card hs-pad max-w-[720px]">
        <div className="flex items-center justify-between gap-3">
          <h3>Compensation breakdown structure</h3>
          <span className="hs-verdict hs-v-ok">Vault Layout</span>
        </div>
        <div className="hs-big">—</div>
        <p className="text-[13px] text-[#5C6A80] mt-1">
          Awaiting a verified genuine offer letter to compute verified base,
          variable, and equity totals.
        </p>

        <div className="hs-bar2" aria-hidden="true">
          <i style={{ width: "68%", background: "var(--green)" }} />
          <i style={{ width: "20%", background: "var(--blue)" }} />
          <i style={{ width: "12%", background: "var(--amber)" }} />
        </div>

        <div className="hs-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-[#358A2D] inline-block" />
          <span>Fixed / Base Pay</span>
          <span className="text-[#5C6A80]">Pending verification</span>

          <span className="w-2.5 h-2.5 rounded-full bg-[#3E5F8A] inline-block" />
          <span>Performance Bonus / Variable</span>
          <span className="text-[#5C6A80]">Pending verification</span>

          <span className="w-2.5 h-2.5 rounded-full bg-[#8F6419] inline-block" />
          <span>Equity / Joining Benefits</span>
          <span className="text-[#5C6A80]">Pending verification</span>
        </div>
      </div>

      <EmptyTableScaffold
        columns={cfg.columns}
        emptyTitle={cfg.emptyTitle}
        emptyDescription={cfg.emptyDescription}
        icon={FileUp}
        actionLabel="Upload an offer letter"
        actionHref="/dashboard/candidate/upload-offer"
      />
    </>
  );
}
