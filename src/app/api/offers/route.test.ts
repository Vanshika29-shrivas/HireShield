
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { createHash } from "node:crypto";
import { POST } from "./route";

const mocks = vi.hoisted(() => ({
    getUser: vi.fn(),
    profile: vi.fn(),
    lookup: vi.fn(),
    upload: vi.fn(),
    insert: vi.fn(),
    remove: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
    createClient: async () => ({
        auth: {
            getUser: mocks.getUser,
        },
        from: () => ({
            select: () => ({
                eq: () => ({
                    single: mocks.profile,
                }),
            }),
        }),
    }),
}));

vi.mock("@supabase/supabase-js", () => ({
    createClient: () => ({
        from: () => ({
            select: () => ({
                eq: () => ({
                    eq: () => ({
                        limit: mocks.lookup,
                    }),
                }),
            }),
            insert: mocks.insert,
        }),
        storage: {
            from: () => ({
                upload: mocks.upload,
                remove: mocks.remove,
            }),
        },
    }),
}));

function request(
    overrides: Record<string, string | File | null> = {}
) {
    const fields = {
        companyName: "Example Harbor Labs",
        jobTitle: "Backend Developer",
        reference: "HS-TEST-001",
        salary: "720000",
        file: new File(
            ["%PDF-1.4 test document"],
            "offer.pdf",
            { type: "application/pdf" }
        ),
        ...overrides,
    };

    const form = new FormData();

    for (const [key, value] of Object.entries(fields)) {
        if (value !== null) {
            form.append(key, value);
        }
    }

    return new NextRequest(
        "http://localhost/api/offers",
        {
            method: "POST",
            body: form,
        }
    );
}

function mockInsertError(code: string) {
    mocks.insert.mockReturnValue({
        select: () => ({
            single: async () => ({
                data: null,
                error: { code },
            }),
        }),
    });
}

beforeEach(() => {
    vi.resetAllMocks();

    mocks.getUser.mockResolvedValue({
        data: { user: { id: "candidate-123" } },
        error: null,
    });

    mocks.profile.mockResolvedValue({
        data: {
            role: "candidate",
            approval_status: "approved",
        },
    });

    mocks.lookup.mockResolvedValue({
        data: [],
        error: null,
    });

    mocks.upload.mockResolvedValue({
        error: null,
    });

    mocks.remove.mockResolvedValue({
        error: null,
    });

    mocks.insert.mockImplementation((record) => ({
        select: () => ({
            single: async () => ({
                data: {
                    id: "offer-123",
                    status: record.status,
                    risk_score: record.risk_score,
                    risk_reasons: record.risk_reasons,
                },
                error: null,
            }),
        }),
    }));
});

