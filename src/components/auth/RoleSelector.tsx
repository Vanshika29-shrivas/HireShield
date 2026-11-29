import Link from "next/link";
import { Building2, User, Users } from "lucide-react";

interface RoleSelectorProps {
  mode: "login" | "register";
}

export function RoleSelector({ mode }: RoleSelectorProps) {
  const isRegister = mode === "register";
  const suffix = isRegister ? "register" : "login";

  const roles = [
    {
      key: "candidate",
      title: "Candidate",
      description:
        "I received an offer and want to verify it and control who sees my pay.",
      href: `/${suffix}/candidate`,
      cardClass: "",
      icon: User,
    },
    {
      key: "hr",
      title: "HR professional",
      description: isRegister
        ? "I work at a company and need its passkey to upload and verify offers."
        : "I upload original offers and verify candidate letters for my company.",
      href: `/${suffix}/hr`,
      cardClass: "b",
      icon: Users,
    },
    {
      key: "company",
      title: "Company",
      description: isRegister
        ? "We issue offers. Our documents are reviewed before we receive a passkey."
        : "We manage our HR team, offer records and fraud alerts.",
      href: `/${suffix}/company`,
      cardClass: "r",
      icon: Building2,
    },
  ] as const;

  return (
    <div className="max-w-[1000px] mx-auto">
      <h1>{isRegister ? "Create your account" : "Sign in to HireShield"}</h1>
      <p className="hs-sub">
        Choose your role. Each role has its own{" "}
        {isRegister ? "registration" : "sign-in"} because each sees different
        tools.
      </p>

      <div className="hs-pick">
        {roles.map((r) => {
          const Icon = r.icon;
          return (
            <Link
              key={r.key}
              href={r.href}
              className={`hs-card hs-pk2 ${r.cardClass}`}
            >
              <span className="hs-ib2">
                <Icon className="w-[22px] h-[22px]" aria-hidden="true" />
              </span>
              <h3>{r.title}</h3>
              <p>{r.description}</p>
              <span className="hs-btn sm mt-2">
                Continue as {r.title.toLowerCase()}
              </span>
            </Link>
          );
        })}
      </div>

      <p className="hs-alt-link text-center mt-7">
        {isRegister ? (
          <>
            Already registered? <Link href="/login">Sign in</Link>
          </>
        ) : (
          <>
            New to HireShield? <Link href="/register">Create an account</Link>{" "}
            · <Link href="/login/admin">Administrator sign in</Link>
          </>
        )}
      </p>
    </div>
  );
}
