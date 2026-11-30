"use client";

import { useEffect, useState } from "react";

type ConsentRequest = {
  id: string;
  offer_id: string;
  purpose: string;
  status: string;
  expires_at: string | null;
  created_at: string;
};

type Compensation = {
  companyName: string;
  jobTitle: string;
  annualSalary: number;
  currency: string;
  accessExpiresAt: string;
};

export default function CompensationRequestsPage() {
  const [requests, setRequests] = useState<ConsentRequest[]>([]);
  const [offerId, setOfferId] = useState("");
  const [purpose, setPurpose] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [compensation, setCompensation] =
    useState<Compensation | null>(null);

  async function loadRequests() {
    setLoading(true);
    setCompensation(null);

    try {
      const res = await fetch(
        "/api/compensation-requests",
        { cache: "no-store" }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error);
      }

      setRequests(data.requests || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load requests"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRequests();
  }, []);

  async function submitRequest(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setBusy(true);
    setError("");
    setMessage("");
    setCompensation(null);

    try {
      const res = await fetch(
        "/api/compensation-requests",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            offerId: offerId.trim(),
            purpose: purpose.trim(),
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error);
      }

      setMessage("Compensation request submitted successfully.");
      setOfferId("");
      setPurpose("");

      await loadRequests();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Request failed"
      );
    } finally {
      setBusy(false);
    }
  }

  async function viewCompensation(id: string) {
    setBusy(true);
    setError("");
    setMessage("");
    setCompensation(null);

    try {
      const res = await fetch(
        `/api/compensation-access?requestId=${encodeURIComponent(id)}`,
        { cache: "no-store" }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error);
      }

      setCompensation(data.compensation);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Access denied"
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
          Compensation Access
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Request verified compensation information with
          explicit candidate consent.
        </p>
      </div>

      <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
        Compensation details remain confidential until the
        candidate grants access. Approved access expires
        after seven days and may be revoked.
      </div>

      {message && (
        <div role="status" className="rounded-lg bg-green-50 p-4 text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["Total Requests", requests.length],
          [
            "Pending",
            requests.filter(
              (r) => r.status === "pending"
            ).length,
          ],
          [
            "Active Access",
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

      <form
        onSubmit={submitRequest}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
      >
        <h2 className="text-xl font-semibold text-[#1B2B4A]">
          Request Compensation Access
        </h2>

        <label className="block text-sm font-medium">
          Verified Offer ID

          <input
            required
            value={offerId}
            onChange={(e) => setOfferId(e.target.value)}
            placeholder="Enter candidate-provided offer ID"
            className="mt-2 w-full rounded-lg border border-slate-300 p-3"
          />
        </label>

        <label className="block text-sm font-medium">
          Purpose of Access

          <textarea
            required
            minLength={10}
            maxLength={500}
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Explain why compensation access is required"
            className="mt-2 w-full rounded-lg border border-slate-300 p-3"
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-[#358A2D] px-5 py-3 font-medium text-white disabled:opacity-50"
        >
          {busy ? "Processing..." : "Request Access"}
        </button>
      </form>

      {compensation && (
        <div className="rounded-xl border border-green-300 bg-green-50 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-green-800">
              Verified Compensation
            </h2>

            <button
              onClick={() => setCompensation(null)}
              className="text-sm font-medium text-slate-600"
            >
              Hide Details
            </button>
          </div>

          <p className="mt-4 font-semibold">
            {compensation.companyName}
          </p>

          <p>{compensation.jobTitle}</p>

          <p className="my-4 text-3xl font-bold text-[#358A2D]">
            {new Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: compensation.currency,
            }).format(compensation.annualSalary)}
          </p>

          <p className="text-sm text-slate-600">
            Annual compensation
          </p>

          <p className="mt-2 text-sm">
            Access expires:{" "}
            {new Date(
              compensation.accessExpiresAt
            ).toLocaleString()}
          </p>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#1B2B4A]">
            Request History
          </h2>

          <button
            onClick={loadRequests}
            disabled={loading || busy}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p>Loading requests...</p>
        ) : requests.length === 0 ? (
          <p className="text-slate-500">
            No compensation requests yet.
          </p>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                key={request.id}
                className="rounded-lg border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="break-all text-xs text-slate-500">
                    Offer: {request.offer_id}
                  </p>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase">
                    {request.status === "approved" &&
                      !isActive(request)
                      ? "Expired"
                      : request.status}
                  </span>
                </div>

                <p className="mt-3 text-sm">
                  {request.purpose}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Requested:{" "}
                  {new Date(
                    request.created_at
                  ).toLocaleString()}
                </p>

                {isActive(request) && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      viewCompensation(request.id)
                    }
                    className="mt-4 rounded-lg bg-[#358A2D] px-4 py-2 text-sm text-white disabled:opacity-50"
                  >
                    View Compensation
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}