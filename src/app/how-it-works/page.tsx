import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";

const STEPS = [
  {
    title: "1. Admin verifies company identity",
    body: "Platform Admins inspect corporate incorporation and signatory documents before approving a company and issuing its unique private passkey.",
  },
  {
    title: "2. Company authorises HR staff",
    body: "HR professionals register using the company passkey and official work email, then wait for explicit company authorisation before uploading or verifying offers.",
  },
  {
    title: "3. HR archives original offer letters",
    body: "Authorised HRs upload authoritative offer PDFs to the company’s private vault, computing a unique SHA-256 fingerprint for deduplication and mismatch checks.",
  },
  {
    title: "4. Candidates verify & govern pay consent",
    body: "Candidates upload received letters to check authenticity, control compensation sharing with approval/expiration/revocation switches, and report fraud with evidence.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">
      <PublicNavbar />
      <main className="flex-1 hs-view">
        <div className="hs-wrap max-w-4xl">
          <h1>How HireShield works</h1>
          <p className="hs-sub">
            Every verification decision follows one unambiguous authority chain:
            HireShield Admin → Verified Company → Authorised HR → Verified Offer
            Letter.
          </p>

          <div className="mt-9 grid gap-5">
            {STEPS.map((s) => (
              <div key={s.title} className="hs-card hs-pad">
                <h3>{s.title}</h3>
                <p className="text-[15px] text-[#5C6A80] mt-2">{s.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/verify-offer" className="hs-btn">
              Check an offer letter
            </Link>
            <Link href="/register" className="hs-btn alt">
              Create an account
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
