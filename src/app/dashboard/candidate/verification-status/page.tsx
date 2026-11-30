"use client";

import { useEffect, useState } from "react";

type Offer = {
  id: string;
  company_id: string | null;
  company_name: string;
  job_title: string;
  status: string;
};

type Company = {
  id: string;
  name: string;
};

type VerificationRequest = {
  id: string;
  offer_id: string;
  company_id: string;
  status: string;
  remarks: string | null;
  created_at: string;
};

function normalizeCompanyName(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export default function CandidateVerificationStatusPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [offerId, setOfferId] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [optionsResponse, requestsResponse] =
        await Promise.all([
          fetch("/api/verification-options", {
            cache: "no-store",
          }),
          fetch("/api/verification-requests", {
            cache: "no-store",
          }),
        ]);

      const options = await optionsResponse.json();
      const verification = await requestsResponse.json();

      if (!optionsResponse.ok) {
        throw new Error(options.error || "Unable to load offers");
      }

      if (!requestsResponse.ok) {
        throw new Error(
          verification.error || "Unable to load requests"
        );
      }

      setOffers(options.offers ?? []);
      setCompanies(options.companies ?? []);
      setRequests(verification.verificationRequests ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const selectedOffer = offers.find(
    (offer) => offer.id === offerId
  );

  const availableCompanies = companies.filter((company) => {
    if (!selectedOffer) return false;

    if (selectedOffer.company_id) {
      return selectedOffer.company_id === company.id;
    }

    return (
      normalizeCompanyName(selectedOffer.company_name) ===
      normalizeCompanyName(company.name)
    );
  });

  const selectedCompany = availableCompanies.find(
    (company) => company.id === companyId
  );

  const duplicateRequest = requests.some(
    (request) =>
      request.offer_id === offerId &&
      request.company_id === companyId
  );

  async function submitRequest(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !selectedOffer ||
      !selectedCompany ||
      selectedOffer.status !== "pending" ||
      duplicateRequest
    ) {
      setError("Please select a valid offer and issuing company.");
      return;
    }

    if (!consent) {
      setError("Document-sharing consent is required.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        "/api/verification-requests",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            offerId,
            companyId,
            documentConsent: consent,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to submit request"
        );
      }

      setSuccess("Verification request submitted successfully.");
      setOfferId("");
      setCompanyId("");
      setConsent(false);

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Request failed"
      );
    } finally {
      setSubmitting(false);
    }
  }

  function statusStyle(status: string) {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "suspicious":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1B2B4A]">
          Verification Status
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Request issuer verification and track your offer letters.
        </p>
      </div>

      <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
        Verification decisions are recorded by authorized HR
        representatives of registered companies. An offer remains
        pending until its authenticity has been reviewed by the
        issuing company.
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
        <h2 className="mb-5 text-xl font-semibold text-[#1B2B4A]">
          Request Offer Verification
        </h2>

        <form onSubmit={submitRequest} className="space-y-4">
          <div>
            <label
              htmlFor="offer"
              className="mb-2 block text-sm font-medium"
            >
              Select uploaded offer
            </label>

            <select
              id="offer"
              value={offerId}
              required
              disabled={loading || submitting}
              onChange={(event) => {
                setOfferId(event.target.value);
                setCompanyId("");
                setConsent(false);
                setError("");
              }}
              className="w-full rounded-lg border p-3 text-slate-900"
            >
              <option value="">Choose an offer letter</option>

              {offers
                .filter((offer) => offer.status === "pending")
                .map((offer) => (
                  <option key={offer.id} value={offer.id}>
                    {offer.company_name} — {offer.job_title}
                  </option>
                ))}
            </select>
          </div>

          {selectedOffer && (
            <div className="rounded-lg border bg-slate-50 p-4">
              <h3 className="font-semibold text-[#1B2B4A]">
                Selected Offer
              </h3>

              <p className="mt-2 text-sm text-slate-700">
                Company: {selectedOffer.company_name}
              </p>

              <p className="mt-1 text-sm text-slate-700">
                Position: {selectedOffer.job_title}
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="company"
              className="mb-2 block text-sm font-medium"
            >
              Select issuing company
            </label>

            <select
              id="company"
              value={companyId}
              required
              disabled={
                !offerId ||
                loading ||
                submitting ||
                availableCompanies.length === 0
              }
              onChange={(event) => {
                setCompanyId(event.target.value);
                setConsent(false);
                setError("");
              }}
              className="w-full rounded-lg border p-3 text-slate-900"
            >
              <option value="">Choose a verified company</option>

              {availableCompanies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>

          {selectedOffer &&
            availableCompanies.length === 0 && (
              <div
                role="status"
                className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-900"
              >
                No matching verified company was found.
                Verification cannot be requested until the
                issuing company is registered and verified
                on HireShield with a matching name.
              </div>
            )}

          {duplicateRequest && (
            <p role="alert" className="text-sm text-red-700">
              A verification request already exists for this
              offer and company.
            </p>
          )}

          {selectedCompany && !duplicateRequest && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
              <h3 className="font-semibold text-[#1B2B4A]">
                Document Sharing Consent
              </h3>

              <p className="mt-2 text-sm text-slate-700">
                To verify your offer, authorized HR representatives
                of {selectedCompany.name} will receive temporary
                access to your uploaded offer letter.
              </p>

              <p className="mt-2 text-sm text-slate-700">
                Your document may contain personal information,
                salary details and other confidential information.
                Access is provided for offer verification purposes.
                Authorized recipients may retain a copy.
              </p>

              <p className="mt-2 text-sm text-slate-700">
                This consent does not authorize separate compensation
                data sharing with other companies.
              </p>

              <label
                htmlFor="document-consent"
                className="mt-4 flex cursor-pointer items-start gap-3"
              >
                <input
                  id="document-consent"
                  type="checkbox"
                  checked={consent}
                  required
                  disabled={submitting}
                  onChange={(event) =>
                    setConsent(event.target.checked)
                  }
                  className="mt-1 h-5 w-5 accent-[#358A2D]"
                />

                <span className="text-sm font-medium text-slate-800">
                  I explicitly consent to sharing my uploaded
                  offer letter with {selectedCompany.name}
                  for authenticity verification.
                </span>
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={
              !selectedOffer ||
              !selectedCompany ||
              !consent ||
              duplicateRequest ||
              submitting ||
              loading
            }
            className="rounded-lg bg-[#358A2D] px-6 py-3 font-medium text-white hover:bg-green-800 disabled:opacity-50"
          >
            {submitting
              ? "Submitting..."
              : "Request Verification"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#1B2B4A]">
            Verification History
          </h2>

          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading || submitting}
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p role="status">Loading verification requests...</p>
        ) : requests.length === 0 ? (
          <p className="py-6 text-center text-slate-500">
            No verification requests found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className="p-3">Offer</th>
                  <th scope="col" className="p-3">Company</th>
                  <th scope="col" className="p-3">Status</th>
                  <th scope="col" className="p-3">HR Remarks</th>
                  <th scope="col" className="p-3">Date</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => {
                  const offer = offers.find(
                    (item) => item.id === request.offer_id
                  );

                  const company = companies.find(
                    (item) => item.id === request.company_id
                  );

                  return (
                    <tr key={request.id} className="border-b">
                      <td className="p-3">
                        {offer?.job_title || "Offer letter"}
                      </td>

                      <td className="p-3">
                        {company?.name || "Company unavailable"}
                      </td>

                      <td className="p-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                            request.status
                          )}`}
                        >
                          {request.status}
                        </span>
                      </td>

                      <td className="p-3">
                        {request.remarks || "Awaiting review"}
                      </td>

                      <td className="p-3">
                        {new Date(
                          request.created_at
                        ).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}