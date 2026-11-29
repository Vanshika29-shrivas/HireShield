import { RoleSubpageTemplate } from "@/components/dashboard/ModuleViews";
import { COMPANY_SUBPAGES } from "@/lib/dashboard-pages";

export default function CompanyAuthorizedHrPage() {
  return <RoleSubpageTemplate config={COMPANY_SUBPAGES["authorized-hr"]} />;
}
