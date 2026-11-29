import { RoleSubpageTemplate } from "@/components/dashboard/ModuleViews";
import { ADMIN_SUBPAGES } from "@/lib/dashboard-pages";

export default function AdminCompanyRequestsPage() {
  return <RoleSubpageTemplate config={ADMIN_SUBPAGES["company-requests"]} />;
}