describe("HireShield Offer Verification API", () => {

    it("rejects unauthenticated users", async () => {
        mocks.getUser.mockResolvedValue({
            data: { user: null },
            error: null,
        });

        const response = await POST(request());

        expect(response.status).toBe(401);
        expect(mocks.upload).not.toHaveBeenCalled();
    });

    it("rejects unauthorized roles", async () => {
        mocks.profile.mockResolvedValue({
            data: {
                role: "hr",
                approval_status: "approved",
            },
        });

        const response = await POST(request());

        expect(response.status).toBe(403);
    });

    it("rejects unapproved candidates", async () => {
        mocks.profile.mockResolvedValue({
            data: {
                role: "candidate",
                approval_status: "pending",
            },
        });

        expect((await POST(request())).status).toBe(403);
    });

    it("rejects missing offer documents", async () => {
        const response = await POST(
            request({ file: null })
        );

        expect(response.status).toBe(400);
    });

    it("rejects missing company names", async () => {
        const response = await POST(
            request({ companyName: "" })
        );

        expect(response.status).toBe(400);
    });

    it.each(["0", "-100", "invalid", "Infinity", ""])(
        "rejects invalid salary: %s",
        async (salary) => {
            const response = await POST(
                request({ salary })
            );

            expect(response.status).toBe(400);
        }
    );

    it("rejects empty PDF files", async () => {
        const file = new File([], "empty.pdf", {
            type: "application/pdf",
        });

        expect(
            (await POST(request({ file }))).status
        ).toBe(400);
    });

    it("rejects oversized PDF files", async () => {
        const file = new File(
            [new Uint8Array(5 * 1024 * 1024 + 1)],
            "large.pdf",
            { type: "application/pdf" }
        );

        expect(
            (await POST(request({ file }))).status
        ).toBe(400);
    });

    it("rejects unsupported file types", async () => {
        const file = new File(
            ["sample text"],
            "offer.txt",
            { type: "text/plain" }
        );

        expect(
            (await POST(request({ file }))).status
        ).toBe(400);
    });

    it("rejects fake PDFs with invalid signatures", async () => {
        const file = new File(
            ["Not a real PDF"],
            "fake.pdf",
            { type: "application/pdf" }
        );

        expect(
            (await POST(request({ file }))).status
        ).toBe(400);
    });

    it("detects duplicate documents", async () => {
        mocks.lookup.mockResolvedValue({
            data: [{ id: "existing-offer" }],
            error: null,
        });

        const response = await POST(request());

        expect(response.status).toBe(409);
        expect(mocks.upload).not.toHaveBeenCalled();
        expect(mocks.insert).not.toHaveBeenCalled();
    });

    it("accepts a new offer document", async () => {
        const response = await POST(request());
        const body = await response.json();

        expect(response.status).toBe(201);
        expect(body.success).toBe(true);
        expect(body.offer.status).toBe("pending");
        expect(mocks.upload).toHaveBeenCalledOnce();
    });

    it("generates the correct SHA-256 fingerprint", async () => {
        await POST(request());

        const expectedHash = createHash("sha256")
            .update("%PDF-1.4 test document")
            .digest("hex");

        expect(mocks.insert).toHaveBeenCalledWith(
            expect.objectContaining({
                document_hash: expectedHash,
                candidate_id: "candidate-123",
                uploaded_by: "candidate-123",
            })
        );
    });

    it("assigns risk score 20 when reference exists", async () => {
        const response = await POST(request());
        const body = await response.json();

        expect(body.offer.risk_score).toBe(20);
        expect(body.offer.risk_reasons).toContain(
            "Issuer authenticity has not yet been confirmed."
        );
    });

    it("assigns risk score 45 when reference is missing", async () => {
        const response = await POST(
            request({ reference: "" })
        );

        const body = await response.json();

        expect(body.offer.risk_score).toBe(45);
        expect(body.offer.risk_reasons).toContain(
            "Offer reference number missing."
        );
    });

    it("uses a candidate-specific storage path", async () => {
        await POST(request());

        expect(mocks.upload).toHaveBeenCalledWith(
            expect.stringMatching(/^candidate-123\/.+\.pdf$/),
            expect.any(Buffer),
            {
                contentType: "application/pdf",
                upsert: false,
            }
        );
    });

    it("handles concurrent duplicate insertion", async () => {
        mockInsertError("23505");

        const response = await POST(request());

        expect(response.status).toBe(409);
        expect(mocks.remove).toHaveBeenCalledOnce();
    });

    it("cleans up storage after database failure", async () => {
        mockInsertError("DATABASE_ERROR");

        const response = await POST(request());

        expect(response.status).toBe(500);
        expect(mocks.remove).toHaveBeenCalledWith([
            mocks.upload.mock.calls[0][0],
        ]);
    });

    it("handles storage failures safely", async () => {
        mocks.upload.mockResolvedValue({
            error: { message: "Storage unavailable" },
        });

        const response = await POST(request());

        expect(response.status).toBe(500);
        expect(mocks.insert).not.toHaveBeenCalled();
    });

    it("handles duplicate lookup failures safely", async () => {
        mocks.lookup.mockResolvedValue({
            data: null,
            error: { message: "Database unavailable" },
        });

        expect((await POST(request())).status).toBe(500);
        expect(mocks.upload).not.toHaveBeenCalled();
    });
});
