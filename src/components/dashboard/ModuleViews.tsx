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
import { createClient } from "@/lib/supabase/server";

type Kpi = {
  value: string;
  label: string;
  tone: "g" | "r" | "b";
};

const OVERVIEW_KPIS: Record<UserRole, Kpi[]> = {
  admin: [
    { value: "\u2014", label: "companies awaiting approval", tone: "r" },
    { value: "\u2014", label: "open fraud cases", tone: "r" },
    { value: "\u2014", label: "blacklisted entities", tone: "b" },
    { value: "\u2014", label: "appeals to decide", tone: "g" },
  ],
  company: [
    { value: "\u2014", label: "HR professionals", tone: "g" },
    { value: "\u2014", label: "offers on record", tone: "b" },
    { value: "\u2014", label: "verification checks", tone: "g" },
    { value: "\u2014", label: "fraud alerts", tone: "r" },
  ],
  hr: [
    { value: "\u2014", label: "offers uploaded", tone: "g" },
    { value: "\u2014", label: "awaiting verification", tone: "b" },
    { value: "\u2014", label: "consent requests", tone: "g" },
    { value: "\u2014", label: "suspicious offers", tone: "r" },
  ],
  candidate: [
    { value: "\u2014", label: "offers uploaded", tone: "b" },
    { value: "\u2014", label: "verified genuine", tone: "g" },
    { value: "\u2014", label: "needs attention", tone: "r" },
    { value: "\u2014", label: "pending access requests", tone: "g" },
  ],
};

export async function RoleOverviewTemplate({
  config,
}: {
  config: RoleOverviewConfig;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const kpis = OVERVIEW_KPIS[config.role].map(
    (item) => ({ ...item })
  );

  const { data: offers, error: offersError } =
    await supabase
      .from("offers")
      .select(
        "id, company_name, job_title, status, risk_score, created_at"
      )
      .order("created_at", { ascending: false });

  const records = offers ?? [];

  if (config.role === "candidate" && user) {
    const { count, error: consentError } = await supabase
      .from("consent_requests")
      .select("id", { count: "exact", head: true })
      .eq("candidate_id", user.id)
      .eq("status", "pending");

    if (!offersError) {
      kpis[0].value = String(records.length);

      kpis[1].value = String(
        records.filter((o) => o.status === "verified").length
      );

      kpis[2].value = String(
        records.filter(
          (o) =>
            o.status === "suspicious" ||
            o.status === "rejected" ||
            (o.status === "pending" && (o.risk_score ?? 0) >= 60)
        ).length
      );
    }

    kpis[3].value = count === null ? "\u2014" : String(count);
  }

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

      <KpiStrip items={kpis} />

      <PolicyBanner
        variant={config.policyBanner.variant}
        title={config.policyBanner.title}
        description={config.policyBanner.description}
      />

      {config.role === "candidate" && (
        <div className="hs-card hs-pad space-y-3">
          <h3>Offer verification lifecycle</h3>

          <p className="text-[13px] text-[#5C6A80]">
            Track your offer from document submission
            to issuer verification.
          </p>

          <div className="hs-trk">
            <div>1. Uploaded</div>
            <div>2. Fingerprint checked</div>
            <div>3. Issuer review</div>
            <div>4. Verified</div>
          </div>

          <Link
            href="/dashboard/candidate/upload-offer"
            className="hs-btn"
          >
            Upload an offer letter
          </Link>
        </div>
      )}

      <SectionCard
        title="Workspace modules"
        subtitle="Manage your recruitment workspace."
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
                Open module &rarr;
              </span>
            </Link>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Recent offer records"
        subtitle="Records accessible to your account."
      >
        {offersError ? (
          <p role="alert">
            Unable to retrieve offer records.
          </p>
        ) : records.length === 0 ? (
          <p className="text-[#5C6A80]">
            No offers uploaded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {records.slice(0, 10).map((offer) => (
              <div
                key={offer.id}
                className="border border-[#E3E8EC] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <h3>{offer.company_name}</h3>
                  <p>{offer.job_title}</p>
                  <small className="text-[#5C6A80]">
                    {new Date(
                      offer.created_at
                    ).toLocaleDateString("en-IN")}
                  </small>
                </div>

                <div className="text-right">
                  <span
                    className={`hs-verdict ${offer.status === "verified"
                      ? "hs-v-ok"
                      : offer.status === "pending"
                        ? "hs-v-warn"
                        : "hs-v-bad"
                      }`}
                  >
                    {offer.status}
                  </span>

                  <p className="text-sm mt-2">
                    Risk score: {offer.risk_score ?? 0}/100
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </>
  );
}

export function RoleSubpageTemplate({
  config,
}: {
  config: SubpageConfig;
}) {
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
