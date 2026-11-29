import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function PublicFooter() {
  return (
    <footer className="hs-footer">
      <div className="hs-wrap flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <BrandLogo />
          <p className="text-[15px] text-[#5C6A80]">
            HireShield recruitment offer verification and fraud prevention platform.
            Any sample reports shown on public previews are clearly labeled
            demonstration data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[15px]">
          <Link href="/verify-offer" className="hover:text-[#1B2B4A]">
            Check an offer
          </Link>
          <Link href="/how-it-works" className="hover:text-[#1B2B4A]">
            How it works
          </Link>
          <Link href="/blacklist" className="hover:text-[#1B2B4A]">
            Blacklist
          </Link>
          <Link href="/report-fraud" className="hover:text-[#1B2B4A]">
            Report fraud
          </Link>
          <Link href="/login/admin" className="hover:text-[#1B2B4A]">
            Admin sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
