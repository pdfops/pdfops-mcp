# PDFops

Fill PDF forms, merge and split files, make and read invoices, and pull text and tables from PDFs and scans. Give Claude a link to a PDF and get the result back in the conversation. No account needed to start.

## What you can do

- Fill forms: list a form's fields, fill them by name or by the printed label, and flatten. Turn a flat form into a fillable one.
- Organize pages: merge PDFs and images, split, extract, delete or rotate pages, add page numbers.
- Edit and stamp: add text, a logo, a signature image, a QR code or barcode, a watermark or attachments.
- Create PDFs: an invoice from structured data (Factur-X e-invoice optional), or a PDF from Markdown, text, CSV, HTML, JPG or PNG.
- Read PDFs and scans: extract text and tables as JSON, CSV or Excel, find text with its page position, and read English scans with OCR.
- Parse invoices: turn an invoice PDF into JSON with a check on each value.

## Try asking

- "Fill this application with my details and flatten it: <link>"
- "This form has blank lines but no fields. Make it fillable: <link>"
- "Merge these two PDFs and add page numbers: <link>, <link>"
- "Pull this statement's tables into Excel: <link>"
- "Turn this invoice into JSON and check the totals: <link>"

## Good to know

Pass PDFs as an https link or attach a small file. Local file paths are not read. When the free allowance runs out, Claude offers a sign-in by email and a 6-digit code. OCR and invoice parsing need that sign-in.

Files are processed on PDFops servers, in memory, and are not stored. Invoice parsing is the one feature that sends text elsewhere: the invoice's text goes to Claude Haiku 5.5, run by Anthropic and reached through OpenRouter.

- Documentation: https://pdfops.dev/docs
- Support: hello@pdfops.dev
- Privacy: https://pdfops.dev/privacy
- Terms: https://pdfops.dev/terms
