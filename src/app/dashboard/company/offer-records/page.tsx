import { FileText } from "lucide-react";
import {
  EmptyTableScaffold,
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";
import { COMPANY_SUBPAGES } from "@/lib/dashboard-pages";

export default function CompanyOfferRecordsPage() {
  const cfg = COMPANY_SUBPAGES["offer-records"];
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

      <div className="hs-drop">
        <FileText
          className="w-[30px] h-[30px] mx-auto mb-1.5 text-[#3E5F8A]"
          aria-hidden="true"
        />
        <p className="font-medium text-[#1B2B4A]">
          Drop genuine offer records here, or browse PDF files
        </p>
        <p className="text-[13px] mt-1">
          Files are fingerprinted with SHA-256 and stored privately for your
          verified company and authorised HR personnel.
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
