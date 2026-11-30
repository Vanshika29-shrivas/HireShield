import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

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
            profile.role !== "candidate" ||
            profile.approval_status !== "approved"
        ) {
            return NextResponse.json(
                { error: "Access denied" },
                { status: 403 }
            );
        }

        const [offersResult, companiesResult] =
            await Promise.all([
                admin
                    .from("offers")
                    .select(
                        "id, company_id, company_name, job_title, status, created_at"
                    )
                    .eq("candidate_id", user.id)
                    .order("created_at", { ascending: false }),

                admin
                    .from("companies")
                    .select("id, name")
                    .eq("status", "verified")
                    .order("name"),
            ]);

        if (offersResult.error) {
            throw offersResult.error;
        }

        if (companiesResult.error) {
            throw companiesResult.error;
        }

        return NextResponse.json(
            {
                offers: offersResult.data ?? [],
                companies: companiesResult.data ?? [],
            },
            {
                headers: {
                    "Cache-Control": "private, no-store",
                },
            }
        );

    } catch (error) {
        console.error("Verification options error:", error);

        return NextResponse.json(
            { error: "Unable to load verification options" },
            { status: 500 }
        );
    }
}