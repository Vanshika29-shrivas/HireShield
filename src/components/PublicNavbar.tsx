"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { PUBLIC_NAV_LINKS } from "@/lib/navigation";

export function PublicNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="hs-header">
      <div className="hs-wrap hs-bar justify-between">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav aria-label="Main" className="hs-nav hidden lg:flex">
          {PUBLIC_NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-3">
          <Link href="/login" className="hs-btn alt">
            Login
          </Link>
          <Link href="/register" className="hs-btn">
            Register
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="lg:hidden p-2 rounded-[6px] border border-[#E3E8EC] text-[#1B2B4A]"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E3E8EC] bg-white px-6 py-4 space-y-2">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {PUBLIC_NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded-[6px] text-[15px] font-medium ${
                    active
                      ? "bg-[#FBEAEA] text-[#1B2B4A] font-semibold border-l-2 border-[#B3262E]"
                      : "text-[#5C6A80]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="pt-3 border-t border-[#E3E8EC] grid grid-cols-2 gap-3">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="hs-btn alt w-full"
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileOpen(false)}
              className="hs-btn w-full"
            >
              Register
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
