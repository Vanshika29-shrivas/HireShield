export type UserRole = "admin" | "company" | "hr" | "candidate";

export type VerificationStatus =
  | "genuine"
  | "suspicious"
  | "duplicate"
  | "pending"
  | "rejected";

export type ConsentStatus =
  | "approved"
  | "pending"
  | "denied"
  | "expired"
  | "revoked";

export interface NavItem {
  label: string;
  href: string;
  iconName: string;
  badge?: string;
}

export interface RoleMeta {
  role: UserRole;
  title: string;
  shortLabel: string;
  hierarchyPosition: string;
  description: string;
  basePath: string;
}
