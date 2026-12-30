---
name: create-pdfs
description: Make a new PDF. Use when the user asks to create an invoice from line items (with Factur-X e-invoice if wanted), convert HTML, Markdown, plain text or a CSV table to PDF, turn photos or JPG and PNG images into a PDF, or attach files to a PDF.
---

# Create PDFs

## Getting the file in

Each file is a web link that starts with https, or a small file passed inline. Local paths and attachment paths are not read. If the user attached a file and there is no link, ask for a link before calling a tool. A PDF can be up to 4 MB.

## Pick the tool

- pdf_invoice (the invoice data, meaning seller, buyer, line items and tax) builds an invoice. Set e_invoice to "factur-x" for an e-invoice; it requires extra fields, and a refusal names every missing one. This is not a statement of legal compliance.
- pdf_html_to_pdf (an HTML string, not a web address). JavaScript is off. Up to 1 MB of HTML and 50 pages. The result can be up to 4 MB. A render counts 5 calls, also when it fails after starting.
- pdf_text_to_pdf (the content as Markdown, text or CSV). Up to 512 KB and 200 pages.
- pdf_image_to_pdf (the images, in order). JPG and PNG only, up to 100.
- pdf_add_attachment (the PDF, and the files to embed). Up to 10 files and 3 MB in a call.

To add text, a logo, a QR code or a barcode to an existing PDF, use pdf_edit (the file, and the items with their positions).

Do not invent invoice details. Ask for any missing seller, buyer, item or tax value.

## When a call is refused

- Unsupported characters: pdf_text_to_pdf, pdf_invoice and pdf_edit cannot draw emoji or Chinese, Japanese or Korean characters. Ask the user to remove or replace them.
- Images too large: each can be up to 4 MB and 4.5 MB in all. HEIC, WebP, GIF and TIFF are not accepted; ask for JPG or PNG.
- Blank HTML result: the page builds itself with JavaScript. Ask for the finished HTML.
- A link that fails to download usually needs a sign-in or opens a preview page: ask for a link that downloads the file directly.
