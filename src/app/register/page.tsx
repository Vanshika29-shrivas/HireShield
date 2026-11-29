import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { RoleSelector } from "@/components/auth/RoleSelector";

export default function ChooseRegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">
      <PublicNavbar />
      <main className="flex-1 hs-view">
        <div className="hs-wrap">
          <RoleSelector mode="register" />
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
