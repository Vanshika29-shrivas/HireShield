import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { FraudReportForm } from "@/components/FraudReportForm";

export default function ReportFraudPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">
      <PublicNavbar />
      <main className="flex-1 hs-view">
        <div className="hs-wrap">
          <h1>Report suspected fraud</h1>
          <p className="hs-sub">
            Submit forged offer letters, advance-fee recruitment demands, or
            impersonated HR correspondence with supporting evidence.
          </p>

          <div className="hs-g3">
            <FraudReportForm />

            <div className="hs-card hs-pad space-y-4">
              <h3>How fraud reports are reviewed</h3>
              <div className="hs-note mt-0">
                Suspicious indicators (such as SHA-256 hash mismatches or
                reused files) trigger investigation and are never treated alone
                as proof of fraud.
              </div>
              <ul className="space-y-3 text-[15px] text-[#5C6A80] list-disc pl-5">
                <li>
                  Attach original PDF copies, email headers, or payment receipts
                  as evidence.
                </li>
                <li>
                  Platform Admins review evidence privately before any entity is
                  added to the public blacklist.
                </li>
                <li>
                  Signed-in Candidates and HR Professionals can track report
                  progress inside their portal.
                </li>
              </ul>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link href="/login/candidate" className="hs-btn alt sm">
                  Candidate sign in
                </Link>
                <Link href="/login/hr" className="hs-btn alt sm">
                  HR sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
