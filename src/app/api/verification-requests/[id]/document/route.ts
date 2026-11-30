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

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        if (!UUID_REGEX.test(id)) {
            return NextResponse.json(
                { error: "Invalid request ID" },
                { status: 400 }
            );
        }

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

        const admin = createAdminClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!,
            {
                auth: {
                    persistSession: false,
                    autoRefreshToken: false,
                },
            }
        );

        // Validate HR authorization
        const { data: profile } = await admin
            .from("profiles")
            .select("role, company_id, approval_status")
            .eq("id", user.id)
            .single();

        if (
            !profile ||
            profile.role !== "hr" ||
            profile.approval_status !== "approved" ||
            !profile.company_id
        ) {
            return NextResponse.json(
                { error: "Access denied" },
                { status: 403 }
            );
        }

        // Validate company
        const { data: company } = await admin
            .from("companies")
            .select("id, name")
            .eq("id", profile.company_id)
            .eq("status", "verified")
            .maybeSingle();

        if (!company) {
            return NextResponse.json(
                { error: "Company is not verified" },
                { status: 403 }
            );
        }

        // Validate request and explicit candidate consent
        const { data: verification } = await admin
            .from("verification_requests")
            .select(
                "id, offer_id, requested_by, status, document_consent, consent_given_at, consent_version"
            )
            .eq("id", id)
            .eq("company_id", profile.company_id)
            .eq("status", "pending")
            .eq("document_consent", true)
            .not("consent_given_at", "is", null)
            .eq("consent_version", CONSENT_VERSION)
            .maybeSingle();

        if (!verification) {
            return NextResponse.json(
                {
                    error: "Authorized verification request not found",
                },
                { status: 404 }
            );
        }

        // Retrieve candidate-owned offer
        const { data: offer } = await admin
            .from("offers")
            .select(
                "id, candidate_id, company_id, company_name, job_title, offer_reference, document_path, status"
            )
            .eq("id", verification.offer_id)
            .eq("candidate_id", verification.requested_by)
            .maybeSingle();

        if (
            !offer ||
            !offer.document_path ||
            offer.status !== "pending"
        ) {
            return NextResponse.json(
                { error: "Offer document unavailable" },
                { status: 404 }
            );
        }

        // Prevent unauthorized cross-company access
        if (
            offer.company_id &&
            offer.company_id !== profile.company_id
        ) {
            return NextResponse.json(
                { error: "Company mismatch" },
                { status: 403 }
            );
        }

        // Validate issuer name for unlinked offers
        if (
            !offer.company_id &&
            normalizeCompanyName(offer.company_name) !==
            normalizeCompanyName(company.name)
        ) {
            return NextResponse.json(
                { error: "Issuing company mismatch" },
                { status: 403 }
            );
        }

        // Generate temporary private document URL
        const { data, error } = await admin.storage
            .from("offer-documents")
            .createSignedUrl(offer.document_path, 60);

        if (error || !data?.signedUrl) {
            throw error || new Error(
                "Unable to generate document URL"
            );
        }

        // Record authorized document access
        const { error: auditError } = await admin
            .from("audit_logs")
            .insert({
                actor_id: user.id,
                action: "offer_document_access",
                entity_type: "offer",
                entity_id: offer.id,
                details: {
                    request_id: id,
                    company_id: profile.company_id,
                    consent_version: verification.consent_version,
                    consent_given_at: verification.consent_given_at,
                    access_expires_in: 60,
                },
            });

        if (auditError) {
            throw auditError;
        }

        return NextResponse.json(
            {
                documentUrl: data.signedUrl,
                expiresIn: 60,
                offer: {
                    id: offer.id,
                    companyName: offer.company_name,
                    jobTitle: offer.job_title,
                    reference: offer.offer_reference,
                },
            },
            {
                headers: {
                    "Cache-Control": "private, no-store",
                },
            }
        );

    } catch (error) {
        console.error("Document access error:", error);

        return NextResponse.json(
            { error: "Unable to access offer document" },
            { status: 500 }
        );
    }
}