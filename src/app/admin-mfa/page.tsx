"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AdminMFAPage() {
    const [factorId, setFactorId] = useState("");
    const [qrCode, setQrCode] = useState("");
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function initialize() {
            const supabase = createClient();

            try {
                const {
                    data: { user },
                    error: userError,
                } = await supabase.auth.getUser();

                if (userError || !user) {
                    window.location.replace("/login/admin");
                    return;
                }

                const { data: profile, error: profileError } =
                    await supabase
                        .from("profiles")
                        .select("role, approval_status")
                        .eq("id", user.id)
                        .single();

                if (
                    profileError ||
                    profile?.role !== "admin" ||
                    profile.approval_status !== "approved"
                ) {
                    await supabase.auth.signOut();
                    window.location.replace("/login/admin");
                    return;
                }

                const { data: assurance, error: assuranceError } =
                    await supabase.auth.mfa
                        .getAuthenticatorAssuranceLevel();

                if (assuranceError) throw assuranceError;

                if (assurance?.currentLevel === "aal2") {
                    window.location.replace("/dashboard/admin");
                    return;
                }

                const { data: factors, error: factorError } =
                    await supabase.auth.mfa.listFactors();

                if (factorError) throw factorError;

                const existing = factors.totp.find(
                    (factor) => factor.status === "verified"
                );

                if (existing) {
                    setFactorId(existing.id);
                    return;
                }

                // Remove incomplete TOTP enrollments only
                for (const factor of factors.all) {
                    if (
                        factor.factor_type === "totp" &&
                        factor.status === "unverified"
                    ) {
                        const { error } =
                            await supabase.auth.mfa.unenroll({
                                factorId: factor.id,
                            });

                        if (error) throw error;
                    }
                }

                const { data, error: enrollError } =
                    await supabase.auth.mfa.enroll({
                        factorType: "totp",
                        friendlyName: "HireShield Admin",
                    });

                if (enrollError) throw enrollError;

                setFactorId(data.id);
                setQrCode(data.totp.qr_code);

            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to initialize MFA"
                );
            } finally {
                setLoading(false);
            }
        }

        void initialize();
    }, []);

    async function verifyCode(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError("");

        if (!factorId || !/^\d{6}$/.test(code)) {
            setError("Enter a valid six-digit authenticator code.");
            return;
        }

        setBusy(true);

        try {
            const supabase = createClient();

            const { error: verifyError } =
                await supabase.auth.mfa.challengeAndVerify({
                    factorId,
                    code,
                });

            if (verifyError) throw verifyError;

            const { data, error: assuranceError } =
                await supabase.auth.mfa
                    .getAuthenticatorAssuranceLevel();

            if (
                assuranceError ||
                data?.currentLevel !== "aal2"
            ) {
                throw new Error("MFA verification incomplete.");
            }

            setQrCode("");
            setCode("");

            window.location.replace("/dashboard/admin");

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Invalid authenticator code"
            );
        } finally {
            setBusy(false);
        }
    }

    async function cancelLogin() {
        const supabase = createClient();

        await supabase.auth.signOut();

        window.location.replace("/login/admin");
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
            <section className="w-full max-w-md space-y-6 rounded-xl border border-slate-200 bg-white p-8 shadow-sm">

                <div className="text-center">
                    <h1 className="text-3xl font-bold text-[#1B2B4A]">
                        HireShield
                    </h1>

                    <p className="mt-2 font-semibold text-[#358A2D]">
                        Administrator Security
                    </p>
                </div>

                <h2 className="text-xl font-semibold text-[#1B2B4A]">
                    Multi-Factor Authentication
                </h2>

                {error && (
                    <div
                        role="alert"
                        className="rounded-lg bg-red-50 p-4 text-sm text-red-800"
                    >
                        {error}
                    </div>
                )}

                {loading ? (
                    <p>Initializing secure authentication...</p>
                ) : (
                    <>
                        {qrCode && (
                            <div className="space-y-4 text-center">
                                <p className="text-sm text-slate-600">
                                    Scan this QR code using Google
                                    Authenticator or Microsoft Authenticator.
                                </p>

                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={qrCode}
                                    alt="Authenticator enrollment QR code"
                                    className="mx-auto h-48 w-48"
                                />

                                <p className="text-xs text-red-700">
                                    Keep this QR code private.
                                    Never share it with anyone.
                                </p>
                            </div>
                        )}

                        {factorId && (
                            <form
                                onSubmit={verifyCode}
                                className="space-y-4"
                            >
                                <label className="block text-sm font-medium">
                                    Authenticator Code

                                    <input
                                        required
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        maxLength={6}
                                        value={code}
                                        onChange={(e) =>
                                            setCode(
                                                e.target.value.replace(
                                                    /\D/g,
                                                    ""
                                                )
                                            )
                                        }
                                        placeholder="000000"
                                        className="mt-2 w-full rounded-lg border border-slate-300 p-3 text-center text-xl tracking-widest"
                                    />
                                </label>

                                <button
                                    type="submit"
                                    disabled={busy || code.length !== 6}
                                    className="w-full rounded-lg bg-[#358A2D] p-3 font-semibold text-white disabled:opacity-50"
                                >
                                    {busy
                                        ? "Verifying..."
                                        : "Verify & Continue"}
                                </button>
                            </form>
                        )}
                    </>
                )}

                <button
                    onClick={cancelLogin}
                    disabled={busy}
                    className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                >
                    Cancel & Sign Out
                </button>

                <p className="text-center text-xs text-slate-500">
                    Protected administrator access.
                    Multi-factor authentication is mandatory.
                </p>
            </section>
        </main>
    );
}