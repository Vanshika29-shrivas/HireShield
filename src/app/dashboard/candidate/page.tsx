import { RoleOverviewTemplate } from "@/components/dashboard/ModuleViews";
import { ROLE_OVERVIEW_CONFIG } from "@/lib/dashboard-pages";

export default function CandidateOverviewPage() {
  return <RoleOverviewTemplate config={ROLE_OVERVIEW_CONFIG.candidate} />;
}
