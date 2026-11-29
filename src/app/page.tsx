import Link from "next/link";
import {
  Building2,
  FileText,
  Fingerprint,
  Flag,
  KeyRound,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { VerificationIllustration } from "@/components/VerificationIllustration";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">
      <PublicNavbar />

      <main className="flex-1">
        <section className="hs-view">
          <div className="hs-wrap">
            {/* Hero */}
            <div className="hs-hero">
              <div>
                <h1>Confirm an offer is real before you hand in your notice.</h1>
                <p className="hs-sub">
                  HireShield compares offer letters with the employer’s own
                  records, flags copies and forgeries, and shares your pay
                  details only with people you approve.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/verify-offer" className="hs-btn">
                    Check an offer letter
                  </Link>
                  <Link href="/blacklist" className="hs-btn red">
                    View the blacklist
                  </Link>
                </div>
              </div>

              <VerificationIllustration />
            </div>

            {/* Stats Row with Thin Crimson Top Border */}
            <div className="hs-stats">
              <div>
                <b>4</b>
                <span>automatic checks on every letter</span>
              </div>
              <div>
                <b>1 in 1</b>
                <span>reference tied to one candidate</span>
              </div>
              <div>
                <b>0</b>
                <span>pay details shared without consent</span>
              </div>
              <div>
                <b>Evidence</b>
                <span>required for every blacklist entry</span>
              </div>
            </div>

            {/* Four Roles, One Trusted Record */}
            <div className="hs-sec">
              <h2>Four roles, one trusted record</h2>
              <div className="hs-cols">
                <article>
                  <div className="hs-ib">
                    <User className="w-[22px] h-[22px]" aria-hidden="true" />
                  </div>
                  <h3>Candidates</h3>
                  <p>
                    Upload the letter you received and see whether the company
                    issued it. Keep your pay history in a private vault.
                  </p>
                </article>

                <article>
                  <div className="hs-ib">
                    <Users className="w-[22px] h-[22px]" aria-hidden="true" />
                  </div>
                  <h3>HR professionals</h3>
                  <p>
                    Issue each letter with a unique reference and signed
                    fingerprint. Flag discrepancies the moment an offer changes.
                  </p>
                </article>

                <article>
                  <div className="hs-ib">
                    <Building2 className="w-[22px] h-[22px]" aria-hidden="true" />
                  </div>
                  <h3>Companies</h3>
                  <p>
                    Show that your offers are genuine, manage authorised HR
                    accounts, and learn when a forged letter circulates in your
                    name.
                  </p>
                </article>

                <article>
                  <div className="hs-ib">
                    <ShieldCheck className="w-[22px] h-[22px]" aria-hidden="true" />
                  </div>
                  <h3>Platform admins</h3>
                  <p>
                    Approve companies, issue private passkeys, investigate fraud
                    reports with evidence, and manage appeals.
                  </p>
                </article>
              </div>
            </div>

            {/* How a Letter Gets Verified */}
            <div className="hs-sec">
              <h2>How a letter gets verified</h2>
              <div className="hs-steps">
                <div>
                  <div className="hs-step-ib">
                    <FileText className="w-[22px] h-[22px]" aria-hidden="true" />
                  </div>
                  <h4>HR uploads the offer</h4>
                  <p>
                    The letter is fingerprinted with SHA-256 and tied to the
                    company’s verified record.
                  </p>
                </div>

                <div>
                  <div className="hs-step-ib">
                    <Fingerprint className="w-[22px] h-[22px]" aria-hidden="true" />
                  </div>
                  <h4>Candidate checks their copy</h4>
                  <p>The two fingerprints and offer terms are compared directly.</p>
                </div>

                <div>
                  <div className="hs-step-ib">
                    <Flag className="w-[22px] h-[22px]" aria-hidden="true" />
                  </div>
                  <h4>Duplicates are flagged</h4>
                  <p>
                    One letter reused by several people, or altered terms, is
                    surfaced for review.
                  </p>
                </div>

                <div>
                  <div className="hs-step-ib">
                    <KeyRound className="w-[22px] h-[22px]" aria-hidden="true" />
                  </div>
                  <h4>You control who sees pay</h4>
                  <p>
                    Unrelated employers and HR teams see compensation only after
                    you approve.
                  </p>
                </div>
              </div>
            </div>

            {/* Dark Navy CTA Band with Crimson Edge */}
            <div className="hs-band">
              <div>
                <h2 className="text-white">
                  Check the letter in your inbox today
                </h2>
                <p>
                  Compare an offer letter against verified employer records, or
                  create a role-specific account to get started.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link href="/verify-offer" className="hs-btn">
                  Check an offer letter
                </Link>
                <Link href="/report-fraud" className="hs-btn red">
                  Report fraud
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
