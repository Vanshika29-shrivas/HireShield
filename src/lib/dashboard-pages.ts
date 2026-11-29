import { UserRole } from "./types";

export interface SubpageConfig {
  eyebrow: string;
  title: string;
  description: string;
  policyBanner?: {
    variant: "info" | "warning" | "success" | "danger";
    title: string;
    description: string;
  };
  tableTitle: string;
  tableSubtitle: string;
  columns: string[];
  emptyTitle: string;
  emptyDescription: string;
  action?: {
    label: string;
    href: string;
    variant?: "primary" | "danger" | "secondary";
  };
}

export interface RoleOverviewConfig {
  role: UserRole;
  eyebrow: string;
  title: string;
  description: string;
  policyBanner: {
    variant: "info" | "warning" | "success" | "danger";
    title: string;
    description: string;
  };
  quickModules: {
    title: string;
    description: string;
    href: string;
  }[];
}

export const ROLE_OVERVIEW_CONFIG: Record<UserRole, RoleOverviewConfig> = {
  admin: {
    role: "admin",
    eyebrow: "Tier 1 · Platform Governance",
    title: "Platform Admin Overview",
    description:
      "Verify company identities, issue unique private passkeys, adjudicate fraud investigations with verified evidence, and oversee platform audit logs.",
    policyBanner: {
      variant: "danger",
      title: "Internal Governance Only — No Public Admin Registration",
      description:
        "Platform Administrator accounts cannot be created publicly. Blacklisting decisions strictly require reviewed and verified evidence.",
    },
    quickModules: [
      {
        title: "Company Registration Requests",
        description: "Review newly submitted corporate registration dossiers.",
        href: "/dashboard/admin/company-requests",
      },
      {
        title: "Company Verification & Approval",
        description: "Audit corporate documents and approve issuing employers.",
        href: "/dashboard/admin/company-verification",
      },
      {
        title: "Unique Company Passkeys",
        description: "Generate, rotate, or revoke private HR registration passkeys.",
        href: "/dashboard/admin/passkeys",
      },
      {
        title: "Fraud Investigation & Evidence",
        description: "Examine submitted correspondence, SHA-256 duplicates, and appeals.",
        href: "/dashboard/admin/fraud-investigations",
      },
    ],
  },
  company: {
    role: "company",
    eyebrow: "Tier 2 · Verified Issuing Employer",
    title: "Company Portal Overview",
    description:
      "Track company verification status, manage your private HR registration passkey, authorize HR personnel, and govern original offer records.",
    policyBanner: {
      variant: "info",
      title: "Passkey Governance & HR Authorization",
      description:
        "Your unique company passkey is strictly for HR registration—never for regular login. Newly registered HR accounts require explicit company approval before activation.",
    },
    quickModules: [
      {
        title: "Verification Status",
        description: "Inspect Platform Admin approval state and legal identity record.",
        href: "/dashboard/company/status",
      },
      {
        title: "HR Authorization Requests",
        description: "Approve or reject HR professionals registering with your passkey.",
        href: "/dashboard/company/hr-requests",
      },
      {
        title: "Original Offer Records",
        description: "Browse centralized, privately accessible offer records and SHA-256 digests.",
        href: "/dashboard/company/offer-records",
      },
      {
        title: "Company-Related Fraud Reports",
        description: "Review brand impersonation alerts and suspicious offer filings.",
        href: "/dashboard/company/fraud-reports",
      },
    ],
  },
  hr: {
    role: "hr",
    eyebrow: "Tier 3 · Authorized HR Representative",
    title: "HR Professional Overview",
    description:
      "Monitor company approval status, archive original offer letters, respond to candidate verification requests, and request consented compensation records.",
    policyBanner: {
      variant: "warning",
      title: "Issuing-Authority & Compensation Consent Rules",
      description:
        "Only authorized HRs of the issuing company can verify their own offer letters. Viewing unrelated compensation requires explicit candidate consent.",
    },
    quickModules: [
      {
        title: "Company Approval Status",
        description: "Confirm your active authorization with your verified employer.",
        href: "/dashboard/hr/approval-status",
      },
      {
        title: "Upload Original Offer Letter",
        description: "Archive authoritative offer PDFs and generate SHA-256 fingerprints.",
        href: "/dashboard/hr/upload-offer",
      },
      {
        title: "Candidate Verification Requests",
        description: "Verify candidate-submitted offers against your company records.",
        href: "/dashboard/hr/verification-requests",
      },
      {
        title: "Compensation Access Requests",
        description: "Request consent-gated compensation history from candidates.",
        href: "/dashboard/hr/compensation-requests",
      },
    ],
  },
  candidate: {
    role: "candidate",
    eyebrow: "Tier 4 · Offer Recipient & Consent Owner",
    title: "Candidate Portal Overview",
    description:
      "Upload received offer letters for verification, track authenticity statuses, control compensation sharing consent, and report fraud with supporting evidence.",
    policyBanner: {
      variant: "success",
      title: "You Control Your Verified Compensation",
      description:
        "Unrelated companies and HRs cannot inspect your verified compensation without your explicit approval. You may deny, expire, or revoke consent anytime.",
    },
    quickModules: [
      {
        title: "Upload Offer Letter",
        description: "Submit a received offer PDF for SHA-256 and issuing-HR verification.",
        href: "/dashboard/candidate/upload-offer",
      },
      {
        title: "Verification Status Tracking",
        description: "Inspect genuine, suspicious mismatch, or duplicate hash results.",
        href: "/dashboard/candidate/verification-status",
      },
      {
        title: "Consent Management",
        description: "Approve, deny, time-limit, or revoke compensation access requests.",
        href: "/dashboard/candidate/consent-management",
      },
      {
        title: "Report Fraud & Evidence",
        description: "Submit forged offers and supporting evidence for Admin review.",
        href: "/dashboard/candidate/report-fraud",
      },
    ],
  },
};

