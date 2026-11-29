import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/supabase/require-role";

export default async function CandidateDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("admin");

  return (
    <DashboardShell role="admin">
      {children}
    </DashboardShell>
  );
}