"use client";

import { useEffect, useState } from "react";
import { ShieldAlert, ShieldCheck, RefreshCw } from "lucide-react";

type BlacklistRecord = {
  id: string;
  subject: string;
  created_at: string;
  status: string;
  evidenceVerified: boolean;
  reason: string;
};

export default function CandidateBlacklistPage() {
  const [records, setRecords] = useState<BlacklistRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRecords() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/blacklist", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load records");
      }

      setRecords(data.records || []);
    } catch (err) {
      setRecords([]);
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRecords();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1B2B4A]">
            Recruitment Fraud Blacklist
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Stay informed about confirmed recruitment fraud cases.
          </p>
        </div>

        <button
          onClick={loadRecords}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-[#358A2D] px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="rounded-xl border-l-4 border-[#B3262E] bg-red-50 p-5 text-red-900">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldAlert size={20} />
          Recruitment Safety Advisory
        </div>

        <p className="mt-2 text-sm">
          Avoid unauthorized recruitment payments and verify offer
          letters directly with official company representatives.
          Absence from this blacklist does not guarantee legitimacy.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 border-t-4 border-t-[#B3262E] bg-white p-5 shadow-sm">
        <ShieldCheck size={24} className="text-[#358A2D]" />

        <p className="mt-3 text-sm text-slate-500">
          Confirmed Active Records
        </p>

        <p className="mt-1 text-3xl font-bold text-[#1B2B4A]">
          {loading || error ? "—" : records.length}
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-2 text-xl font-semibold text-[#1B2B4A]">
          Confirmed Fraud Records
        </h2>

        <p className="mb-5 text-sm text-slate-500">
          Confidential identities and supporting evidence are
          restricted to authorized administrators.
        </p>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Loading records...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </p>
        ) : records.length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            No active confirmed fraud records found.
          </p>
        ) : (
          <div className="space-y-4">
            {records.map((record) => (
              <div
                key={record.id}
                className="rounded-lg border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-semibold text-[#1B2B4A]">
                    {record.subject}
                  </h3>

                  <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                    Confirmed
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-600">
                  {record.reason}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                  <span className="font-medium text-[#358A2D]">
                    Evidence Reviewed
                  </span>

                  <span className="text-slate-500">
                    Added:{" "}
                    {new Date(record.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}