import Link from "next/link";
import { Wallet, ShieldCheck, FileUp } from "lucide-react";
import {
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";
import { CANDIDATE_SUBPAGES } from "@/lib/dashboard-pages";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CandidateCompensationRecordsPage() {
  const cfg = CANDIDATE_SUBPAGES["compensation-records"];
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, approval_status")
    .eq("id", user.id)
    .single();

  if (
    !profile ||
    profile.role !== "candidate" ||
    profile.approval_status !== "approved"
  ) {
    redirect("/login");
  }

  const { data: records, error } = await supabase
    .from("offers")
    .select(`
      id,
      company_name,
      job_title,
      annual_salary,
      currency,
      status,
      created_at
    `)
    .eq("candidate_id", user.id)
    .eq("status", "verified")
    .not("annual_salary", "is", null)
    .order("created_at", { ascending: false });

  const offers = records || [];

  function formatSalary(amount: number, currency: string) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  }

  return (
    <>
      <PageHeader
        eyebrow={cfg.eyebrow}
        title={cfg.title}
        description={cfg.description}
      />

      <PolicyBanner
        variant="success"
        title="Strictly Consent-Protected Vault"
        description="Your compensation records remain private. Access by unrelated HR professionals requires your explicit, active consent."
      />

      <div className="hs-card hs-pad">
        <Wallet size={24} className="text-[#358A2D]" />

        <p className="mt-3 text-sm text-[#5C6A80]">
          Verified Offer Records
        </p>

        <div className="hs-big">
          {error ? "—" : offers.length}
        </div>
      </div>

      <section className="hs-card hs-pad">
        <h3 className="mb-4">
          Your Compensation Records
        </h3>

        {error ? (
          <p role="alert" className="text-red-700">
            Unable to retrieve compensation records.
          </p>
        ) : offers.length === 0 ? (
          <div className="py-8 text-center">
            <FileUp
              size={32}
              className="mx-auto text-[#5C6A80]"
            />

            <p className="mt-3 text-sm text-[#5C6A80]">
              No verified compensation records available yet.
            </p>

            <Link
              href="/dashboard/candidate/upload-offer"
              className="mt-4 inline-block rounded-lg bg-[#358A2D] px-4 py-2 text-sm text-white"
            >
              Upload an offer letter
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="rounded-xl border border-slate-200 border-t-4 border-t-[#358A2D] p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">
                    {offer.company_name}
                  </h3>

                  <ShieldCheck
                    size={22}
                    className="text-[#358A2D]"
                  />
                </div>

                <p className="mt-1 text-sm text-[#5C6A80]">
                  {offer.job_title}
                </p>

                <p className="mt-5 text-xs text-[#5C6A80]">
                  Annual Compensation
                </p>

                <p className="mt-1 text-3xl font-bold text-[#358A2D]">
                  {formatSalary(
                    Number(offer.annual_salary),
                    offer.currency || "INR"
                  )}
                </p>

                <div className="mt-4">
                  <span className="hs-verdict hs-v-ok">
                    Offer Verified
                  </span>
                </div>

                <p className="mt-3 text-xs text-[#5C6A80]">
                  Uploaded:{" "}
                  {new Date(
                    offer.created_at
                  ).toLocaleDateString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 rounded-lg border border-slate-200 p-4">
          <h4 className="font-semibold">
            Manage Compensation Access
          </h4>

          <p className="mt-2 text-sm text-[#5C6A80]">
            Review, approve, deny or revoke requests to access
            your compensation information.
          </p>

          <Link
            href="/dashboard/candidate/compensation-requests"
            className="mt-4 inline-block rounded-lg bg-[#358A2D] px-4 py-2 text-sm text-white"
          >
            Manage Privacy & Consent
          </Link>
        </div>
      </section>
    </>
  );
}