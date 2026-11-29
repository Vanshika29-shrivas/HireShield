"use client";

import { FormEvent, useState } from "react";

export function FraudReportForm() {
  const [entityName, setEntityName] = useState("");
  const [category, setCategory] = useState("Fake offer letter");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!entityName.trim()) {
      setMessage({
        type: "error",
        text: "Add the company or person’s name first.",
      });
      return;
    }

    setMessage({
      type: "info",
      text: "Report form validated. Evidence uploads and Admin review submission will connect via Supabase in the database phase.",
    });
    setEntityName("");
    setDetails("");
  };

  return (
    <div className="hs-card hs-pad">
      <h3>File a report</h3>
      <p className="text-[13px] text-[#5C6A80] mt-1">
        Evidence is reviewed by Platform Admins before any blacklist action is
        taken.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        {message && (
          <div
            role="alert"
            className={`mt-4 p-3 rounded-[6px] border text-[15px] ${
              message.type === "error"
                ? "bg-[#FBEAEA] border-[#EFC0C3] text-[#B3262E]"
                : "bg-[#F4F7F5] border-[#3E5F8A] text-[#1B2B4A]"
            }`}
          >
            {message.text}
          </div>
        )}

        <label htmlFor="rf-name" className="hs-field-label">
          Company or person
        </label>
        <input
          id="rf-name"
          type="text"
          className="hs-input"
          placeholder="Name used on the offer"
          value={entityName}
          onChange={(e) => setEntityName(e.target.value)}
        />

        <label htmlFor="rf-type" className="hs-field-label">
          What happened
        </label>
        <select
          id="rf-type"
          className="hs-input"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Fake offer letter</option>
          <option>Asked for money to confirm a job</option>
          <option>Offer withdrawn after resignation</option>
          <option>Same letter sent to many people</option>
        </select>

        <label htmlFor="rf-evidence" className="hs-field-label">
          Evidence
        </label>
        <input id="rf-evidence" type="file" multiple className="hs-input" />

        <label htmlFor="rf-details" className="hs-field-label">
          Details
        </label>
        <textarea
          id="rf-details"
          rows={3}
          className="hs-input"
          placeholder="Dates, amounts, and who contacted you"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />

        <div className="mt-5">
          <button type="submit" className="hs-btn red">
            Send report
          </button>
        </div>
      </form>
    </div>
  );
}
