import { RoleSubpageTemplate } from "@/components/dashboard/ModuleViews";
import { HR_SUBPAGES } from "@/lib/dashboard-pages";

export default function HrVerificationRequestsPage() {
  return <RoleSubpageTemplate config={HR_SUBPAGES["verification-requests"]} />;
}
