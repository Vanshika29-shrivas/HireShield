"use client";

import { useEffect, useState } from "react";

type Report = {
  id: string;
  subject: string;
  description: string;
  status: string;
  evidence_verified: boolean;
  review_remarks: string | null;
  created_at: string;
};

export default function FraudInvestigationsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selected, setSelected] = useState<Report | null>(null);
  const [remarks, setRemarks] = useState("");
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadReports() {
    setLoading(true);

    try {
      const res = await fetch("/api/admin/fraud-reports", {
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

  async function viewEvidence(reportId: string) {
    setError("");

    const tab = window.open("about:blank", "_blank");

    if (!tab) {
      setError("Please allow pop-ups to view evidence.");
      return;
    }

    tab.opener = null;

    try {
      const res = await fetch(
        `/api/admin/fraud-reports?evidence=${encodeURIComponent(reportId)}`,
        { cache: "no-store" }
      );

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      tab.location.replace(data.evidenceUrl);
    } catch (err) {
      tab.close();

      setError(
        err instanceof Error
          ? err.message
          : "Unable to access evidence"
      );
    }
  }

  async function processReport(
    decision: "investigating" | "confirmed" | "dismissed"
  ) {
    if (!selected) return;

    setError("");
    setMessage("");

    if (remarks.trim().length < 10) {
      setError("Provide detailed investigation remarks.");
      return;
    }

    if (decision === "confirmed" && !verified) {
      setError("Independent evidence verification is required.");
      return;
    }

    if (
      decision === "confirmed" &&
      !window.confirm(
        "Confirm this fraud case and create a blacklist record?"
      )
    ) {
      return;
    }

    setBusy(true);

    try {
      const res = await fetch("/api/admin/fraud-reports", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reportId: selected.id,
          decision,
          remarks: remarks.trim(),
          evidenceVerified: verified,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setMessage(
        decision === "confirmed"
          ? "Fraud confirmed and blacklist record created."
          : `Report successfully marked as ${decision}.`
      );

      setSelected(null);
      setRemarks("");
      setVerified(false);

      await loadReports();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Investigation update failed"
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1B2B4A]">
          Fraud Investigations
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Review evidence, investigate suspicious recruitment
          activity and resolve fraud reports.
        </p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Confirm fraud only after independent corroboration.
        Uploaded evidence and matching fingerprints alone
        do not establish authenticity.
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

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#1B2B4A]">
            Investigation Queue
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
          <p>Loading investigations...</p>
        ) : reports.length === 0 ? (
          <p className="text-sm text-slate-500">
            No fraud reports available.
          </p>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <div
                key={report.id}
                className="rounded-lg border border-slate-200 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="break-words font-semibold text-[#1B2B4A]">
                    {report.subject}
                  </h3>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">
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

                {report.review_remarks && (
                  <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
                    <strong>Investigation remarks:</strong>
                    <p className="break-words">
                      {report.review_remarks}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    onClick={() =>
                      viewEvidence(report.id)
                    }
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                  >
                    View Evidence
                  </button>

                  {["pending", "investigating"].includes(
                    report.status
                  ) && (
                      <button
                        disabled={busy}
                        onClick={() => {
                          setSelected(report);
                          setRemarks("");
                          setVerified(false);
                          setError("");
                        }}
                        className="rounded-lg bg-[#1B2B4A] px-4 py-2 text-sm text-white"
                      >
                        Review Case
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-[#1B2B4A]">
            Review Investigation
          </h2>

          <p className="break-words text-sm font-medium">
            {selected.subject}
          </p>

          <label className="block text-sm font-medium">
            Investigation Remarks

            <textarea
              rows={5}
              maxLength={2000}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Document findings, independent corroboration and reasons for your decision."
              className="mt-2 w-full rounded-lg border border-slate-300 p-3"
            />
          </label>

          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={verified}
              onChange={(e) =>
                setVerified(e.target.checked)
              }
              className="mt-1"
            />

            <span>
              I have independently corroborated the evidence
              and established that this case involves fraud.
            </span>
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              disabled={busy}
              onClick={() =>
                processReport("investigating")
              }
              className="rounded-lg bg-[#1B2B4A] px-4 py-3 text-sm text-white disabled:opacity-50"
            >
              Mark Investigating
            </button>

            <button
              disabled={busy || !verified}
              onClick={() =>
                processReport("confirmed")
              }
              className="rounded-lg bg-[#B3262E] px-4 py-3 text-sm text-white disabled:opacity-50"
            >
              Confirm & Blacklist
            </button>

            <button
              disabled={busy}
              onClick={() =>
                processReport("dismissed")
              }
              className="rounded-lg border px-4 py-3 text-sm disabled:opacity-50"
            >
              Dismiss Report
            </button>

            <button
              disabled={busy}
              onClick={() => {
                setSelected(null);
                setVerified(false);
                setRemarks("");
              }}
              className="rounded-lg border px-4 py-3 text-sm"
            >
              Cancel
            </button>
          </div>
        </section>
      )}
    </div>
  );
}