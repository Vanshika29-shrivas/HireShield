import Link from "next/link";
import { Building2, ShieldCheck, User, Users } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { ROLE_METADATA } from "@/lib/navigation";

export default function DashboardIndexPage() {
  const cards = [
    {
      role: "candidate" as const,
      icon: User,
      cardClass: "",
    },
    {
      role: "hr" as const,
      icon: Users,
      cardClass: "b",
    },
    {
      role: "company" as const,
      icon: Building2,
      cardClass: "r",
    },
    {
      role: "admin" as const,
      icon: ShieldCheck,
      cardClass: "r",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1B2B4A]">
      <PublicNavbar />
      <main className="flex-1 hs-view">
        <div className="hs-wrap">
          <h1>HireShield portals</h1>
          <p className="hs-sub">
            Select a role workspace below to inspect its dashboard layout and
            sidebar navigation.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
            {cards.map((c) => {
              const meta = ROLE_METADATA[c.role];
              const Icon = c.icon;
              return (
                <Link
                  key={c.role}
                  href={meta.basePath}
                  className={`hs-card hs-pk2 ${c.cardClass}`}
                >
                  <span className="hs-ib2">
                    <Icon className="w-[22px] h-[22px]" aria-hidden="true" />
                  </span>
                  <h3>{meta.title}</h3>
                  <p>{meta.description}</p>
                  <span className="hs-btn sm mt-2">
                    Open {meta.shortLabel}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
