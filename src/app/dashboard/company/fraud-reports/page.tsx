import { RoleSubpageTemplate } from "@/components/dashboard/ModuleViews";
import { COMPANY_SUBPAGES } from "@/lib/dashboard-pages";

export default function CompanyFraudReportsPage() {
  return <RoleSubpageTemplate config={COMPANY_SUBPAGES["fraud-reports"]} />;
}
