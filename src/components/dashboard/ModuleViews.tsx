import Link from "next/link";
import {
  EmptyTableScaffold,
  KpiStrip,
  PageHeader,
  PolicyBanner,
  SectionCard,
} from "@/components/dashboard/DashboardPrimitives";
import {
  RoleOverviewConfig,
  SubpageConfig,
} from "@/lib/dashboard-pages";
import { UserRole } from "@/lib/types";

const OVERVIEW_KPIS: Record<
  UserRole,
  { value: string; label: string; tone: "g" | "r" | "b" }[]
> = {
  admin: [
    { value: "—", label: "companies awaiting approval", tone: "r" },
    { value: "—", label: "open fraud cases", tone: "r" },
    { value: "—", label: "blacklisted entities", tone: "b" },
    { value: "—", label: "appeals to decide", tone: "g" },
  ],
  company: [
    { value: "—", label: "HR professionals", tone: "g" },
    { value: "—", label: "offers on record", tone: "b" },
    { value: "—", label: "verification checks", tone: "g" },
    { value: "—", label: "fraud alerts", tone: "r" },
  ],
  hr: [
    { value: "—", label: "offers uploaded", tone: "g" },
    { value: "—", label: "awaiting verification", tone: "b" },
    { value: "—", label: "consent requests", tone: "g" },
    { value: "—", label: "suspicious offers", tone: "r" },
  ],
  candidate: [
    { value: "—", label: "offers uploaded", tone: "b" },
    { value: "—", label: "verified genuine", tone: "g" },
    { value: "—", label: "needs attention", tone: "r" },
    { value: "—", label: "access requests", tone: "g" },
  ],
};

export function RoleOverviewTemplate({ config }: { config: RoleOverviewConfig }) {
  return (
    <>
      <PageHeader
        eyebrow={config.eyebrow}
        title={config.title}
        description={config.description}
        badgeText={config.role.toUpperCase()}
        badgeVariant={
          config.role === "candidate"
            ? "ok"
            : config.role === "hr"
            ? "warn"
            : "bad"
        }
      />

      <KpiStrip items={OVERVIEW_KPIS[config.role]} />

      <PolicyBanner
        variant={config.policyBanner.variant}
        title={config.policyBanner.title}
        description={config.policyBanner.description}
      />

      {config.role === "candidate" && (
        <div className="hs-card hs-pad space-y-3">
          <h3>Offer verification lifecycle (structure)</h3>
          <p className="text-[13px] text-[#5C6A80]">
            Each uploaded offer moves through four sequential verification
            stages before compensation becomes eligible for consented sharing.
          </p>
          <div className="hs-trk">
            <div className="d">1. Uploaded</div>
            <div>2. Matched to company record</div>
            <div>3. Duplicate check passed</div>
            <div>4. Pay verified</div>
          </div>
        </div>
      )}

      <SectionCard
        title="Workspace modules"
        subtitle="Select a module below or from the sidebar navigation."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {config.quickModules.map((mod) => (
            <Link
              key={mod.href}
              href={mod.href}
              className="hs-card p-5 hover:border-[#1B2B4A] transition-colors flex flex-col justify-between gap-2 no-underline"
            >
              <div>
                <h3>{mod.title}</h3>
                <p className="text-[15px] text-[#5C6A80] mt-1">
                  {mod.description}
                </p>
              </div>
              <span className="text-[13px] font-semibold text-[#358A2D] mt-2">
                Open module →
              </span>
            </Link>
          ))}
        </div>
      </SectionCard>

      <EmptyTableScaffold
        columns={["When", "Actor", "Activity"]}
        emptyTitle="Live activity log awaits Supabase connection"
        emptyDescription="KPI counts and chronological events populate here once authentication and PostgreSQL queries are wired in the next phase."
      />
    </>
  );
}

export function RoleSubpageTemplate({ config }: { config: SubpageConfig }) {
  return (
    <>
      <PageHeader
        eyebrow={config.eyebrow}
        title={config.title}
        description={config.description}
        action={config.action}
      />

      {config.policyBanner && (
        <PolicyBanner
          variant={config.policyBanner.variant}
          title={config.policyBanner.title}
          description={config.policyBanner.description}
        />
      )}

      <EmptyTableScaffold
        columns={config.columns}
        emptyTitle={config.emptyTitle}
        emptyDescription={config.emptyDescription}
      />
    </>
  );
}
