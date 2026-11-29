import { UserRole } from "@/lib/types";

export function RoleIllustration({ role }: { role: UserRole }) {
  return (
    <div className="w-full max-w-[290px]">
      {role === "candidate" && (
        <svg
          viewBox="0 0 260 150"
          fill="none"
          stroke="#9FB4D0"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="w-full h-auto"
        >
          <rect x="70" y="14" width="96" height="122" rx="6" />
          <path d="M86 40h50M86 56h64M86 72h40" />
          <circle cx="188" cy="104" r="30" fill="#16243F" stroke="#7BC96F" />
          <path d="M174 104l10 10 18-20" stroke="#7BC96F" strokeWidth="3" />
          <circle cx="40" cy="60" r="12" />
          <path d="M18 104c2-17 12-24 22-24s20 7 22 24" />
        </svg>
      )}

      {role === "hr" && (
        <svg
          viewBox="0 0 260 150"
          fill="none"
          stroke="#9FB4D0"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="w-full h-auto"
        >
          <rect x="40" y="28" width="90" height="110" rx="6" opacity=".5" />
          <rect x="62" y="12" width="90" height="110" rx="6" />
          <path d="M78 38h50M78 54h58M78 70h36" />
          <circle cx="176" cy="92" r="26" fill="#16243F" stroke="#8FADD6" />
          <path d="M195 111l26 26" stroke="#8FADD6" strokeWidth="4" />
          <path d="M165 92l8 8 14-16" stroke="#7BC96F" strokeWidth="3" />
        </svg>
      )}

      {role === "company" && (
        <svg
          viewBox="0 0 260 150"
          fill="none"
          stroke="#9FB4D0"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="w-full h-auto"
        >
          <rect x="60" y="20" width="84" height="118" rx="4" />
          <path d="M76 42h12M104 42h12M76 66h12M104 66h12M76 90h12M104 90h12M92 138v-22h20v22" />
          <circle cx="184" cy="64" r="16" fill="#16243F" stroke="#E5757A" />
          <path d="M196 76l30 30M214 94l10-10M206 102l8-8" stroke="#E5757A" strokeWidth="3" />
        </svg>
      )}

      {role === "admin" && (
        <svg
          viewBox="0 0 260 150"
          fill="none"
          stroke="#9FB4D0"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="w-full h-auto"
        >
          <path d="M130 12l62 24v38c0 40-26 64-62 78-36-14-62-38-62-78V36z" />
          <path d="M104 74l20 20 34-38" stroke="#7BC96F" strokeWidth="4" />
          <path d="M92 120h76" opacity=".5" />
        </svg>
      )}
    </div>
  );
}
