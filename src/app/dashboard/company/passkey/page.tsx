import {
  EmptyTableScaffold,
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";
import { COMPANY_SUBPAGES } from "@/lib/dashboard-pages";

export default function CompanyPasskeyPage() {
  const cfg = COMPANY_SUBPAGES["passkey"];
  return (
    <>
      <PageHeader
        eyebrow={cfg.eyebrow}
        title={cfg.title}
        description={cfg.description}
      />

      <PolicyBanner
        variant="warning"
        title={cfg.policyBanner!.title}
        description={cfg.policyBanner!.description}
      />

      <div className="hs-card hs-pad max-w-[640px]">
        <h4 className="text-[#5C6A80]">Your private company passkey</h4>
        <div className="hs-pk my-3.5 text-[#1B2B4A]">HS-••••-••••</div>
        <div className="flex flex-wrap gap-3">
          <button type="button" disabled className="hs-btn sm">
            Reveal (requires live session)
          </button>
          <button type="button" disabled className="hs-btn alt sm">
            Copy passkey
          </button>
        </div>
        <p className="hs-note">
          Share it only with HR staff you trust. They must also be authorised by
          you before they can upload or verify offers. Only a Platform Admin can
          issue or reset a company passkey.
        </p>
      </div>

      <EmptyTableScaffold
        columns={cfg.columns}
        emptyTitle={cfg.emptyTitle}
        emptyDescription={cfg.emptyDescription}
      />
    </>
  );
}
