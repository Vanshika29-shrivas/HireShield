"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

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
  Loader2,
  type LucideIcon,
} from "lucide-react";

import { BrandLogo } from "@/components/BrandLogo";
import { ROLE_METADATA, ROLE_NAV_ITEMS } from "@/lib/navigation";
import { UserRole } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";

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

interface UserProfile {
  id: string;
  full_name: string;
  role: UserRole;
  approval_status: string;
  company_id: string | null;
}

const ROLE_VERDICT_CLASS: Record<UserRole, string> = {
  admin: "hs-v-bad",
  company: "hs-v-bad",
  hr: "hs-v-warn",
  candidate: "hs-v-ok",
};

export function DashboardShell({
  role,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const [profile, setProfile] =
    useState<UserProfile | null>(null);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  const meta = ROLE_METADATA[role];
  const navItems = ROLE_NAV_ITEMS[role];

  useEffect(() => {
    let active = true;

    const supabase = createClient();

    const loadProfile = async () => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (authError || !user) {
          router.replace(`/login/${role}`);
          return;
        }

        const {
          data: userProfile,
          error: profileError,
        } = await supabase
          .from("profiles")
          .select(
            "id, full_name, role, approval_status, company_id"
          )
          .eq("id", user.id)
          .single();

        if (!active) return;

        if (profileError || !userProfile) {
          setError(
            "Unable to load your account profile."
          );
          return;
        }

        if (
          userProfile.approval_status !== "approved"
        ) {
          setError(
            "Your account is awaiting approval."
          );
          return;
        }

        if (userProfile.role === "admin") {
          const { data: assurance, error: mfaError } =
            await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

          if (!active) return;

          if (mfaError || assurance?.currentLevel !== "aal2") {
            router.replace("/admin-mfa");
            return;
          }
        }

        if (userProfile.role !== role) {
          const allowedRoles = [
            "candidate",
            "hr",
            "company",
          ];

          if (
            allowedRoles.includes(userProfile.role)
          ) {
            router.replace(
              `/dashboard/${userProfile.role}`
            );
          } else {
            router.replace("/login");
          }

          return;
        }

        setProfile(userProfile as UserProfile);
        setEmail(user.email ?? "");
      } catch {
        if (active) {
          setError(
            "Unable to verify your session. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event) => {
        if (event === "SIGNED_OUT" && active) {
          setProfile(null);
          router.replace(`/login/${role}`);
        }
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [role, router]);

  const handleLogout = async () => {
    if (signingOut) return;

    setSigningOut(true);
    setError("");

    try {
      const supabase = createClient();

      const { error: logoutError } =
        await supabase.auth.signOut();

      if (logoutError) throw logoutError;

      setProfile(null);
      router.replace(`/login/${role}`);
      router.refresh();
    } catch {
      setError(
        "Unable to sign out. Please try again."
      );
    } finally {
      setSigningOut(false);
    }
  };

  const isNavActive = (href: string) => {
    if (href === meta.basePath) {
      return pathname === href;
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  };

  const initials = profile?.full_name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join("") || "U";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7F5]">
        <div
          role="status"
          className="text-center p-8"
        >
          <Loader2 className="w-10 h-10 mx-auto animate-spin text-[#358A2D]" />

          <h2 className="mt-5 text-xl font-semibold text-[#1B2B4A]">
            Securing your workspace
          </h2>

          <p className="mt-2 text-[#5C6A80]">
            Verifying your identity and permissions...
          </p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7F5] p-6">
        <div className="hs-card max-w-md w-full p-8 text-center">
          <Shield className="w-12 h-12 mx-auto text-[#B3262E]" />

          <h2 className="text-2xl font-semibold mt-4 text-[#1B2B4A]">
            Access restricted
          </h2>

          <p
            role="alert"
            className="mt-3 text-[#5C6A80]"
          >
            {error ||
              "Please sign in using an authorized account."}
          </p>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="hs-btn mt-6"
          >
            {signingOut
              ? "Please wait..."
              : "Return to sign in"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">

      {/* Dashboard Header */}

      <header className="hs-header">
        <div className="hs-wrap hs-bar justify-between">

          <div className="flex items-center gap-4">
            <BrandLogo href={meta.basePath} />

            <span
              className={`hs-verdict hidden sm:inline-block ${ROLE_VERDICT_CLASS[role]}`}
            >
              {meta.title}
            </span>
          </div>

          {/* Authenticated User */}

          <div className="hidden md:flex items-center gap-4">

            <div className="flex items-center gap-2 text-[13px] text-[#358A2D]">
              <ShieldCheck className="w-4 h-4" />
              <span>Signed in</span>
            </div>

            <div className="w-px h-8 bg-[#E3E8EC]" />

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-full bg-[#E9F5E6] text-[#358A2D] flex items-center justify-center font-semibold">
                {initials}
              </div>

              <div className="max-w-[200px]">
                <p className="text-[14px] font-semibold truncate">
                  {profile.full_name}
                </p>

                <p className="text-[12px] text-[#5C6A80] truncate">
                  {email}
                </p>
              </div>

            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setMobileMenuOpen((previous) => !previous)
            }
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle dashboard navigation"
            className="lg:hidden p-2 rounded-[6px] border border-[#E3E8EC] text-[#1B2B4A]"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

        </div>
      </header>

      {/* Dashboard Content */}

      <main className="flex-1 hs-view">
        <div className="hs-wrap">

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-md border border-[#EFC0C3] bg-[#FBEAEA] text-[#B3262E]"
            >
              {error}
            </div>
          )}

          <div className="hs-dash">

            {/* Sidebar */}

            <aside
              className={`hs-card hs-side ${mobileMenuOpen
                  ? "block"
                  : "hidden lg:grid"
                }`}
            >

              {/* User Profile Summary */}

              <div className="hs-me">

                <div className="w-12 h-12 rounded-full bg-[#E9F5E6] text-[#358A2D] flex items-center justify-center text-lg font-semibold mb-3">
                  {initials}
                </div>

                <b>{profile.full_name}</b>

                <small className="break-all">
                  {email}
                </small>

                <small>
                  {meta.title} Portal
                </small>

                <span className="hs-verdict hs-v-ok mt-2">
                  Active account
                </span>

              </div>

              {/* Role-specific Navigation */}

              <nav aria-label="Dashboard navigation">

                {navItems.map((item) => {
                  const Icon =
                    ICON_MAP[item.iconName] ??
                    FileText;

                  const active =
                    isNavActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() =>
                        setMobileMenuOpen(false)
                      }
                      aria-current={
                        active ? "page" : undefined
                      }
                      className="hs-sn"
                    >
                      <Icon
                        className="w-[19px] h-[19px] shrink-0"
                        aria-hidden="true"
                      />

                      <span>{item.label}</span>
                    </Link>
                  );
                })}

              </nav>

              {/* Functional Logout */}

              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="hs-sn w-full text-left mt-2 border-t border-[#E3E8EC] pt-3 disabled:opacity-60"
              >

                {signingOut ? (
                  <Loader2
                    className="w-[19px] h-[19px] shrink-0 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <LogOut
                    className="w-[19px] h-[19px] shrink-0"
                    aria-hidden="true"
                  />
                )}

                <span>
                  {signingOut
                    ? "Signing out..."
                    : "Sign out"}
                </span>

              </button>

            </aside>

            {/* Role-specific Dashboard */}

            <div className="hs-stack">
              {children}
            </div>

          </div>
        </div>
      </main>

      {/* Copyright Footer */}

      <footer className="border-t border-[#E3E8EC] bg-white py-5">
        <div className="hs-wrap flex flex-wrap items-center justify-between gap-3">

          <p className="text-[13px] text-[#5C6A80]">
            © 2026 HireShield. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-[13px] text-[#5C6A80]">
            <ShieldCheck className="w-4 h-4 text-[#358A2D]" />
            Privacy-first recruitment
          </div>

        </div>
      </footer>

    </div>
  );
}
