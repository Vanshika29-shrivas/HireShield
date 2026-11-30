"use client";

import { useEffect, useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Ban,
} from "lucide-react";

type BlacklistRecord = {
  id: string;
  subject: string;
  active: boolean;
  created_at: string;
  status: string;
  evidenceVerified: boolean;
  reason: string;
};

export default function AdminBlacklistPage() {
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
        throw new Error(data.error || "Unable to load blacklist");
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
            Blacklist Management
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor confirmed fraud cases backed by reviewed evidence.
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

      <div className="rounded-xl border-l-4 border-[#B3262E] bg-red-50 p-4 text-sm text-red-900">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldAlert size={20} />
          Evidence-Based Blacklisting
        </div>
        <p className="mt-2">
          Only active cases confirmed through administrative
          investigation appear here. Pending allegations are excluded.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            label: "Active Blacklist Records",
            value: records.length,
            icon: Ban,
          },
          {
            label: "Evidence Verified",
            value: records.filter((r) => r.evidenceVerified).length,
            icon: ShieldCheck,
          },
          {
            label: "Confirmed Cases",
            value: records.filter((r) => r.status === "confirmed").length,
            icon: ShieldAlert,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 border-t-4 border-t-[#B3262E] bg-white p-5 shadow-sm"
          >
            <item.icon size={22} className="text-[#B3262E]" />

            <p className="mt-3 text-sm text-slate-500">
              {item.label}
            </p>

            <p className="mt-1 text-3xl font-bold text-[#1B2B4A]">
              {loading || error ? "â€”" : item.value}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold">
          Confirmed Blacklist Records
        </h2>

        {loading ? (
          <p className="py-8 text-center text-slate-500">
            Loading blacklist records...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </p>
        ) : records.length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            No confirmed blacklist records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3">Subject</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Evidence</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3">Date Added</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="border-b border-slate-200"
                  >
                    <td className="p-3 font-medium">
                      {record.subject}
                    </td>

                    <td className="p-3">
                      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                        Blacklisted
                      </span>
                    </td>

                    <td className="p-3">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        Verified
                      </span>
                    </td>

                    <td className="p-3 text-slate-500">
                      {record.reason}
                    </td>

                    <td className="p-3">
                      {new Date(record.created_at).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
