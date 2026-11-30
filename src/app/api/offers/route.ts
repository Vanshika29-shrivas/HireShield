import { NextRequest, NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { analyzePdf } from "@/lib/verification/analyze-pdf";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Authentication required." },
                { status: 401 }
            );
        }

        const { data: profile } = await supabase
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
                { error: "Access denied." },
                { status: 403 }
            );
        }

        const form = await request.formData();

        const file = form.get("file");
        const companyName = String(
            form.get("companyName") ?? ""
        ).trim();

        const jobTitle = String(
            form.get("jobTitle") ?? ""
        ).trim();

        const reference = String(
            form.get("reference") ?? ""
        ).trim();

        const salaryText = String(
            form.get("salary") ?? ""
        ).trim();

        const salary = Number(salaryText);

        if (
            !(file instanceof File) ||
            !companyName ||
            !jobTitle ||
            !salaryText ||
            !Number.isFinite(salary) ||
            salary <= 0 ||
            salary > 999999999999 ||
            companyName.length > 200 ||
            jobTitle.length > 200 ||
            reference.length > 150
        ) {
            return NextResponse.json(
                { error: "Invalid offer details." },
                { status: 400 }
            );
        }

        if (
            file.size === 0 ||
            file.size > 5 * 1024 * 1024
        ) {
            return NextResponse.json(
                { error: "Upload a PDF smaller than 5 MB." },
                { status: 400 }
            );
        }

        const buffer = Buffer.from(
            await file.arrayBuffer()
        );

        if (
            file.type !== "application/pdf" ||
            buffer.subarray(0, 5).toString() !== "%PDF-"
        ) {
            return NextResponse.json(
                { error: "Only PDF documents are accepted." },
                { status: 400 }
            );
        }

        const hash = createHash("sha256")
            .update(buffer)
            .digest("hex");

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

        const { data: existing, error: lookupError } =
            await admin
                .from("offers")
                .select("id")
                .eq("uploaded_by", user.id)
                .eq("document_hash", hash)
                .limit(1);

        if (lookupError) {
            throw lookupError;
        }

        if (existing && existing.length > 0) {
            return NextResponse.json(
                {
                    error:
                        "Duplicate detected. You have already uploaded this document.",
                },
                { status: 409 }
            );
        }

        const reasons: string[] = [];
        let riskScore = 0;

        if (!reference) {
            riskScore += 25;
            reasons.push("Offer reference number missing.");
        }

        riskScore += 20;

        reasons.push(
            "Issuer authenticity has not yet been confirmed."
        );

        const analysis = await analyzePdf(buffer, {
            companyName,
            jobTitle,
            reference,
        });

        riskScore = Math.min(
            riskScore + analysis.riskScore,
            100
        );

        reasons.push(...analysis.reasons);

        const path = `${user.id}/${randomUUID()}.pdf`;

        const { error: storageError } =
            await admin.storage
                .from("offer-documents")
                .upload(path, buffer, {
                    contentType: "application/pdf",
                    upsert: false,
                });

        if (storageError) {
            throw storageError;
        }

        const { data: offer, error: insertError } =
            await admin
                .from("offers")
                .insert({
                    uploaded_by: user.id,
                    candidate_id: user.id,
                    company_name: companyName,
                    job_title: jobTitle,
                    offer_reference: reference || null,
                    annual_salary: salary,
                    currency: "INR",
                    document_path: path,
                    document_hash: hash,
                    source: "candidate",
                    status: "pending",
                    risk_score: riskScore,
                    risk_reasons: reasons,
                })
                .select("id, status, risk_score, risk_reasons")
                .single();

        if (insertError) {
            await admin.storage
                .from("offer-documents")
                .remove([path]);

            if (insertError.code === "23505") {
                return NextResponse.json(
                    { error: "Duplicate document detected." },
                    { status: 409 }
                );
            }

            throw insertError;
        }

        return NextResponse.json(
            { success: true, offer },
            { status: 201 }
        );
    } catch (error) {
        console.error("OFFER UPLOAD ERROR:", error);

        return NextResponse.json(
            { error: "Unable to process offer document." },
            { status: 500 }
        );
    }
}
