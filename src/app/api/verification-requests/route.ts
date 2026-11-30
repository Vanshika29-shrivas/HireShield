import { NextRequest, NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const CONSENT_VERSION = "1.0";

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function normalizeCompanyName(name: string) {
    return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function getAdminClient() {
    return createAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
            },
        }
    );
}

// Candidate submits a verification request
export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const admin = getAdminClient();

        const { data: profile } = await admin
            .from("profiles")
            .select("role, approval_status")
            .eq("id", user.id)
            .single();

        if (
            !profile ||
            profile.role !== "candidate" ||
            profile.approval_status !== "approved"
        ) {
            return NextResponse.json(
                { error: "Access denied" },
                { status: 403 }
            );
        }

        const body = await request.json().catch(() => null);

        const offerId = body?.offerId;
        const companyId = body?.companyId;
        const documentConsent = body?.documentConsent;

        // Validate request identifiers
        if (
            typeof offerId !== "string" ||
            typeof companyId !== "string" ||
            !UUID_REGEX.test(offerId) ||
            !UUID_REGEX.test(companyId)
        ) {
            return NextResponse.json(
                { error: "Valid offer and company IDs are required" },
                { status: 400 }
            );
        }

        // Enforce explicit document-sharing consent
        if (documentConsent !== true) {
            return NextResponse.json(
                { error: "Explicit document-sharing consent is required" },
                { status: 400 }
            );
        }

        // Validate candidate ownership
        const { data: offer, error: offerError } = await admin
            .from("offers")
            .select(
                "id, candidate_id, company_id, company_name, status, document_path"
            )
            .eq("id", offerId)
            .eq("candidate_id", user.id)
            .maybeSingle();

        if (offerError) {
            throw offerError;
        }

        if (!offer) {
            return NextResponse.json(
                { error: "Offer not found" },
                { status: 404 }
            );
        }

        if (offer.status !== "pending") {
            return NextResponse.json(
                { error: "Offer is not pending verification" },
                { status: 409 }
            );
        }

        if (!offer.document_path) {
            return NextResponse.json(
                { error: "Offer document is unavailable" },
                { status: 400 }
            );
        }

        // Validate existing company association
        if (offer.company_id && offer.company_id !== companyId) {
            return NextResponse.json(
                { error: "Company does not match the offer" },
                { status: 400 }
            );
        }

        // Confirm that the selected company is verified
        const { data: company, error: companyError } = await admin
            .from("companies")
            .select("id, name, status")
            .eq("id", companyId)
            .eq("status", "verified")
            .maybeSingle();

        if (companyError) {
            throw companyError;
        }

        if (!company) {
            return NextResponse.json(
                { error: "Verified company not found" },
                { status: 404 }
            );
        }

        // Validate company name for unlinked offers
        if (
            !offer.company_id &&
            normalizeCompanyName(offer.company_name) !==
            normalizeCompanyName(company.name)
        ) {
            return NextResponse.json(
                {
                    error:
                        "Selected company does not match the issuing company",
                },
                { status: 400 }
            );
        }

        // Store verification request and consent evidence
        const { data, error } = await admin
            .from("verification_requests")
            .insert({
                offer_id: offerId,
                requested_by: user.id,
                company_id: companyId,
                status: "pending",
                document_consent: true,
                consent_given_at: new Date().toISOString(),
                consent_version: CONSENT_VERSION,
            })
            .select(
                "id, offer_id, company_id, status, created_at, document_consent, consent_given_at, consent_version"
            )
            .single();

        if (error) {
            if (error.code === "23505") {
                return NextResponse.json(
                    { error: "Verification request already exists" },
                    { status: 409 }
                );
            }

            throw error;
        }

        return NextResponse.json(
            {
                message: "Verification request submitted successfully",
                verificationRequest: data,
            },
            {
                status: 201,
                headers: {
                    "Cache-Control": "private, no-store",
                },
            }
        );
    } catch (error) {
        console.error("Verification request error:", error);

        return NextResponse.json(
            { error: "Unable to submit verification request" },
            { status: 500 }
        );
    }
}

// Retrieve candidate or HR verification requests
export async function GET() {
    try {
        const supabase = await createClient();

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const admin = getAdminClient();

        const { data: profile } = await admin
            .from("profiles")
            .select("role, company_id, approval_status")
            .eq("id", user.id)
            .single();

        if (!profile || profile.approval_status !== "approved") {
            return NextResponse.json(
                { error: "Access denied" },
                { status: 403 }
            );
        }

        let query = admin
            .from("verification_requests")
            .select(
                "id, offer_id, company_id, status, remarks, created_at, document_consent, consent_given_at, consent_version"
            )
            .order("created_at", { ascending: false })
            .limit(100);

        if (profile.role === "candidate") {
            query = query.eq("requested_by", user.id);

        } else if (profile.role === "hr" && profile.company_id) {

            const { data: company, error: companyError } = await admin
                .from("companies")
                .select("id")
                .eq("id", profile.company_id)
                .eq("status", "verified")
                .maybeSingle();

            if (companyError) {
                throw companyError;
            }

            if (!company) {
                return NextResponse.json(
                    { error: "Company is not verified" },
                    { status: 403 }
                );
            }

            // HR receives only company-specific,
            // explicitly consented verification requests
            query = query
                .eq("company_id", profile.company_id)
                .eq("document_consent", true)
                .not("consent_given_at", "is", null)
                .eq("consent_version", CONSENT_VERSION);

        } else {
            return NextResponse.json(
                { error: "Access denied" },
                { status: 403 }
            );
        }

        const { data, error } = await query;

        if (error) {
            throw error;
        }

        return NextResponse.json(
            { verificationRequests: data },
            {
                headers: {
                    "Cache-Control": "private, no-store",
                },
            }
        );
    } catch (error) {
        console.error("Fetch verification requests error:", error);

        return NextResponse.json(
            { error: "Unable to retrieve verification requests" },
            { status: 500 }
        );
    }
}