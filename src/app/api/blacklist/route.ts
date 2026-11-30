import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

function response(data: unknown, status = 200) {
    return NextResponse.json(data, {
        status,
        headers: {
            "Cache-Control": "private, no-store",
        },
    });
}

export async function GET() {
    try {
        const supabase = await createClient();

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return response(
                { error: "Authentication required" },
                401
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

        const { data: profile } = await admin
            .from("profiles")
            .select("role, approval_status, company_id")
            .eq("id", user.id)
            .single();

        if (
            !profile ||
            profile.approval_status !== "approved" ||
            !["admin", "candidate", "hr", "company"]
                .includes(profile.role)
        ) {
            return response(
                { error: "Access denied" },
                403
            );
        }

        if (profile.role === "admin") {
            const { data, error } =
                await supabase.auth.mfa
                    .getAuthenticatorAssuranceLevel();

            if (error || data?.currentLevel !== "aal2") {
                return response(
                    { error: "Administrator MFA required" },
                    403
                );
            }
        }

        if (["hr", "company"].includes(profile.role)) {
            const { data: company } = await admin
                .from("companies")
                .select("id")
                .eq("id", profile.company_id)
                .eq("status", "verified")
                .maybeSingle();

            if (!company) {
                return response(
                    { error: "Verified company required" },
                    403
                );
            }
        }

        const isAdmin = profile.role === "admin";

        const { data, error } = await admin
            .from("blacklist")
            .select(`
                id,
                subject,
                active,
                created_at,
                fraud_reports!inner(
                    status,
                    evidence_verified
                )
            `)
            .eq("active", true)
            .eq("fraud_reports.status", "confirmed")
            .eq("fraud_reports.evidence_verified", true)
            .order("created_at", { ascending: false })
            .limit(100);

        if (error) throw error;

        const records = (data || []).map((record) => ({
            id: record.id,
            subject: isAdmin
                ? record.subject
                : "Restricted fraud case",
            active: record.active,
            created_at: record.created_at,
            status: "confirmed",
            evidenceVerified: true,
            reason: "Confirmed through administrative investigation.",
        }));

        return response({
            records,
            total: records.length,
        });

    } catch (error) {
        console.error("Blacklist retrieval error:", error);

        return response(
            { error: "Unable to retrieve blacklist records" },
            500
        );
    }
}