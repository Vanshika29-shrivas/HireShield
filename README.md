
# HireShield

## Recruitment Offer Screening and Fraud Prevention

HireShield is a recruitment security platform designed to improve trust, transparency, and accountability in the hiring ecosystem.

Developed for the PromptWars x Codex Monarch competition using Google Antigravity.

## Live Deployment

https://hire-shield-delta.vercel.app/

## Problem Statement

Candidates and employers face challenges involving fraudulent offer letters, duplicate documents, unauthorized compensation sharing, and unreliable recruitment information.

HireShield addresses these challenges through secure document uploads, duplicate detection, preliminary risk assessment, and role-based access control.

## Implemented Features

- Candidate authentication and authorization
- Role-based dashboard architecture
- Secure PDF offer letter uploads
- SHA-256 document fingerprinting
- Duplicate document detection
- Preliminary fraud risk scoring
- Candidate-specific document storage
- Database-backed candidate dashboard
- Protected dashboard routes
- Secure logout
- Automated API testing

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| TypeScript | Type-safe application development |
| Tailwind CSS | Responsive user interface |
| Supabase Auth | Authentication |
| PostgreSQL | Relational database |
| Supabase Storage | Document storage |
| Vitest | Automated testing |
| Vercel | Production deployment |
| Google Antigravity | AI-assisted development |

## System Architecture

Candidate
    |
    v
Next.js User Interface
    |
    v
Protected REST API
    |
    +-- Authentication and Authorization
    +-- Input Validation
    +-- PDF Signature Validation
    +-- SHA-256 Fingerprinting
    +-- Duplicate Detection
    +-- Risk Assessment
    |
    v
Supabase PostgreSQL and Storage

## Offer Screening Workflow

1. Candidate signs into the platform.
2. Candidate uploads a PDF offer letter.
3. Server validates authentication and account permissions.
4. Server validates document size, type, signature, and metadata.
5. SHA-256 fingerprint is generated.
6. Existing document fingerprints are checked.
7. Duplicate uploads are rejected.
8. Preliminary risk score is calculated.
9. Document and metadata are stored.
10. Candidate receives the screening result.

## Risk Assessment

The current implementation uses transparent rule-based screening.

| Risk Indicator | Score |
|---|---|
| Unconfirmed issuer authenticity | 20 |
| Missing offer reference | 25 |

Risk scores are preliminary indicators and do not constitute definitive proof of fraud or authenticity.

## Security Measures

- Server-side authentication
- Role and approval-status validation
- Protected dashboard routes
- Environment-based credential management
- Candidate-specific storage paths
- PDF MIME type and signature validation
- File size restrictions
- SHA-256 document fingerprinting
- Duplicate insertion conflict handling
- Storage cleanup following database insertion failure
- Generic server error responses
- Row-level security policies for candidate offer access

## Automated Testing

HireShield includes 24 automated API test cases using Vitest.

The test suite covers:

- Unauthenticated requests
- Unauthorized roles
- Unapproved candidate accounts
- Missing documents
- Invalid offer metadata
- Invalid salary values
- Empty and oversized files
- Unsupported file types
- Invalid PDF signatures
- Duplicate document detection
- Successful document uploads
- SHA-256 fingerprint accuracy
- Risk score calculation
- Candidate-specific storage paths
- Duplicate insertion conflicts
- Database failure recovery
- Storage failure handling

Supabase dependencies are mocked during automated testing to prevent modifications to production data.

Run automated tests:

    npm test

Run TypeScript validation:

    npm run typecheck

Run lint checks:

    npm run lint

Create production build:

    npm run build

## Production Testing

The following workflows were manually tested on the deployed application:

- Public website accessibility
- Candidate login
- PDF document upload
- Document fingerprint generation
- Duplicate document rejection
- Preliminary risk assessment
- Database persistence
- Logout and protected route access

## Local Installation

Clone the repository:

    git clone https://github.com/Vanshika29-shrivas/HireShield.git

Install dependencies:

    npm install

Create a .env.local file using .env.example as a reference.

Required environment variables:

    NEXT_PUBLIC_SUPABASE_URL
    NEXT_PUBLIC_SUPABASE_ANON_KEY
    SUPABASE_SERVICE_ROLE_KEY
    NEXT_PUBLIC_APP_URL

Configure the corresponding Supabase database, authentication, storage, and access policies.

Start the development server:

    npm run dev

Never commit actual environment credentials.

## Performance Considerations

- Server-side input validation
- Early rejection of invalid requests
- Duplicate lookup before document storage
- Bounded duplicate lookup results
- File size restrictions
- Static rendering for applicable public pages
- Server-rendered protected dashboard layouts

## Current Limitations

- Risk assessment is preliminary and rule-based.
- Full employer-authenticated verification is pending.
- Duplicate detection currently checks identical documents uploaded by the same candidate.
- Compensation consent workflows require further integration.
- Fraud reporting and blacklist modules require further backend integration.
- Public registration is subject to authentication email rate limits.
- Automated tests use mocked services rather than a live database.

## Future Scope

- Employer-authenticated offer verification
- OCR-based document analysis
- Advanced fraud detection
- Consent-based compensation sharing
- Evidence-backed fraud reporting
- Verified company blacklist management
- End-to-end integration testing

## Project Vision

HireShield aims to create a safer recruitment ecosystem where candidates, HR professionals, and companies can interact with greater confidence, accountability, and transparency.

