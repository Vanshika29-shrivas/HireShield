import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { UserRole } from "@/lib/types";

export async function requireRole(role: UserRole) {
    const supabase = await createClient();

    const {
        data: { user },
        error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
        redirect(`/login/${role}`);
    }

    const { data: profile, error } = await supabase
        .from("profiles")
        .select("id, full_name, role, approval_status, company_id")
        .eq("id", user.id)
        .single();

    if (
        error ||
        !profile ||
        profile.role !== role ||
        profile.approval_status !== "approved"
    ) {
        redirect(`/login/${role}`);
    }

    if (role === "admin") {
        const { data, error: mfaError } =
            await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

        if (mfaError || data?.currentLevel !== "aal2") {
            redirect("/login/admin");
        }
    }

    return { user, profile, supabase };
}