import { NavItem, RoleMeta, UserRole } from "./types";

export const PUBLIC_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Check an offer", href: "/verify-offer" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Blacklist", href: "/blacklist" },
  { label: "Report fraud", href: "/report-fraud" },
] as const;

export const ROLE_METADATA: Record<UserRole, RoleMeta> = {
  admin: {
    role: "admin",
    title: "Platform Admin",
    shortLabel: "Admin",
    hierarchyPosition: "Tier 1 · Governance & Verification Authority",
    description:
      "Approve companies, issue private passkeys, investigate fraud reports, and manage appeals.",
    basePath: "/dashboard/admin",
  },
  company: {
    role: "company",
    title: "Company",
    shortLabel: "Company",
    hierarchyPosition: "Tier 2 · Verified Issuing Employer",
    description:
      "Manage your company passkey, authorise HR staff, maintain offer records, and review fraud alerts.",
    basePath: "/dashboard/company",
  },
  hr: {
    role: "hr",
    title: "HR Professional",
    shortLabel: "HR",
    hierarchyPosition: "Tier 3 · Authorised HR Representative",
    description:
      "Upload original offers, verify candidate letters, request consented compensation, and report suspicious offers.",
    basePath: "/dashboard/hr",
  },
  candidate: {
    role: "candidate",
    title: "Candidate",
    shortLabel: "Candidate",
    hierarchyPosition: "Tier 4 · Offer Recipient & Consent Owner",
    description:
      "Upload received offers, track verification status, manage pay consent, and inspect the verified blacklist.",
    basePath: "/dashboard/candidate",
  },
};

export const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  admin: [
    { label: "Overview", href: "/dashboard/admin", iconName: "Shield" },
    {
      label: "Company approvals",
      href: "/dashboard/admin/company-verification",
      iconName: "Building2",
    },
    {
      label: "Company requests",
      href: "/dashboard/admin/company-requests",
      iconName: "ClipboardList",
    },
    {
      label: "Passkey management",
      href: "/dashboard/admin/passkeys",
      iconName: "KeyRound",
    },
    {
      label: "Fraud cases",
      href: "/dashboard/admin/fraud-investigations",
      iconName: "Flag",
    },
    {
      label: "Evidence review",
      href: "/dashboard/admin/evidence-review",
      iconName: "FileSearch",
    },
    {
      label: "Blacklist & appeals",
      href: "/dashboard/admin/blacklist",
      iconName: "Users",
    },
    {
      label: "Activity log",
      href: "/dashboard/admin/audit-logs",
      iconName: "FileText",
    },
  ],
  company: [
    { label: "Overview", href: "/dashboard/company", iconName: "Building2" },
    {
      label: "Verification status",
      href: "/dashboard/company/status",
      iconName: "BadgeCheck",
    },
    {
      label: "Company passkey",
      href: "/dashboard/company/passkey",
      iconName: "KeyRound",
    },
    {
      label: "HR requests",
      href: "/dashboard/company/hr-requests",
      iconName: "UserPlus",
    },
    {
      label: "HR team",
      href: "/dashboard/company/authorized-hr",
      iconName: "Users",
    },
    {
      label: "Offer records",
      href: "/dashboard/company/offer-records",
      iconName: "FileText",
    },
    {
      label: "Offer verification",
      href: "/dashboard/company/offer-verification",
      iconName: "ShieldCheck",
    },
    {
      label: "Fraud alerts",
      href: "/dashboard/company/fraud-reports",
      iconName: "Flag",
    },
  ],
  hr: [
    { label: "Overview", href: "/dashboard/hr", iconName: "Users" },
    {
      label: "Company approval",
      href: "/dashboard/hr/approval-status",
      iconName: "Building2",
    },
    {
      label: "Upload offers",
      href: "/dashboard/hr/upload-offer",
      iconName: "FileUp",
    },
    {
      label: "Verify candidate offers",
      href: "/dashboard/hr/verification-requests",
      iconName: "Fingerprint",
    },
    {
      label: "Consent requests",
      href: "/dashboard/hr/compensation-requests",
      iconName: "KeyRound",
    },
    {
      label: "Report suspicious offer",
      href: "/dashboard/hr/report-suspicious",
      iconName: "Flag",
    },
    {
      label: "Verification history",
      href: "/dashboard/hr/verification-history",
      iconName: "History",
    },
  ],
  candidate: [
    { label: "Overview", href: "/dashboard/candidate", iconName: "User" },
    {
      label: "Personal profile",
      href: "/dashboard/candidate/profile",
      iconName: "UserCheck",
    },
    {
      label: "Upload offer",
      href: "/dashboard/candidate/upload-offer",
      iconName: "FileUp",
    },
    {
      label: "My offers",
      href: "/dashboard/candidate/verification-status",
      iconName: "FileText",
    },
    {
      label: "Compensation vault",
      href: "/dashboard/candidate/compensation-records",
      iconName: "Wallet",
    },
    {
      label: "Privacy & consent",
      href: "/dashboard/candidate/consent-management",
      iconName: "KeyRound",
    },
    {
      label: "Report fraud",
      href: "/dashboard/candidate/report-fraud",
      iconName: "Flag",
    },
    {
      label: "Blacklist",
      href: "/dashboard/candidate/blacklist",
      iconName: "Shield",
    },
  ],
};
