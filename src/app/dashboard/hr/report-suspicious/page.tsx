import { FraudReportForm } from "@/components/FraudReportForm";
import {
  EmptyTableScaffold,
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";
import { HR_SUBPAGES } from "@/lib/dashboard-pages";

export default function HrReportSuspiciousPage() {
  const cfg = HR_SUBPAGES["report-suspicious"];
  return (
    <>
      <PageHeader
        eyebrow={cfg.eyebrow}
        title={cfg.title}
        description={cfg.description}
      />

      <PolicyBanner
        variant="danger"
        title={cfg.policyBanner!.title}
        description={cfg.policyBanner!.description}
      />

      <div className="max-w-[640px]">
        <FraudReportForm />
      </div>

      <EmptyTableScaffold
        columns={cfg.columns}
        emptyTitle={cfg.emptyTitle}
        emptyDescription={cfg.emptyDescription}
      />
    </>
  );
}