export const ADMIN_SUBPAGES: Record<string, SubpageConfig> = {
  "company-requests": {
    eyebrow: "Platform Admin · Intake",
    title: "Company Registration Requests",
    description:
      "Incoming employer registration requests awaiting corporate identity review before passkey issuance.",
    policyBanner: {
      variant: "info",
      title: "Strict Pre-Approval Verification",
      description:
        "Platform Admin must verify company domain ownership, registration ID, and authorized representative before granting verified status.",
    },
    tableTitle: "Pending Company Dossiers",
    tableSubtitle: "Live records populate from Supabase PostgreSQL once connected.",
    columns: ["Company Name", "Registration ID", "Official Domain", "Submitted At", "Status"],
    emptyTitle: "No Pending Company Requests",
    emptyDescription:
      "Submitted company verification requests will appear in this queue for identity screening.",
  },
  "company-verification": {
    eyebrow: "Platform Admin · Identity Audit",
    title: "Company Verification & Approval",
    description:
      "Approve verified employers or reject incomplete corporate dossiers with documented reasons.",
    tableTitle: "Company Verification Queue",
    tableSubtitle: "Approved companies automatically qualify for unique private passkey issuance.",
    columns: ["Legal Entity", "Reviewer", "Domain Check", "Decision", "Updated"],
    emptyTitle: "Verification Queue Empty",
    emptyDescription:
      "Connect Supabase to review uploaded corporate documentation and issue approval decisions.",
  },
  passkeys: {
    eyebrow: "Platform Admin · Key Governance",
    title: "Unique Company Passkey Management",
    description:
      "Manage unique, securely generated private passkeys assigned to approved companies for HR registration.",
    policyBanner: {
      variant: "warning",
      title: "Registration-Only Credential Policy",
      description:
        "Company passkeys authorize HR registration only and are never accepted for regular account login.",
    },
    tableTitle: "Issued Company Passkeys",
    tableSubtitle: "Passkeys are masked at rest and auditable on issuance or rotation.",
    columns: ["Company", "Passkey Identifier", "Issued Date", "Rotation State", "Actions"],
    emptyTitle: "No Passkeys Provisioned Yet",
    emptyDescription:
      "Unique company passkeys appear here once companies pass Admin verification.",
  },
  "fraud-investigations": {
    eyebrow: "Platform Admin · Enforcement",
    title: "Fraud Investigation Queue",
    description:
      "Investigate reported offer letter forgeries, brand impersonations, and duplicate SHA-256 submissions.",
    policyBanner: {
      variant: "warning",
      title: "Due Process Standard",
      description:
        "Suspicious indicators (hash mismatches or duplicate hashes) alone are never treated as proof of fraud without corroborating evidence.",
    },
    tableTitle: "Active Fraud Cases",
    tableSubtitle: "Cases submitted by Candidates, Authorized HRs, and Companies.",
    columns: ["Case ID", "Reported Entity", "Reporter Role", "Signal Type", "Investigation State"],
    emptyTitle: "No Active Fraud Investigations",
    emptyDescription:
      "Reported incidents from candidate and employer portals will appear here for structured review.",
  },
  "evidence-review": {
    eyebrow: "Platform Admin · Forensics",
    title: "Evidence Review",
    description:
      "Inspect uploaded offer PDFs, email headers, SHA-256 comparisons, and corroborating evidence attachments.",
    tableTitle: "Evidence Artifacts",
    tableSubtitle: "Stored privately in Supabase Storage with access restricted to Admin reviewers.",
    columns: ["Artifact ID", "Case Reference", "SHA-256 Digest", "Evidence Type", "Review Outcome"],
    emptyTitle: "No Evidence Artifacts Queued",
    emptyDescription:
      "Submitted evidence packages will render here with document preview and hash diagnostics.",
  },
  blacklist: {
    eyebrow: "Platform Admin · Registry",
    title: "Blacklist Management & Appeals",
    description:
      "Publish verified blacklist entries after evidence review and process formal entity appeals.",
    policyBanner: {
      variant: "danger",
      title: "Evidence Verification Prerequisite",
      description:
        "No entity may be added to the public or candidate-accessible blacklist without reviewed and verified evidence.",
    },
    tableTitle: "Blacklist & Appeal Records",
    tableSubtitle: "Maintains transparency and appeal auditability.",
    columns: ["Entity Name", "Evidence Case", "Published Date", "Appeal Status", "Governance Action"],
    emptyTitle: "No Blacklist Entries Recorded",
    emptyDescription:
      "Verified blacklist records and incoming appeals will appear here once database integration is live.",
  },
  "audit-logs": {
    eyebrow: "Platform Admin · Accountability",
    title: "Platform Audit Logs",
    description:
      "Immutable chronological record of approvals, passkey rotations, verification decisions, and blacklist actions.",
    tableTitle: "System Audit Trail",
    tableSubtitle: "Append-only governance log.",
    columns: ["Timestamp", "Actor Role", "Action", "Target Resource", "Outcome"],
    emptyTitle: "Audit Log Stream Ready",
    emptyDescription:
      "Administrative and verification events will be recorded here automatically once Supabase is connected.",
  },
};

