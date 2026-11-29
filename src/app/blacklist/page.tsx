import { ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { FraudReportForm } from "@/components/FraudReportForm";

export default function BlacklistPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">
      <PublicNavbar />
      <main className="flex-1 hs-view">
        <div className="hs-wrap">
          <h1>Public blacklist</h1>
          <p className="hs-sub">
            A company is listed only after reviewers confirm the evidence.
            Reports still under review stay private to Platform Admins.
          </p>

          <div className="hs-g3">
            {/* Left Table Card */}
            <div className="hs-card overflow-hidden">
              <div className="hs-table-wrap">
                <table className="hs-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Reason and evidence</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td colSpan={3} className="py-14 text-center text-[#5C6A80]">
                        <ShieldCheck
                          className="w-8 h-8 mx-auto mb-2.5 text-[#CBD5E1]"
                          aria-hidden="true"
                        />
                        <p className="font-medium text-[#1B2B4A]">
                          No live blacklist records displayed prior to database
                          connection
                        </p>
                        <small className="max-w-md mx-auto">
                          Verified blacklist entries populate directly from
                          Supabase PostgreSQL once Platform Admin evidence
                          review is connected.
                        </small>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Fraud Report Form */}
            <FraudReportForm />
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
