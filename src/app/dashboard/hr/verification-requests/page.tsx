"use client";

import { useEffect, useState } from "react";

type VerificationRequest = {
  id: string;
  offer_id: string;
  company_id: string;
  status: string;
  remarks: string | null;
  created_at: string;
};

export default function HrVerificationRequestsPage() {
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState("all");

  async function loadRequests() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/verification-requests",
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to load verification requests"
        );
      }

      setRequests(data.verificationRequests ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRequests();
  }, []);

  async function viewDocument(id: string) {
    setError("");

    const tab = window.open("about:blank", "_blank");

    if (!tab) {
      setError("Please allow pop-ups to view the offer letter.");
      return;
    }

    tab.opener = null;
    setViewing(id);

    try {
      const response = await fetch(
        `/api/verification-requests/${id}/document`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !data.documentUrl) {
        throw new Error(
          data.error || "Unable to open offer letter"
        );
      }

      tab.location.href = data.documentUrl;
    } catch (err) {
      tab.close();

      setError(
        err instanceof Error
          ? err.message
          : "Document access failed"
      );
    } finally {
      setViewing(null);
    }
  }

  async function processRequest(
    id: string,
    decision: "verified" | "rejected"
  ) {
    const reviewRemarks = remarks[id]?.trim();

    if (!reviewRemarks) {
      setError("Please enter verification remarks.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to mark this request as ${decision}?`
    );

    if (!confirmed) return;

    setProcessing(id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/verification-requests/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            decision,
            remarks: reviewRemarks,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to process verification"
        );
      }

      setSuccess(
        `Verification request successfully ${decision}.`
      );

      await loadRequests();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Verification failed"
      );
    } finally {
      setProcessing(null);
    }
  }

  const pending = requests.filter(
    (request) => request.status === "pending"
  ).length;

  const verified = requests.filter(
    (request) => request.status === "verified"
  ).length;

  const rejected = requests.filter(
    (request) => request.status === "rejected"
  ).length;

  const filteredRequests = requests.filter(
    (request) =>
      filter === "all" || request.status === filter
  );

  function statusStyle(status: string) {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1B2B4A]">
          Verification Requests
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Review and manage offer verification requests
          submitted to your company.
        </p>
      </div>

      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        Only verify offers after confirming their authenticity
        against official company recruitment records.
        Verification decisions and document access are recorded
        in the audit log.
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Requests",
            value: requests.length,
            color: "text-[#1B2B4A]",
          },
          {
            label: "Pending",
            value: pending,
            color: "text-yellow-700",
          },
          {
            label: "Verified",
            value: verified,
            color: "text-[#358A2D]",
          },
          {
            label: "Rejected",
            value: rejected,
            color: "text-[#B3262E]",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-slate-600">
              {item.label}
            </p>

            <p className={`mt-2 text-3xl font-bold ${item.color}`}>
              {loading ? "—" : item.value}
            </p>
          </div>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-red-800"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg bg-green-50 p-4 text-green-800"
        >
          {success}
        </div>
      )}

      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-[#1B2B4A]">
            Incoming Requests
          </h2>

          <div className="flex items-center gap-3">
            <select
              aria-label="Filter verification requests"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-lg border p-2 text-sm text-slate-900"
            >
              <option value="all">All Requests</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>

            <button
              type="button"
              onClick={() => void loadRequests()}
              disabled={
                loading ||
                processing !== null ||
                viewing !== null
              }
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
            >
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <p role="status">
            Loading verification requests...
          </p>
        ) : filteredRequests.length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            No verification requests found.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((request) => (
              <article
                key={request.id}
                className="rounded-xl border p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-[#1B2B4A]">
                      Verification Request
                    </h3>

                    <p className="mt-1 break-all text-xs text-slate-500">
                      Request ID: {request.id}
                    </p>

                    <p className="mt-1 break-all text-xs text-slate-500">
                      Offer ID: {request.offer_id}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                      request.status
                    )}`}
                  >
                    {request.status}
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-600">
                  Submitted:{" "}
                  {new Date(request.created_at).toLocaleString(
                    "en-IN"
                  )}
                </p>

                {request.status === "pending" ? (
                  <div className="mt-5 space-y-3">

                    {/* Secure Offer Document Access */}

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <h4 className="font-semibold text-[#1B2B4A]">
                        Offer Letter Document
                      </h4>

                      <p className="mt-1 text-xs text-slate-600">
                        Review the submitted offer letter using
                        secure, temporary document access.
                        The access link expires after 60 seconds.
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          void viewDocument(request.id)
                        }
                        disabled={
                          processing !== null ||
                          viewing !== null
                        }
                        className="mt-3 rounded-lg border border-[#1B2B4A] px-5 py-2 text-sm font-medium text-[#1B2B4A] hover:bg-slate-100 disabled:opacity-50"
                      >
                        {viewing === request.id
                          ? "Opening Document..."
                          : "View Offer Letter"}
                      </button>
                    </div>

                    {/* Verification Remarks */}

                    <label
                      htmlFor={`remarks-${request.id}`}
                      className="block text-sm font-medium"
                    >
                      Verification Remarks
                    </label>

                    <textarea
                      id={`remarks-${request.id}`}
                      value={remarks[request.id] ?? ""}
                      maxLength={1000}
                      disabled={
                        processing !== null ||
                        viewing !== null
                      }
                      onChange={(event) =>
                        setRemarks((previous) => ({
                          ...previous,
                          [request.id]: event.target.value,
                        }))
                      }
                      placeholder="Enter findings from official recruitment records..."
                      className="min-h-24 w-full rounded-lg border p-3 text-sm text-slate-900"
                    />

                    <p className="text-xs text-slate-500">
                      {(remarks[request.id] ?? "").length}/1000
                      characters
                    </p>

                    {/* Verification Actions */}

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={
                          processing !== null ||
                          viewing !== null ||
                          !remarks[request.id]?.trim()
                        }
                        onClick={() =>
                          void processRequest(request.id, "verified")
                        }
                        className="rounded-lg bg-[#358A2D] px-5 py-2 font-medium text-white disabled:opacity-50"
                      >
                        {processing === request.id
                          ? "Processing..."
                          : "Verify Offer"}
                      </button>

                      <button
                        type="button"
                        disabled={
                          processing !== null ||
                          viewing !== null ||
                          !remarks[request.id]?.trim()
                        }
                        onClick={() =>
                          void processRequest(request.id, "rejected")
                        }
                        className="rounded-lg bg-[#B3262E] px-5 py-2 font-medium text-white disabled:opacity-50"
                      >
                        Reject Offer
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 rounded-lg bg-slate-50 p-4">
                    <p className="text-sm font-semibold">
                      Verification Remarks
                    </p>

                    <p className="mt-2 text-sm text-slate-700">
                      {request.remarks || "No remarks available."}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}