export const COMPANY_SUBPAGES: Record<string, SubpageConfig> = {
  status: {
    eyebrow: "Company · Identity",
    title: "Company Registration & Verification Status",
    description:
      "Review your corporate registration dossier, domain verification state, and Platform Admin approval status.",
    tableTitle: "Corporate Verification Checklist",
    tableSubtitle: "Verification is required prior to passkey activation and HR onboarding.",
    columns: ["Verification Step", "Submitted Detail", "Reviewer", "Status", "Last Updated"],
    emptyTitle: "Awaiting Live Organization Record",
    emptyDescription:
      "Your verified company profile and approval timestamp will display here once authenticated via Supabase.",
  },
  passkey: {
    eyebrow: "Company · HR Onboarding Key",
    title: "Secure Company Passkey Management",
    description:
      "View masked passkey status, copy onboarding instructions for verified HR staff, or request passkey rotation.",
    policyBanner: {
      variant: "warning",
      title: "Private Registration Key Only",
      description:
        "Share your company passkey strictly with internal HR staff for registration. Passkeys never grant login access and require company approval per HR account.",
    },
    tableTitle: "Passkey Lifecycle",
    tableSubtitle: "Issued by HireShield Platform Admin upon company approval.",
    columns: ["Key Reference", "Purpose", "Issued By", "Status", "Actions"],
    emptyTitle: "Passkey Record Pending Authentication",
    emptyDescription:
      "Approved companies can inspect and rotate their private HR registration passkey here.",
  },
  "hr-requests": {
    eyebrow: "Company · Access Control",
    title: "HR Invitations & Authorization Requests",
    description:
      "Review HR professionals who registered using your company passkey and approve or deny account activation.",
    policyBanner: {
      variant: "info",
      title: "Explicit Company Approval Required",
      description:
        "Possessing a company passkey allows an HR professional to submit a registration request, but their account remains inactive until you approve it.",
    },
    tableTitle: "Pending HR Authorization Requests",
    tableSubtitle: "Verify official work email and designation before activating.",
    columns: ["HR Name", "Official Email", "Designation", "Requested At", "Decision"],
    emptyTitle: "No Pending HR Requests",
    emptyDescription:
      "HR staff registering with your private passkey will appear here for approval.",
  },
  "authorized-hr": {
    eyebrow: "Company · Personnel",
    title: "Authorized HR Management",
    description:
      "Manage active HR representatives authorized to upload original offer letters and verify offers on behalf of your company.",
    tableTitle: "Active Authorized HRs",
    tableSubtitle: "Only authorized HRs listed here can verify offers issued by your company.",
    columns: ["HR Name", "Official Email", "Role", "Approved Date", "Access State"],
    emptyTitle: "No Authorized HR Accounts Yet",
    emptyDescription:
      "Approved HR personnel will appear here with suspension and revocation controls.",
  },
  "offer-records": {
    eyebrow: "Company · Private Vault",
    title: "Original Offer Records",
    description:
      "Centralized, privately accessible archive of original offer letters issued by your authorized HR personnel.",
    policyBanner: {
      variant: "info",
      title: "Issuing-Company Isolation",
      description:
        "Offer records are accessible strictly to your company and your authorized HRs—never to unrelated employers.",
    },
    tableTitle: "Archived Original Offers",
    tableSubtitle: "Indexed by SHA-256 cryptographic hash.",
    columns: ["Offer Reference", "Candidate Identifier", "Issuing HR", "SHA-256 Digest", "Status"],
    emptyTitle: "No Original Offer Records Archived",
    emptyDescription:
      "Offers uploaded by your authorized HRs will appear here with cryptographic checksums.",
  },
  "offer-verification": {
    eyebrow: "Company · Verification Oversight",
    title: "Offer Verification",
    description:
      "Oversee verification requests matching candidate-uploaded letters against your company's archived records.",
    tableTitle: "Company Offer Verifications",
    tableSubtitle: "Includes match, mismatch, and duplicate hash flags.",
    columns: ["Verification ID", "Candidate", "Assigned HR", "SHA-256 Result", "Outcome"],
    emptyTitle: "No Verification Activity Yet",
    emptyDescription:
      "Candidate verification requests referencing your company will display here.",
  },
  "fraud-reports": {
    eyebrow: "Company · Brand Protection",
    title: "Company-Related Fraud Reports",
    description:
      "Monitor and respond to suspicious or forged offer letters falsely using your company name or letterhead.",
    tableTitle: "Brand Impersonation & Fraud Alerts",
    tableSubtitle: "Coordinated with HireShield Platform Admin Investigation.",
    columns: ["Report ID", "Claimed Signatory", "Hash Status", "Submitted By", "Review State"],
    emptyTitle: "No Company Fraud Reports",
    emptyDescription:
      "Any fraud reports involving offers claiming to be from your organization will appear here.",
  },
};

