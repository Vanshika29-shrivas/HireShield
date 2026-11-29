import { RoleSubpageTemplate } from "@/components/dashboard/ModuleViews";
import { COMPANY_SUBPAGES } from "@/lib/dashboard-pages";

export default function CompanyOfferVerificationPage() {
  return <RoleSubpageTemplate config={COMPANY_SUBPAGES["offer-verification"]} />;
}
