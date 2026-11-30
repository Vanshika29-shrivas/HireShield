import { NextRequest, NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function response(data: unknown, status = 200) {
    return NextResponse.json(data, {
        status,
        headers: { "Cache-Control": "private, no-store" },
    });
}

async function getContext() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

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

    const { data: profile } = await admin
        .from("profiles")
        .select("id, role, company_id, approval_status")
        .eq("id", user.id)
        .single();

    if (!profile || profile.approval_status !== "approved") {
        return null;
    }

    if (profile.role === "hr") {
        if (!profile.company_id) return null;

        const { data: company } = await admin
            .from("companies")
            .select("id")
            .eq("id", profile.company_id)
            .eq("status", "verified")
            .maybeSingle();

        if (!company) return null;
    }

    return { user, profile, admin };
}

// LIST REQUESTS
export async function GET() {
    try {
        const context = await getContext();

        if (!context) {
            return response({ error: "Unauthorized" }, 401);
        }

        const { user, profile, admin } = context;

        let query = admin
            .from("consent_requests")
            .select(
                "id, offer_id, candidate_id, requested_by, requester_company_id, purpose, status, expires_at, created_at, approved_at, denied_at, revoked_at"
            )
            .order("created_at", { ascending: false })
            .limit(100);

        if (profile.role === "candidate") {
            query = query.eq("candidate_id", user.id);
        } else if (profile.role === "hr") {
            query = query.eq("requested_by", user.id).eq("requester_company_id", profile.company_id);
        } else {
            return response({ error: "Access denied" }, 403);
        }

        const { data, error } = await query;

        if (error) throw error;

        if (profile.role === "candidate") {
            const requesterIds = [
                ...new Set((data || []).map((item) => item.requested_by)),
            ];

            if (requesterIds.length === 0) {
                return response({ requests: [] });
            }

            const { data: requesters, error: requesterError } = await admin
                .from("profiles")
                .select("id, full_name, company_id")
                .in("id", requesterIds)
                .eq("role", "hr")
                .eq("approval_status", "approved");

            if (requesterError) throw requesterError;

            const companyIds = [
                ...new Set(
                    (requesters || [])
                        .map((item) => item.company_id)
                        .filter(Boolean)
                ),
            ];

            const { data: companies, error: companyError } = await admin
                .from("companies")
                .select("id, name")
                .in("id", companyIds)
                .eq("status", "verified");

            if (companyError) throw companyError;

            const enrichedRequests = (data || []).map((item) => {
                const requester = requesters?.find(
                    (person) => person.id === item.requested_by && person.company_id === item.requester_company_id
                );

                const company = companies?.find(
                    (company) => company.id === requester?.company_id
                );

                return {
                    ...item,
                    requester_name: requester?.full_name || null,
                    requester_company: company?.name || null,
                };
            });

            return response({ requests: enrichedRequests });
        }

        return response({ requests: data });

    } catch (error) {
        console.error("Compensation list error:", error);
        return response({ error: "Unable to load requests" }, 500);
    }
}

// HR CREATES A REQUEST
export async function POST(request: NextRequest) {
    try {
        const context = await getContext();

        if (!context) {
            return response({ error: "Unauthorized" }, 401);
        }

        const { user, profile, admin } = context;

        if (profile.role !== "hr") {
            return response({ error: "HR access required" }, 403);
        }

        const body = await request.json();
        const offerId = body.offerId;
        const purpose =
            typeof body.purpose === "string"
                ? body.purpose.trim()
                : "";

        if (
            typeof offerId !== "string" ||
            !UUID_REGEX.test(offerId) ||
            purpose.length < 10 ||
            purpose.length > 500
        ) {
            return response(
                { error: "Valid offer ID and purpose required" },
                400
            );
        }

        const { data, error } = await admin.rpc(
            "create_compensation_request",
            {
                p_offer_id: offerId,
                p_hr_id: user.id,
                p_purpose: purpose,
            }
        );

        if (error) {
            if (error.code === "23505") {
                return response(
                    { error: "An active request already exists" },
                    409
                );
            }

            if (error.code === "P0001") {
                return response({ error: error.message }, 400);
            }

            throw error;
        }

        return response(
            {
                message: "Compensation request submitted",
                result: data,
            },
            201
        );

    } catch (error) {
        console.error("Compensation request error:", error);
        return response({ error: "Unable to create request" }, 500);
    }
}

// CANDIDATE APPROVES, DENIES OR REVOKES
export async function PATCH(request: NextRequest) {
    try {
        const context = await getContext();

        if (!context) {
            return response({ error: "Unauthorized" }, 401);
        }

        const { user, profile, admin } = context;

        if (profile.role !== "candidate") {
            return response(
                { error: "Candidate access required" },
                403
            );
        }

        const body = await request.json();
        const requestId = body.requestId;
        const decision = body.decision;

        if (
            typeof requestId !== "string" ||
            !UUID_REGEX.test(requestId) ||
            !["approved", "denied", "revoked"].includes(decision)
        ) {
            return response({ error: "Invalid request" }, 400);
        }

        const { data, error } = await admin.rpc(
            "process_compensation_consent",
            {
                p_request_id: requestId,
                p_candidate_id: user.id,
                p_decision: decision,
            }
        );

        if (error) {
            if (error.code === "P0001") {
                return response({ error: error.message }, 400);
            }

            throw error;
        }

        return response({
            message: `Compensation access ${decision}`,
            result: data,
        });

    } catch (error) {
        console.error("Consent decision error:", error);
        return response({ error: "Unable to update consent" }, 500);
    }
}
