"use client";

import { useEffect, useState } from "react";

type Offer = {
    id: string;
    company_name: string;
    job_title: string;
    status: string;
};

type ConsentRequest = {
    id: string;
    offer_id: string;
    requested_by: string;
    requester_name?: string;
    requester_company?: string;
    purpose: string;
    status: string;
    expires_at: string | null;
    created_at: string;
};

export default function CandidateCompensationPage() {
    const [offers, setOffers] = useState<Offer[]>([]);
    const [requests, setRequests] = useState<ConsentRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function loadData() {
        setLoading(true);

        try {
            const [offersRes, requestsRes] = await Promise.all([
                fetch("/api/verification-options", {
                    cache: "no-store",
                }),
                fetch("/api/compensation-requests", {
                    cache: "no-store",
                }),
            ]);

            const offersData = await offersRes.json();
            const requestsData = await requestsRes.json();

            if (!offersRes.ok || !requestsRes.ok) {
                throw new Error(
                    offersData.error ||
                    requestsData.error ||
                    "Unable to load compensation information"
                );
            }

            setOffers(
                (offersData.offers || []).filter(
                    (offer: Offer) => offer.status === "verified"
                )
            );

            setRequests(requestsData.requests || []);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load data"
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadData();
    }, []);

    async function copyOfferId(id: string) {
        try {
            await navigator.clipboard.writeText(id);
            setMessage("Offer ID copied successfully.");
            setError("");
        } catch {
            setError("Unable to copy. Please copy the ID manually.");
        }
    }

    async function updateConsent(
        id: string,
        decision: "approved" | "denied" | "revoked"
    ) {
        const confirmation =
            decision === "approved"
                ? "Allow this HR professional to access your verified annual compensation for seven days?"
                : decision === "revoked"
                    ? "Revoke future access to your compensation details?"
                    : "Deny this compensation access request?";

        if (!window.confirm(confirmation)) return;

        setBusy(true);
        setMessage("");
        setError("");

        try {
            const res = await fetch(
                "/api/compensation-requests",
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        requestId: id,
                        decision,
                    }),
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error);
            }

            setMessage(`Compensation access ${decision}.`);

            await loadData();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update consent"
            );
        } finally {
            setBusy(false);
        }
    }

    function isActive(request: ConsentRequest) {
        return (
            request.status === "approved" &&
            request.expires_at !== null &&
            new Date(request.expires_at).getTime() > Date.now()
        );
    }

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-3xl font-bold text-[#1B2B4A]">
                    Compensation Privacy
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Control who can access your verified compensation
                    information.
                </p>
            </div>

            <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                Your compensation information remains private unless
                you explicitly approve access. Approved access lasts
                seven days. You may revoke future access at any time.
                Previously disclosed information cannot be recalled.
            </div>

            {message && (
                <div
                    role="status"
                    className="rounded-lg bg-green-50 p-4 text-green-700"
                >
                    {message}
                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-4 text-red-700"
                >
                    {error}
                </div>
            )}

            <div className="grid gap-4 md:grid-cols-3">
                {[
                    ["Verified Offers", offers.length],
                    [
                        "Pending Requests",
                        requests.filter(
                            (r) => r.status === "pending"
                        ).length,
                    ],
                    [
                        "Active Permissions",
                        requests.filter(isActive).length,
                    ],
                ].map(([label, value]) => (
                    <div
                        key={label}
                        className="rounded-xl border border-slate-200 border-t-4 border-t-[#358A2D] bg-white p-5"
                    >
                        <p className="text-sm text-slate-500">
                            {label}
                        </p>

                        <p className="mt-2 text-3xl font-bold text-[#1B2B4A]">
                            {value}
                        </p>
                    </div>
                ))}
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-semibold text-[#1B2B4A]">
                    Share Verified Offer ID
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    Share an offer ID with an HR professional you trust.
                    Sharing the ID does not grant salary access.
                </p>

                {loading ? (
                    <p className="mt-4">Loading offers...</p>
                ) : offers.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500">
                        No verified offers available.
                    </p>
                ) : (
                    <div className="mt-4 space-y-3">
                        {offers.map((offer) => (
                            <div
                                key={offer.id}
                                className="rounded-lg border border-slate-200 p-4"
                            >
                                <p className="font-semibold text-[#1B2B4A]">
                                    {offer.company_name}
                                </p>

                                <p className="text-sm text-slate-600">
                                    {offer.job_title}
                                </p>

                                <p className="my-3 break-all rounded bg-slate-50 p-2 text-xs">
                                    {offer.id}
                                </p>

                                <button
                                    onClick={() => copyOfferId(offer.id)}
                                    className="rounded-lg bg-[#358A2D] px-4 py-2 text-sm text-white"
                                >
                                    Copy Offer ID
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-[#1B2B4A]">
                        Compensation Access Requests
                    </h2>

                    <button
                        onClick={loadData}
                        disabled={loading || busy}
                        className="rounded-lg border px-4 py-2 text-sm"
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <p>Loading requests...</p>
                ) : requests.length === 0 ? (
                    <p className="text-sm text-slate-500">
                        No compensation access requests received.
                    </p>
                ) : (
                    <div className="space-y-4">
                        {requests.map((request) => {
                            const offer = offers.find(
                                (o) => o.id === request.offer_id
                            );

                            const identityAvailable = Boolean(
                                request.requester_name &&
                                request.requester_company
                            );

                            return (
                                <div
                                    key={request.id}
                                    className="rounded-lg border border-slate-200 p-4"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="font-semibold text-[#1B2B4A]">
                                            {offer?.company_name ||
                                                "Recruitment Offer"}
                                        </p>

                                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">
                                            {request.status === "approved" &&
                                                !isActive(request)
                                                ? "Expired"
                                                : request.status}
                                        </span>
                                    </div>

                                    <p className="mt-3 text-sm">
                                        <strong>Requested by:</strong>{" "}
                                        {request.requester_name ||
                                            "Identity unavailable"}
                                    </p>

                                    <p className="mt-2 text-sm">
                                        <strong>Company:</strong>{" "}
                                        {request.requester_company ||
                                            "Company unavailable"}
                                    </p>

                                    <p className="mt-2 text-sm">
                                        <strong>Purpose:</strong>{" "}
                                        {request.purpose}
                                    </p>

                                    <p className="mt-2 text-xs text-slate-500">
                                        Requested:{" "}
                                        {new Date(
                                            request.created_at
                                        ).toLocaleString()}
                                    </p>

                                    {request.expires_at && (
                                        <p className="mt-2 text-xs text-slate-500">
                                            Expiry:{" "}
                                            {new Date(
                                                request.expires_at
                                            ).toLocaleString()}
                                        </p>
                                    )}

                                    {request.status === "pending" && (
                                        <div className="mt-4 flex flex-wrap gap-3">
                                            <button
                                                disabled={
                                                    busy ||
                                                    !identityAvailable
                                                }
                                                onClick={() =>
                                                    updateConsent(
                                                        request.id,
                                                        "approved"
                                                    )
                                                }
                                                className="rounded-lg bg-[#358A2D] px-4 py-2 text-sm text-white disabled:opacity-50"
                                            >
                                                Approve Access
                                            </button>

                                            <button
                                                disabled={busy}
                                                onClick={() =>
                                                    updateConsent(
                                                        request.id,
                                                        "denied"
                                                    )
                                                }
                                                className="rounded-lg bg-[#B3262E] px-4 py-2 text-sm text-white disabled:opacity-50"
                                            >
                                                Deny Access
                                            </button>
                                        </div>
                                    )}

                                    {request.status === "pending" &&
                                        !identityAvailable && (
                                            <p className="mt-3 text-xs text-red-700">
                                                Approval requires a disclosed
                                                requester identity.
                                            </p>
                                        )}

                                    {isActive(request) && (
                                        <button
                                            disabled={busy}
                                            onClick={() =>
                                                updateConsent(
                                                    request.id,
                                                    "revoked"
                                                )
                                            }
                                            className="mt-4 rounded-lg bg-[#B3262E] px-4 py-2 text-sm text-white disabled:opacity-50"
                                        >
                                            Revoke Access
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}