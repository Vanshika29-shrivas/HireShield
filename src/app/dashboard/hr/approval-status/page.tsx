import { RoleSubpageTemplate } from "@/components/dashboard/ModuleViews";
import { HR_SUBPAGES } from "@/lib/dashboard-pages";

export default function HrApprovalStatusPage() {
  return <RoleSubpageTemplate config={HR_SUBPAGES["approval-status"]} />;
}
