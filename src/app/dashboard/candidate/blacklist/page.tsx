import { RoleSubpageTemplate } from "@/components/dashboard/ModuleViews";
import { CANDIDATE_SUBPAGES } from "@/lib/dashboard-pages";

export default function CandidateBlacklistPage() {
  return <RoleSubpageTemplate config={CANDIDATE_SUBPAGES["blacklist"]} />;
}
