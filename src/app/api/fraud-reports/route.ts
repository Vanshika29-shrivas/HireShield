import { NextRequest, NextResponse } from "next/server";
import { createHash, randomUUID } from "crypto";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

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
        !["candidate", "hr"].includes(profile.role)
    ) {
        return null;
    }

    if (profile.role === "hr") {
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

// Retrieve the user's own reports
export async function GET() {
    try {
        const context = await getContext();

        if (!context) {
            return response({ error: "Unauthorized" }, 401);
        }

        const { user, admin } = context;

        const { data, error } = await admin
            .from("fraud_reports")
            .select(
                "id, subject, description, status, evidence_verified, review_remarks, reviewed_at, created_at"
            )
            .eq("reported_by", user.id)
            .order("created_at", { ascending: false })
            .limit(100);

        if (error) throw error;

        return response({ reports: data });

    } catch (error) {
        console.error("Fraud report list error:", error);

        return response(
            { error: "Unable to load reports" },
            500
        );
    }
}

// Submit a fraud report with evidence
export async function POST(request: NextRequest) {
    try {
        const context = await getContext();

        if (!context) {
            return response({ error: "Unauthorized" }, 401);
        }

        const { user, admin } = context;

        const form = await request.formData();

        const subject = String(
            form.get("subject") || ""
        ).trim();

        const description = String(
            form.get("description") || ""
        ).trim();

        const evidence = form.get("evidence");

        if (
            subject.length < 3 ||
            subject.length > 200 ||
            description.length < 20 ||
            description.length > 2000
        ) {
            return response(
                {
                    error: "Provide a valid subject and detailed description",
                },
                400
            );
        }

        if (!(evidence instanceof File)) {
            return response(
                { error: "Supporting evidence is required" },
                400
            );
        }

        if (
            evidence.size === 0 ||
            evidence.size > 4 * 1024 * 1024
        ) {
            return response(
                { error: "Evidence must be between 1 byte and 4 MB" },
                400
            );
        }

        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png",
        ];

        if (!allowedTypes.includes(evidence.type)) {
            return response(
                { error: "Only PDF, JPEG and PNG evidence is allowed" },
                400
            );
        }

        const buffer = Buffer.from(
            await evidence.arrayBuffer()
        );

        // Validate file signatures
        const isPDF =
            buffer.subarray(0, 5).toString() === "%PDF-";

        const isJPEG =
            buffer.subarray(0, 3).toString("hex") === "ffd8ff";

        const isPNG =
            buffer.subarray(0, 8).toString("hex") ===
            "89504e470d0a1a0a";

        const validSignature =
            (evidence.type === "application/pdf" && isPDF) ||
            (evidence.type === "image/jpeg" && isJPEG) ||
            (evidence.type === "image/png" && isPNG);

        if (!validSignature) {
            return response(
                { error: "Invalid evidence file format" },
                400
            );
        }

        // Generate evidence fingerprint
        const evidenceHash = createHash("sha256")
            .update(buffer)
            .digest("hex");

        const { data: existing, error: duplicateError } =
            await admin
                .from("fraud_reports")
                .select("id")
                .eq("reported_by", user.id)
                .eq("evidence_hash", evidenceHash)
                .eq("subject", subject)
                .in("status", ["pending", "investigating"])
                .limit(1);

        if (duplicateError) throw duplicateError;

        if (existing && existing.length > 0) {
            return response(
                { error: "This evidence has already been reported for this subject" },
                409
            );
        }

        const extension = isPDF
            ? "pdf"
            : isJPEG
                ? "jpg"
                : "png";

        const evidencePath =
            `${user.id}/${randomUUID()}.${extension}`;

        const { error: uploadError } = await admin.storage
            .from("fraud-evidence")
            .upload(evidencePath, buffer, {
                contentType: evidence.type,
                upsert: false,
            });

        if (uploadError) throw uploadError;

        const { data: report, error: insertError } = await admin
            .from("fraud_reports")
            .insert({
                reported_by: user.id,
                subject,
                description,
                evidence_path: evidencePath,
                evidence_hash: evidenceHash,
                evidence_verified: false,
                status: "pending",
            })
            .select("id, status, created_at")
            .single();

        if (insertError) {
            await admin.storage
                .from("fraud-evidence")
                .remove([evidencePath]);

            throw insertError;
        }

        return response(
            {
                message: "Fraud report submitted for investigation",
                report,
            },
            201
        );

    } catch (error) {
        console.error("Fraud report submission error:", error);

        return response(
            { error: "Unable to submit fraud report" },
            500
        );
    }
}