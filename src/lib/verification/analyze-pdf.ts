import pdfParse from "pdf-parse/lib/pdf-parse.js";

type OfferDetails = {
    companyName: string;
    jobTitle: string;
    reference: string;
};

type AnalysisResult = {
    riskScore: number;
    reasons: string[];
};

function normalize(value: string): string {
    return value
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}

export async function analyzePdf(
    buffer: Buffer,
    details: OfferDetails
): Promise<AnalysisResult> {

    let riskScore = 0;
    const reasons: string[] = [];

    try {
        const parsed = await pdfParse(buffer, {
            max: 10,
        });

        const text = parsed.text || "";
        const normalizedText = normalize(text);

        if (normalizedText.length < 40) {
            return {
                riskScore: 15,
                reasons: [
                    "Insufficient extractable PDF text. Manual review or OCR required.",
                ],
            };
        }

        // Company name consistency
        if (
            !normalizedText.includes(
                normalize(details.companyName)
            )
        ) {
            riskScore += 20;
            reasons.push(
                "Entered company name was not found in the extracted document text."
            );
        }

        // Job title consistency
        if (
            !normalizedText.includes(
                normalize(details.jobTitle)
            )
        ) {
            riskScore += 15;
            reasons.push(
                "Entered job title was not found in the extracted document text."
            );
        }

        // Offer reference consistency
        if (
            details.reference &&
            !normalizedText.includes(
                normalize(details.reference)
            )
        ) {
            riskScore += 15;
            reasons.push(
                "Entered offer reference was not found in the extracted document text."
            );
        }

        // Suspicious recruitment payment indicators
        const paymentPatterns = [
            /\bregistration\s+fee\b/i,
            /\bprocessing\s+fee\b/i,
            /\bsecurity\s+deposit\b/i,
            /\bpay\s+to\s+secure\b/i,
            /\bjoining\s+fee\b/i,
            /\brecruitment\s+fee\b/i,
            /\badvance\s+payment\b/i,
        ];

        if (paymentPatterns.some((pattern) => pattern.test(text))) {
            riskScore += 30;
            reasons.push(
                "Potential recruitment payment-related language detected. Manual investigation recommended."
            );
        }

        if (reasons.length === 0) {
            reasons.push(
                "No inconsistencies detected by basic PDF text checks. Issuer verification is still required."
            );
        }

        return {
            riskScore: Math.min(riskScore, 100),
            reasons,
        };

    } catch {
        return {
            riskScore: 15,
            reasons: [
                "Automatic PDF text analysis unavailable. Manual document review required.",
            ],
        };
    }
}