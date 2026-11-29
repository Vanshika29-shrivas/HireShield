import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function HrDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell role="hr">{children}</DashboardShell>;
}
