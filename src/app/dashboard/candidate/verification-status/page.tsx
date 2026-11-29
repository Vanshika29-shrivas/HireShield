import { RoleSubpageTemplate } from "@/components/dashboard/ModuleViews";
import { CANDIDATE_SUBPAGES } from "@/lib/dashboard-pages";

export default function CandidateVerificationStatusPage() {
  return <RoleSubpageTemplate config={CANDIDATE_SUBPAGES["verification-status"]} />;
}
