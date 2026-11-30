import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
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
        error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    // Require administrator MFA
    const { data: assurance, error: assuranceError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

    if (
        assuranceError ||
        assurance?.currentLevel !== "aal2"
    ) {
        return null;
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
        .select("role, approval_status")
        .eq("id", user.id)
        .single();

    if (
        !profile ||
        profile.role !== "admin" ||
        profile.approval_status !== "approved"
    ) {
        return null;
    }

    return { user, admin };
}

// List reports or access private evidence
export async function GET(request: NextRequest) {
    try {
        const context = await getContext();

        if (!context) {
            return response(
                { error: "Administrator MFA required" },
                403
            );
        }

        const { user, admin } = context;

        const reportId =
            request.nextUrl.searchParams.get("evidence");

        if (reportId) {
            if (!UUID_REGEX.test(reportId)) {
                return response(
                    { error: "Invalid report ID" },
                    400
                );
            }

            const { data: report, error } = await admin
                .from("fraud_reports")
                .select("id, evidence_path")
                .eq("id", reportId)
                .maybeSingle();

            if (error) throw error;

            if (!report?.evidence_path) {
                return response(
                    { error: "Evidence not found" },
                    404
                );
            }

            const { data, error: storageError } =
                await admin.storage
                    .from("fraud-evidence")
                    .createSignedUrl(report.evidence_path, 60);

            if (storageError || !data?.signedUrl) {
                throw storageError ||
                new Error("Evidence unavailable");
            }

            const { error: auditError } = await admin
                .from("audit_logs")
                .insert({
                    actor_id: user.id,
                    action: "fraud_evidence_access",
                    entity_type: "fraud_report",
                    entity_id: reportId,
                    details: {
                        access_expires_in: 60,
                    },
                });

            if (auditError) throw auditError;

            return response({
                evidenceUrl: data.signedUrl,
                expiresIn: 60,
            });
        }

        const { data, error } = await admin
            .from("fraud_reports")
            .select(
                "id, subject, description, status, reported_by, evidence_verified, review_remarks, reviewed_at, created_at"
            )
            .order("created_at", { ascending: false })
            .limit(100);

        if (error) throw error;

        return response({ reports: data });

    } catch (error) {
        console.error("Admin fraud list error:", error);

        return response(
            { error: "Unable to retrieve fraud reports" },
            500
        );
    }
}

// Investigate, confirm or dismiss reports
export async function PATCH(request: NextRequest) {
    try {
        const context = await getContext();

        if (!context) {
            return response(
                { error: "Administrator MFA required" },
                403
            );
        }

        const { user, admin } = context;
        const body = await request.json();

        const reportId = body.reportId;
        const decision = body.decision;

        const remarks =
            typeof body.remarks === "string"
                ? body.remarks.trim()
                : "";

        if (
            typeof reportId !== "string" ||
            !UUID_REGEX.test(reportId) ||
            !["investigating", "confirmed", "dismissed"]
                .includes(decision) ||
            remarks.length < 10 ||
            remarks.length > 2000
        ) {
            return response(
                { error: "Invalid investigation details" },
                400
            );
        }

        let evidenceVerified = false;

        if (decision === "confirmed") {
            if (body.evidenceVerified !== true) {
                return response(
                    {
                        error: "Independent evidence verification is required",
                    },
                    400
                );
            }

            const { data: report, error } = await admin
                .from("fraud_reports")
                .select("evidence_path, evidence_hash")
                .eq("id", reportId)
                .maybeSingle();

            if (error) throw error;

            if (
                !report?.evidence_path ||
                !report.evidence_hash
            ) {
                return response(
                    { error: "Supporting evidence is missing" },
                    400
                );
            }

            const { data: file, error: downloadError } =
                await admin.storage
                    .from("fraud-evidence")
                    .download(report.evidence_path);

            if (downloadError || !file) {
                return response(
                    { error: "Unable to validate evidence" },
                    400
                );
            }

            const buffer = Buffer.from(
                await file.arrayBuffer()
            );

            const hash = createHash("sha256")
                .update(buffer)
                .digest("hex");

            if (hash !== report.evidence_hash) {
                return response(
                    { error: "Evidence integrity check failed" },
                    409
                );
            }

            evidenceVerified = true;
        }

        const { data, error } = await admin.rpc(
            "process_fraud_report",
            {
                p_report_id: reportId,
                p_admin_id: user.id,
                p_decision: decision,
                p_remarks: remarks,
                p_evidence_verified: evidenceVerified,
            }
        );

        if (error) {
            if (error.code === "P0001") {
                return response(
                    { error: error.message },
                    400
                );
            }

            throw error;
        }

        return response({
            message: `Fraud report ${decision}`,
            result: data,
        });

    } catch (error) {
        console.error("Fraud investigation error:", error);

        return response(
            { error: "Unable to process investigation" },
            500
        );
    }
}