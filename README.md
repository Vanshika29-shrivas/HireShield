# HireShield

## Secure Recruitment Offer Verification and Fraud Prevention Platform

HireShield is a recruitment security platform designed to improve trust, transparency, privacy, and accountability across the hiring ecosystem.

Developed for the PromptWars x Codex Monarch competition using Google Antigravity.

## Live Deployment

https://hire-shield-delta.vercel.app/

## Problem Statement

Recruitment ecosystems face significant challenges involving fraudulent offer letters, duplicate documents, unauthorized compensation sharing, and unreliable recruitment information.

HireShield addresses these challenges through secure document screening, employer verification, consent-controlled compensation access, evidence-backed fraud investigations, and blacklist management.

## Core Features

### 1. Intelligent Offer Screening

- Secure PDF offer letter uploads
- SHA-256 document fingerprinting
- Duplicate document detection
- PDF text extraction
- Company name consistency checks
- Job title consistency checks
- Offer reference consistency checks
- Suspicious recruitment payment language detection
- Rule-based risk assessment
- Explainable risk assessment findings

### 2. Employer Offer Verification

- Candidate-initiated verification requests
- Explicit document-sharing consent
- Authorized HR verification workflow
- Temporary signed document access
- Approval and rejection with mandatory remarks
- Database-backed verification history
- Verification notifications and audit records

### 3. Consent-Based Compensation Sharing

- Private candidate compensation vault
- Verified offer identifiers
- Purpose-based compensation access requests
- Candidate-controlled approval and denial
- Seven-day access expiration
- Consent revocation
- Server-side permission validation
- Compensation access audit records

### 4. Fraud Reporting and Blacklist Management

- Candidate and HR fraud reporting
- Supporting PDF evidence uploads
- Evidence fingerprinting
- Administrative investigation workflow
- Temporary evidence access
- Mandatory investigation remarks
- Evidence confirmation before blacklisting
- Transactional blacklist creation
- Privacy-preserving candidate blacklist
- Administrative blacklist management

### 5. Authentication and Access Control

- Supabase authentication
- Four-role dashboard architecture
- Server-side role validation
- Account approval-status checks
- Protected dashboard routes
- Administrator TOTP multi-factor authentication
- Administrator AAL2 assurance checks
- Secure logout

## User Roles

| Role | Responsibilities |
|---|---|
| Platform Admin | Investigate fraud, review evidence and manage confirmed blacklist records |
| Company | Employer identity and recruitment management workspace |
| HR Professional | Verify candidate offers, request compensation access and report suspicious activity |
| Candidate | Upload offers, request verification, manage compensation consent and report fraud |

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| TypeScript | Type-safe application development |
| Tailwind CSS | Responsive user interface |
| PostgreSQL | Relational database |
| Supabase Auth | Authentication and MFA |
| Supabase Storage | Private document and evidence storage |
| Supabase RLS | Database access control |
| PostgreSQL RPC | Transactional business workflows |
| PDF Parse | PDF text extraction |
| SHA-256 | Document fingerprinting |
| Vitest | Automated API testing |
| Vercel | Application deployment |
| Google Antigravity | AI-assisted development |

## System Architecture

```text
Candidate / HR / Company / Admin
                 |
                 v
         Next.js Interface
                 |
                 v
          Protected APIs
                 |
    +------------+------------+
    |            |            |
Authentication  Screening   Consent
Authorization   Engine      Management
    |            |            |
    +------------+------------+
                 |
                 v
      PostgreSQL Transactions
                 |
       +---------+---------+
       |                   |
Supabase Database    Private Storage
       |
Notifications and Audit Records
```

## Offer Verification Lifecycle

```text
PDF Upload
    |
Document Validation
    |
SHA-256 Fingerprinting
    |
Duplicate Detection
    |
PDF Text Analysis
    |
Preliminary Risk Assessment
    |
Candidate Verification Request
    |
Explicit Document Consent
    |
Authorized HR Review
    |
Verified / Rejected
```

Risk scores are preliminary indicators. They do not independently establish whether a document is genuine or fraudulent.

## Compensation Consent Lifecycle

```text
Verified Offer
    |
HR Access Request
    |
Candidate Reviews Purpose
    |
Approve / Deny
    |
Time-Limited Access
    |
Expiration / Revocation
```

Sharing an offer identifier does not grant access to compensation information.

Approved access is restricted to the authorized requester and is validated on the server.

Revocation prevents subsequent authorized retrieval but cannot recall information previously disclosed.

## Fraud Investigation Lifecycle

```text
Fraud Report
    |
Supporting Evidence
    |
Pending Investigation
    |
Administrative Review
    |
Confirmed / Dismissed
    |
Evidence-Backed Blacklist Entry
```

