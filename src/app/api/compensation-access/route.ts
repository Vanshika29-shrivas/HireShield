import { NextRequest, NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function response(data: unknown, status = 200) {
    return NextResponse.json(data, {
        status,
        headers: {
            "Cache-Control": "private, no-store",
        },
    });
}

export async function GET(request: NextRequest) {
    try {
        const requestId =
            request.nextUrl.searchParams.get("requestId");

        if (!requestId || !UUID_REGEX.test(requestId)) {
            return response(
                { error: "Invalid request ID" },
                400
            );
        }

        const supabase = await createClient();

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return response({ error: "Unauthorized" }, 401);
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

        // Validate HR account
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
            return response({ error: "Access denied" }, 403);
        }

        // Validate HR company
        const { data: company } = await admin
            .from("companies")
            .select("id")
            .eq("id", profile.company_id)
            .eq("status", "verified")
            .maybeSingle();

        if (!company) {
            return response(
                { error: "Company is not verified" },
                403
            );
        }

        // Validate active candidate consent
        const { data: consent, error: consentError } = await admin
            .from("consent_requests")
            .select(
                "id, offer_id, candidate_id, expires_at, approved_at, consent_version"
            )
            .eq("id", requestId)
            .eq("requested_by", user.id)
            .eq("requester_company_id", profile.company_id)
            .eq("status", "approved")
            .eq("consent_version", "1.0")
            .not("approved_at", "is", null)
            .is("revoked_at", null)
            .gt("expires_at", new Date().toISOString())
            .maybeSingle();

        if (consentError) throw consentError;

        if (!consent) {
            return response(
                {
                    error: "Consent is missing, expired or revoked",
                },
                403
            );
        }

        // Retrieve verified compensation
        const { data: offer, error: offerError } = await admin
            .from("offers")
            .select(
                "id, company_name, job_title, annual_salary, currency, status"
            )
            .eq("id", consent.offer_id)
            .eq("candidate_id", consent.candidate_id)
            .eq("status", "verified")
            .maybeSingle();

        if (offerError) throw offerError;

        if (!offer || offer.annual_salary === null) {
            return response(
                { error: "Verified compensation unavailable" },
                404
            );
        }

        // Record compensation access
        const { error: auditError } = await admin
            .from("audit_logs")
            .insert({
                actor_id: user.id,
                action: "compensation_details_accessed",
                entity_type: "consent_request",
                entity_id: consent.id,
                details: {
                    offer_id: offer.id,
                    company_id: profile.company_id,
                    consent_version: consent.consent_version,
                },
            });

        if (auditError) throw auditError;

        // Recheck consent before releasing compensation
        const { data: activeConsent, error: recheckError } =
            await admin
                .from("consent_requests")
                .select("id")
                .eq("id", consent.id)
                .eq("requested_by", user.id).eq("requester_company_id", profile.company_id)
                .eq("status", "approved")
                .eq("consent_version", "1.0")
                .is("revoked_at", null)
                .gt("expires_at", new Date().toISOString())
                .maybeSingle();

        if (recheckError) throw recheckError;

        if (!activeConsent) {
            return response(
                { error: "Compensation access is no longer authorized" },
                403
            );
        }

        return response({
            compensation: {
                offerId: offer.id,
                companyName: offer.company_name,
                jobTitle: offer.job_title,
                annualSalary: offer.annual_salary,
                currency: offer.currency || "INR",
                verificationStatus: offer.status,
                accessExpiresAt: consent.expires_at,
            },
        });

    } catch (error) {
        console.error("Compensation access error:", error);

        return response(
            { error: "Unable to retrieve compensation details" },
            500
        );
    }
}
