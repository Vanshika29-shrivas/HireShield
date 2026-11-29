import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { OfferCheckerClient } from "@/components/OfferCheckerClient";

export default function VerifyOfferPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">
      <PublicNavbar />
      <main className="flex-1 hs-view">
        <div className="hs-wrap">
          <h1>Check an offer letter</h1>
          <p className="hs-sub">
            Choose a demonstration sample to see how results look. In the live
            product you upload your PDF or enter the reference printed on it
            after signing in.
          </p>
          <OfferCheckerClient />
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
