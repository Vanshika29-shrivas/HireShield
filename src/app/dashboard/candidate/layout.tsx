import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function CandidateDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell role="candidate">{children}</DashboardShell>;
}
