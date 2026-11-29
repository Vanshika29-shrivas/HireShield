"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  ClipboardList,
  FileSearch,
  FileText,
  FileUp,
  Fingerprint,
  Flag,
  History,
  KeyRound,
  LogOut,
  Menu,
  Shield,
  ShieldCheck,
  User,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ROLE_METADATA, ROLE_NAV_ITEMS } from "@/lib/navigation";
import { UserRole } from "@/lib/types";

const ICON_MAP: Record<string, LucideIcon> = {
  Shield,
  ShieldCheck,
  Building2,
  ClipboardList,
  KeyRound,
  Flag,
  FileSearch,
  Users,
  FileText,
  BadgeCheck,
  UserPlus,
  FileUp,
  Fingerprint,
  History,
  User,
  UserCheck,
  Wallet,
};

interface DashboardShellProps {
  role: UserRole;
  children: React.ReactNode;
}

const ROLE_VERDICT_CLASS: Record<UserRole, string> = {
  admin: "hs-v-bad",
  company: "hs-v-bad",
  hr: "hs-v-warn",
  candidate: "hs-v-ok",
};

export function DashboardShell({ role, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const meta = ROLE_METADATA[role];
  const navItems = ROLE_NAV_ITEMS[role];

  const isNavActive = (href: string) => {
    if (href === meta.basePath) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">
      {/* Sticky Reference Header */}
      <header className="hs-header">
        <div className="hs-wrap hs-bar justify-between">
          <div className="flex items-center gap-4">
            <BrandLogo href="/" />
            <span className={`hs-verdict hidden sm:inline-block ${ROLE_VERDICT_CLASS[role]}`}>
              {meta.title}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <span className="text-[13px] text-[#5C6A80] mr-1">
              Portal layout:
            </span>
            {(["candidate", "hr", "company", "admin"] as const).map((r) => {
              const target = ROLE_METADATA[r];
              const current = r === role;
              return (
                <Link
                  key={r}
                  href={target.basePath}
                  className={`hs-btn sm ${current ? "navy" : "alt"}`}
                >
                  {target.shortLabel}
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((p) => !p)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle dashboard navigation"
            className="lg:hidden p-2 rounded-[6px] border border-[#E3E8EC] text-[#1B2B4A]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Main Dashboard Container */}
      <main className="flex-1 hs-view">
        <div className="hs-wrap">
          <div className="hs-dash">
            {/* Sticky Left Sidebar */}
            <aside
              className={`hs-card hs-side ${
                mobileMenuOpen ? "block" : "hidden lg:grid"
              }`}
            >
              <div className="hs-me">
                <b>{meta.title} Portal</b>
                <small>{meta.hierarchyPosition}</small>
              </div>

              {navItems.map((item) => {
                const Icon = ICON_MAP[item.iconName] ?? FileText;
                const active = isNavActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className="hs-sn"
                  >
                    <Icon className="w-[19px] h-[19px] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <Link href="/login" className="hs-sn mt-2 border-t border-[#E3E8EC] pt-3">
                <LogOut className="w-[19px] h-[19px] shrink-0" aria-hidden="true" />
                <span>Sign out</span>
              </Link>
            </aside>

            {/* Content Stack */}
            <div className="hs-stack">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
