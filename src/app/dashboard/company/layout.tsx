import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function CompanyDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell role="company">{children}</DashboardShell>;
}
