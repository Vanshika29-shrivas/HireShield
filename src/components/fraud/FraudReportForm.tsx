"use client";

import { useEffect, useState } from "react";

type FraudReport = {
    id: string;
    subject: string;
    description: string;
    status: string;
    evidence_verified: boolean;
    review_remarks: string | null;
    created_at: string;
};

export default function FraudReportForm() {
    const [reports, setReports] = useState<FraudReport[]>([]);
    const [subject, setSubject] = useState("");
    const [description, setDescription] = useState("");
    const [evidence, setEvidence] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function loadReports() {
        setLoading(true);

        try {
            const res = await fetch("/api/fraud-reports", {
                cache: "no-store",
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error);

            setReports(data.reports || []);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load reports"
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadReports();
    }, []);

    async function submitReport(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        const formElement = event.currentTarget;

        setMessage("");
        setError("");

        if (!evidence) {
            setError("Supporting evidence is required.");
            return;
        }

        if (evidence.size > 4 * 1024 * 1024) {
            setError("Evidence must not exceed 4 MB.");
            return;
        }

        setBusy(true);

        try {
            const form = new FormData();

            form.append("subject", subject.trim());
            form.append("description", description.trim());
            form.append("evidence", evidence);

            const res = await fetch("/api/fraud-reports", {
                method: "POST",
                body: form,
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error);

            setMessage(
                "Fraud report submitted successfully for investigation."
            );

            setSubject("");
            setDescription("");
            setEvidence(null);
            formElement.reset();

            await loadReports();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to submit report"
            );
        } finally {
            setBusy(false);
        }
    }

    function statusStyle(status: string) {
        switch (status) {
            case "confirmed":
                return "bg-red-100 text-red-800";
            case "dismissed":
                return "bg-slate-100 text-slate-700";
            case "investigating":
                return "bg-blue-100 text-blue-800";
            default:
                return "bg-amber-100 text-amber-800";
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-[#1B2B4A]">
                    Fraud Reporting
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Report suspicious recruitment activity with
                    supporting evidence.
                </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Reports are confidential and reviewed by authorized
                administrators. Only independently confirmed fraud
                may result in blacklisting.
            </div>

            {message && (
                <div role="status" className="rounded-lg bg-green-50 p-4 text-green-800">
                    {message}
                </div>
            )}

            {error && (
                <div role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">
                    {error}
                </div>
            )}

            <div className="grid gap-4 md:grid-cols-4">
                {[
                    ["Total Reports", reports.length],
                    [
                        "Pending",
                        reports.filter(
                            (r) => r.status === "pending"
                        ).length,
                    ],
                    [
                        "Investigating",
                        reports.filter(
                            (r) => r.status === "investigating"
                        ).length,
                    ],
                    [
                        "Confirmed",
                        reports.filter(
                            (r) => r.status === "confirmed"
                        ).length,
                    ],
                ].map(([label, value]) => (
                    <div
                        key={label}
                        className="rounded-xl border border-slate-200 border-t-4 border-t-[#B3262E] bg-white p-5"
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

            <form
                onSubmit={submitReport}
                className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
            >
                <h2 className="text-xl font-semibold text-[#1B2B4A]">
                    Submit Fraud Report
                </h2>

                <label className="block text-sm font-medium">
                    Report Subject

                    <input
                        required
                        minLength={3}
                        maxLength={200}
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Suspicious offer or recruitment activity"
                        className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                    />
                </label>

                <label className="block text-sm font-medium">
                    Detailed Description

                    <textarea
                        required
                        minLength={20}
                        maxLength={2000}
                        rows={5}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Explain the suspicious activity and relevant facts."
                        className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                    />
                </label>

                <label className="block text-sm font-medium">
                    Supporting Evidence

                    <input
                        required
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) =>
                            setEvidence(e.target.files?.[0] || null)
                        }
                        className="mt-2 block w-full rounded-lg border border-slate-300 p-3"
                    />
                </label>

                <p className="text-xs text-slate-500">
                    PDF, JPEG or PNG. Maximum 4 MB.
                    Upload only relevant evidence and avoid
                    unnecessary personal information.
                </p>

                <label className="flex items-start gap-3 text-sm">
                    <input
                        required
                        type="checkbox"
                        className="mt-1"
                    />

                    <span>
                        I confirm that this report is submitted
                        in good faith and authorize administrators
                        to review the attached evidence.
                    </span>
                </label>

                <button
                    type="submit"
                    disabled={busy}
                    className="rounded-lg bg-[#B3262E] px-5 py-3 font-medium text-white disabled:opacity-50"
                >
                    {busy ? "Submitting..." : "Submit Fraud Report"}
                </button>
            </form>

            <section className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-[#1B2B4A]">
                        Report History
                    </h2>

                    <button
                        onClick={loadReports}
                        disabled={loading || busy}
                        className="rounded-lg border px-4 py-2 text-sm"
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <p>Loading reports...</p>
                ) : reports.length === 0 ? (
                    <p className="text-sm text-slate-500">
                        No fraud reports submitted.
                    </p>
                ) : (
                    <div className="space-y-4">
                        {reports.map((report) => (
                            <div
                                key={report.id}
                                className="rounded-lg border border-slate-200 p-4"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h3 className="break-words font-semibold text-[#1B2B4A]">
                                        {report.subject}
                                    </h3>

                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${statusStyle(report.status)}`}
                                    >
                                        {report.status}
                                    </span>
                                </div>

                                <p className="mt-3 whitespace-pre-wrap break-words text-sm">
                                    {report.description}
                                </p>

                                <p className="mt-3 text-xs text-slate-500">
                                    Submitted:{" "}
                                    {new Date(
                                        report.created_at
                                    ).toLocaleString()}
                                </p>

                                {report.evidence_verified && (
                                    <p className="mt-3 text-sm font-semibold text-green-700">
                                        Evidence verified by administrator
                                    </p>
                                )}

                                {report.review_remarks && (
                                    <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
                                        <strong>Investigation remarks:</strong>

                                        <p className="mt-1 break-words">
                                            {report.review_remarks}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}