export const HR_SUBPAGES: Record<string, SubpageConfig> = {
  "approval-status": {
    eyebrow: "HR Professional · Authorization",
    title: "Company Approval Status",
    description:
      "Track whether your verified employer has approved your HR account following passkey registration.",
    policyBanner: {
      variant: "warning",
      title: "Approval Gate Active",
      description:
        "Original offer uploads and candidate verifications are enabled only after your Company Administrator approves your HR account.",
    },
    tableTitle: "HR Authorization Record",
    tableSubtitle: "Bound to your official work email and verified employer.",
    columns: ["Employer", "Official Email", "Passkey Verified", "Company Approval", "Status"],
    emptyTitle: "Authorization Status Pending Connection",
    emptyDescription:
      "Sign in after Supabase integration to view your real-time company approval state.",
  },
  "upload-offer": {
    eyebrow: "HR Professional · Archival",
    title: "Original Offer Letter Uploads",
    description:
      "Upload authoritative offer letters issued by your company to establish the SHA-256 ground-truth record.",
    policyBanner: {
      variant: "info",
      title: "Cryptographic Hashing on Upload",
      description:
        "Each uploaded PDF generates a unique SHA-256 fingerprint stored privately under your issuing company's record.",
    },
    tableTitle: "Recently Uploaded Original Offers",
    tableSubtitle: "Authoritative records available for candidate verification.",
    columns: ["Offer ID", "Candidate Name", "Role Title", "SHA-256 Digest", "Uploaded At"],
    emptyTitle: "No Original Offers Uploaded",
    emptyDescription:
      "Original offer letters you upload for your employer will appear in this archive.",
  },
  "verification-requests": {
    eyebrow: "HR Professional · Verification",
    title: "Candidate Offer Verification Requests",
    description:
      "Review candidate-submitted offers claiming issuance by your organization and inspect hash or field mismatches.",
    policyBanner: {
      variant: "info",
      title: "Issuing-Authority Scope Only",
      description:
        "You can verify only offer letters issued by your own verified company. Mismatches are flagged for review rather than assumed fraudulent.",
    },
    tableTitle: "Incoming Verification Requests",
    tableSubtitle: "Compare candidate uploads with archived company originals.",
    columns: ["Request ID", "Candidate", "Hash Comparison", "Discrepancy Flags", "Status"],
    emptyTitle: "No Pending Verification Requests",
    emptyDescription:
      "Candidate verification submissions targeting your company will queue here.",
  },
  "compensation-requests": {
    eyebrow: "HR Professional · Consented Access",
    title: "Compensation Access Requests",
    description:
      "Request access to a candidate's verified prior compensation records, subject to explicit candidate consent.",
    policyBanner: {
      variant: "success",
      title: "Candidate Consent Enforced",
      description:
        "Verified compensation details remain hidden until the candidate approves your request and may expire or be revoked at any time.",
    },
    tableTitle: "Compensation Consent Requests",
    tableSubtitle: "Track pending, approved, denied, expired, or revoked requests.",
    columns: ["Candidate", "Purpose", "Requested Date", "Expiration", "Consent Status"],
    emptyTitle: "No Compensation Requests Sent",
    emptyDescription:
      "Consent-gated compensation requests you initiate will display with live status here.",
  },
  "report-suspicious": {
    eyebrow: "HR Professional · Escalation",
    title: "Suspicious Offer Reporting",
    description:
      "Report forged, duplicated, or unauthorized offer letters impersonating your company with supporting evidence.",
    policyBanner: {
      variant: "danger",
      title: "Evidence-Backed Escalation",
      description:
        "Attach mismatched offer samples and context for Company and Platform Admin investigation.",
    },
    tableTitle: "Submitted Suspicious Offer Reports",
    tableSubtitle: "Escalated to Platform Admin Evidence Review.",
    columns: ["Report ID", "Document Hash", "Mismatch Summary", "Submitted At", "Case Status"],
    emptyTitle: "No Suspicious Offers Reported",
    emptyDescription:
      "Reports you submit for unauthorized or altered letters will be tracked here.",
  },
  "verification-history": {
    eyebrow: "HR Professional · Log",
    title: "Verification History",
    description:
      "Complete audit log of offer verifications and discrepancy reviews completed under your HR credentials.",
    tableTitle: "Completed Verifications",
    tableSubtitle: "Chronological record for your organization.",
    columns: ["Verification ID", "Candidate", "Offer Reference", "Outcome", "Completed At"],
    emptyTitle: "No Verification History Recorded",
    emptyDescription:
      "Completed offer verifications will populate here once active processing begins.",
  },
};

