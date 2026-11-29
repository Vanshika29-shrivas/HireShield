import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { SplitAuthForm } from "@/components/auth/SplitAuthForm";

export default function CandidateLoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">
      <PublicNavbar />
      <main className="flex-1 hs-view">
        <div className="hs-wrap">
          <SplitAuthForm role="candidate" mode="login" />
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