Unconfirmed allegations are excluded from the confirmed blacklist.

Confidential evidence and identities are restricted to authorized administrators.

## Database Architecture

Core database tables include:

- profiles
- companies
- offers
- verification_requests
- consent_requests
- fraud_reports
- blacklist
- notifications
- audit_logs

PostgreSQL functions support transactional verification decisions, compensation consent management, and fraud investigation workflows.

Database constraints, access policies, and indexes support data integrity and controlled access.

## Security Measures

- Server-side authentication and authorization
- Role and approval-status validation
- Administrator multi-factor authentication
- Row-level security
- Private document storage
- Temporary signed document URLs
- Server-only service-role credentials
- Explicit document-sharing consent
- Time-limited compensation permissions
- Consent revocation
- Requester and company identity validation
- PDF MIME type and signature validation
- File size restrictions
- SHA-256 document fingerprinting
- Duplicate submission protection
- Transactional business operations
- Audit records for sensitive actions
- Generic server error responses
- Storage cleanup following failed database insertion

## Testing and Validation

### Automated Testing

The original API test suite contains 24 automated test cases covering authentication, authorization, input validation, document uploads, duplicate detection, fingerprinting, and failure handling.

The original suite passed before the enhancement phase.

Re-running automated tests after the enhancements is currently blocked by a native dependency loading issue in the local Windows environment.

The enhanced implementation requires additional automated integration and security testing.

### Manual Functional Testing

The following enhancement workflows were successfully demonstrated locally:

- Administrator TOTP authentication
- Candidate offer uploads
- Duplicate document rejection
- PDF text-based risk assessment
- HR verification requests
- Consent-protected document access
- HR offer approval
- Candidate verification status updates
- Compensation access requests
- Candidate consent approval
- Authorized compensation retrieval
- Consent revocation status
- Fraud report submission
- Administrative evidence review
- Confirmed blacklist creation
- Candidate blacklist visibility
- Database-backed compensation vault
- Dynamic candidate dashboard counters

### Build Validation

- TypeScript compilation: Passed
- Next.js production build: Passed
- Shared initial JavaScript bundle: approximately 103 kB

## Local Installation

Clone the repository:

```bash
git clone https://github.com/Vanshika29-shrivas/HireShield.git
cd HireShield
npm install
```

Create a `.env.local` file using `.env.example` as a reference.

Required environment variables:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
NEXT_PUBLIC_APP_URL
```

Configure the corresponding Supabase database schema, private storage buckets, authentication settings, row-level security policies, grants, and PostgreSQL functions.

The enhanced database configuration is currently maintained in the project's Supabase environment. A complete reproducible migration package remains pending.

Start the development server:

```bash
npm run dev
```

Run automated tests:

```bash
npm test
```

Run TypeScript validation:

```bash
npx tsc --noEmit
```

Create a production build:

```bash
npm run build
```

Never commit actual environment credentials.

## Performance Considerations

- Early input validation
- Duplicate checks before document storage
- Bounded database lookups
- Database indexes
- Document size restrictions
- Static rendering for applicable public pages
- Server-rendered protected dashboard layouts
- Transactional database operations

## Innovation and Impact

HireShield combines recruitment document screening, employer verification, privacy-preserving compensation sharing, and evidence-backed fraud investigations within a unified platform.

Its approach prioritizes explainable risk indicators, candidate-controlled data access, administrative accountability, and human verification rather than relying exclusively on automated fraud predictions.

## Current Limitations

- Risk assessment is rule-based and is not definitive proof of fraud.
- PDF text extraction does not provide full scanned-document OCR.
- Duplicate detection primarily identifies identical files uploaded by the same candidate.
- Compensation values are associated with HR-verified offers but are not independently verified at the individual salary-field level.
- Some company onboarding and secondary dashboard modules remain incomplete.
- Candidate blacklist entries restrict confidential identities.
- Public registration is subject to authentication email rate limits.
- Enhanced automated testing remains pending due to local native dependency restrictions.
- Dependency auditing currently reports two unresolved vulnerabilities.
- Complete database migration packaging remains pending.

## Future Scope

- Advanced OCR for scanned documents
- AI-assisted document forgery analysis
- Cross-document similarity detection
- Independent compensation-field verification
- Automated company identity verification
- Complete company and HR onboarding
- Blacklist appeals and resolution workflows
- Expanded analytics and notifications
- Comprehensive end-to-end security testing
- Reproducible database migrations

## Project Vision

HireShield aims to establish a safer recruitment ecosystem where candidates, HR professionals, and employers can interact with greater confidence, privacy, accountability, and transparency.

Built with Google Antigravity for PromptWars x Codex Monarch.