export const CANDIDATE_SUBPAGES: Record<string, SubpageConfig> = {
  profile: {
    eyebrow: "Candidate · Identity",
    title: "Personal Profile",
    description:
      "Manage your independent candidate account details, contact preferences, and verification identity.",
    tableTitle: "Account Identity Summary",
    tableSubtitle: "Candidates register independently without requiring an employer passkey.",
    columns: ["Profile Field", "Visibility", "Verification State", "Last Updated"],
    emptyTitle: "Profile Details Await Session",
    emptyDescription:
      "Your personal profile fields will load here once signed in via Supabase Authentication.",
  },
  "upload-offer": {
    eyebrow: "Candidate · Verification Intake",
    title: "Offer Letter Uploads",
    description:
      "Upload received employment offer PDFs to compute a SHA-256 fingerprint and request verification from the issuing company.",
    policyBanner: {
      variant: "info",
      title: "Automatic Deduplication & Mismatch Detection",
      description:
        "HireShield hashes your uploaded file via SHA-256 to detect duplicates and flags any differences against the company's original record.",
    },
    tableTitle: "Uploaded Offer Letters",
    tableSubtitle: "Encrypted private storage accessible to you and the issuing company's authorized HRs.",
    columns: ["Document Name", "Claimed Company", "SHA-256 Digest", "Uploaded At", "Status"],
    emptyTitle: "No Offer Letters Uploaded Yet",
    emptyDescription:
      "Upload an offer letter PDF to initiate verification with the issuing company.",
  },
  "verification-status": {
    eyebrow: "Candidate · Tracking",
    title: "Verification Status Tracking",
    description:
      "Monitor whether your uploaded offer letters are verified as genuine, flagged as suspicious mismatch, or detected as duplicate.",
    policyBanner: {
      variant: "warning",
      title: "Fair Interpretation of Suspicious Flags",
      description:
        "A suspicious mismatch indicates a discrepancy between your document and the company's archived file; it is investigated before any fraud determination.",
    },
    tableTitle: "Offer Verification Tracker",
    tableSubtitle: "Real-time status from issuing company HRs.",
    columns: ["Offer Reference", "Issuing Company", "Hash Check", "Field Comparison", "Status"],
    emptyTitle: "No Active Verifications",
    emptyDescription:
      "Your offer verification outcomes will appear here once you upload an offer letter.",
  },
  "compensation-records": {
    eyebrow: "Candidate · Verified Compensation",
    title: "Verified Compensation Records",
    description:
      "View compensation figures confirmed by verified issuing employers—stored privately until you grant sharing consent.",
    policyBanner: {
      variant: "success",
      title: "Strictly Consent-Protected",
      description:
        "No unrelated company or HR can view these records unless you explicitly approve a consent request.",
    },
    tableTitle: "Verified Compensation Ledger",
    tableSubtitle: "Confirmed against genuine verified offer records.",
    columns: ["Issuing Company", "Role Title", "Verified Package", "Verified Date", "Sharing State"],
    emptyTitle: "No Verified Compensation Records",
    emptyDescription:
      "Once an offer letter is verified as genuine, its confirmed compensation record appears here.",
  },
  "consent-management": {
    eyebrow: "Candidate · Privacy Control",
    title: "Consent Management",
    description:
      "Approve, deny, set expiration windows, or immediately revoke compensation access requests from unrelated companies or HRs.",
    policyBanner: {
      variant: "info",
      title: "Granular Consent Lifecycle",
      description:
        "Supports explicit approval, denial, time-bound expiration, and one-click revocation at any time.",
    },
    tableTitle: "Compensation Access Requests & Active Grants",
    tableSubtitle: "Full visibility into every requesting company and HR.",
    columns: ["Requesting Company", "Requesting HR", "Purpose", "Expiry", "Consent Status"],
    emptyTitle: "No Consent Requests Pending",
    emptyDescription:
      "When an external HR requests access to your verified compensation, you can approve or deny it here.",
  },
  "report-fraud": {
    eyebrow: "Candidate · Fraud Reporting",
    title: "Fraud Reporting & Evidence Submission",
    description:
      "Report fraudulent or impersonated job offers and attach supporting evidence for Platform Admin review.",
    policyBanner: {
      variant: "danger",
      title: "Evidence Required for Blacklisting",
      description:
        "Include the disputed offer letter, recruiter emails, and payment or identity claims so Platform Admin can conduct an evidence-backed review.",
    },
    tableTitle: "Your Submitted Fraud Reports",
    tableSubtitle: "Track Platform Admin evidence review progress.",
    columns: ["Report ID", "Reported Entity", "Evidence Attached", "Submitted At", "Review Status"],
    emptyTitle: "No Fraud Reports Submitted",
    emptyDescription:
      "Any fraud reports and evidence files you submit will appear here with status updates.",
  },
  blacklist: {
    eyebrow: "Candidate · Safety Registry",
    title: "Verified Blacklist Access",
    description:
      "Search entities confirmed for recruitment offer fraud after formal Platform Admin evidence review.",
    policyBanner: {
      variant: "danger",
      title: "Evidence-Verified Registry Only",
      description:
        "Entries listed here have undergone formal evidence verification and appeal governance.",
    },
    tableTitle: "Verified Blacklisted Entities",
    tableSubtitle: "Updated upon Platform Admin confirmation.",
    columns: ["Entity / Domain", "Fraud Category", "Evidence Verified Date", "Status"],
    emptyTitle: "Blacklist Registry Connected to Live Database",
    emptyDescription:
      "Confirmed blacklist entries will display here once Supabase PostgreSQL queries are enabled.",
  },
};
