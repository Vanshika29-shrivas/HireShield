import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { SplitAuthForm } from "@/components/auth/SplitAuthForm";

export default function CompanyRegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">
      <PublicNavbar />
      <main className="flex-1 hs-view">
        <div className="hs-wrap">
          <SplitAuthForm role="company" mode="register" />
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
