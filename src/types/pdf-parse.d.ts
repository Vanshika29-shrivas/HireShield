declare module "pdf-parse/lib/pdf-parse.js" {
    interface PDFOptions {
        max?: number;
    }

    interface PDFResult {
        numpages: number;
        numrender: number;
        text: string;
        version: string;
    }

    export default function pdfParse(
        buffer: Buffer,
        options?: PDFOptions
    ): Promise<PDFResult>;
}