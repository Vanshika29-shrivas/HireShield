import { RoleSubpageTemplate } from "@/components/dashboard/ModuleViews";
import { ADMIN_SUBPAGES } from "@/lib/dashboard-pages";

export default function AdminBlacklistPage() {
  return <RoleSubpageTemplate config={ADMIN_SUBPAGES["blacklist"]} />;
}
