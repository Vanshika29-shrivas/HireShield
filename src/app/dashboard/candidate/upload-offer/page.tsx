import { FileText } from "lucide-react";
import {
  EmptyTableScaffold,
  PageHeader,
  PolicyBanner,
} from "@/components/dashboard/DashboardPrimitives";
import { CANDIDATE_SUBPAGES } from "@/lib/dashboard-pages";

export default function CandidateUploadOfferPage() {
  const cfg = CANDIDATE_SUBPAGES["upload-offer"];
  return (
    <>
      <PageHeader
        eyebrow={cfg.eyebrow}
        title={cfg.title}
        description={cfg.description}
      />

      <PolicyBanner
        variant="info"
        title={cfg.policyBanner!.title}
        description={cfg.policyBanner!.description}
      />

      <div className="hs-drop">
        <FileText
          className="w-[30px] h-[30px] mx-auto mb-1.5 text-[#3E5F8A]"
          aria-hidden="true"
        />
        <p className="font-medium text-[#1B2B4A]">
          Upload an offer letter to verify it (PDF or image)
        </p>
        <p className="text-[13px] mt-1">
          SHA-256 hashing and private Supabase Storage upload will activate when
          the backend is connected.
        </p>
        <div className="mt-4 max-w-xs mx-auto">
          <input type="file" accept=".pdf,image/*" className="hs-input" />
        </div>
      </div>

      <EmptyTableScaffold
        columns={cfg.columns}
        emptyTitle={cfg.emptyTitle}
        emptyDescription={cfg.emptyDescription}
      />
    </>
  );
}
