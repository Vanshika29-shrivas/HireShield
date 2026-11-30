import { NextRequest, NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        if (!UUID_REGEX.test(id)) {
            return NextResponse.json(
                { error: "Invalid verification request ID" },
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

        const { data: profile } = await admin
            .from("profiles")
            .select("role, approval_status, company_id")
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

        const body = await request.json().catch(() => null);

        const decision = body?.decision;
        const remarks = body?.remarks ?? "";

        if (
            decision !== "verified" &&
            decision !== "rejected"
        ) {
            return NextResponse.json(
                { error: "Invalid verification decision" },
                { status: 400 }
            );
        }

        if (
            typeof remarks !== "string" ||
            remarks.length > 1000
        ) {
            return NextResponse.json(
                { error: "Remarks must not exceed 1000 characters" },
                { status: 400 }
            );
        }

        if (!remarks.trim()) {
            return NextResponse.json(
                { error: "Verification remarks are required" },
                { status: 400 }
            );
        }

        const { data, error } = await admin.rpc(
            "process_verification",
            {
                p_request_id: id,
                p_hr_id: user.id,
                p_decision: decision,
                p_remarks: remarks.trim(),
            }
        );

        if (error) {
            const message = error.message;

            if (
                message === "Unauthorized HR account" ||
                message === "Company is not verified" ||
                message === "Company mismatch"
            ) {
                return NextResponse.json(
                    { error: "Access denied" },
                    { status: 403 }
                );
            }

            if (
                message === "Verification request not found" ||
                message === "Offer not found"
            ) {
                return NextResponse.json(
                    { error: "Verification request not found" },
                    { status: 404 }
                );
            }

            if (
                message === "Request already processed" ||
                message === "Offer already processed"
            ) {
                return NextResponse.json(
                    { error: "Verification already processed" },
                    { status: 409 }
                );
            }

            throw error;
        }

        return NextResponse.json({
            message: "Verification decision recorded successfully",
            result: data,
        });

    } catch (error) {
        console.error("HR verification error:", error);

        return NextResponse.json(
            { error: "Unable to process verification" },
            { status: 500 }
        );
    }
}
