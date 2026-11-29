import { RoleSubpageTemplate } from "@/components/dashboard/ModuleViews";
import { HR_SUBPAGES } from "@/lib/dashboard-pages";

export default function HrVerificationHistoryPage() {
  return <RoleSubpageTemplate config={HR_SUBPAGES["verification-history"]} />;
}
