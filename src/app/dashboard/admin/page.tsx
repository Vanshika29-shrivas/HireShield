import { RoleOverviewTemplate } from "@/components/dashboard/ModuleViews";
import { ROLE_OVERVIEW_CONFIG } from "@/lib/dashboard-pages";

export default function AdminOverviewPage() {
  return <RoleOverviewTemplate config={ROLE_OVERVIEW_CONFIG.admin} />;
}
