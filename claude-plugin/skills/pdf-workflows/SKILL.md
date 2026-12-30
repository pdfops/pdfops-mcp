---
name: pdf-workflows
description: Use when the user wants to fill a PDF form, make a flat form fillable, merge, split, rotate or number pages, extract text or tables, read a scanned PDF, parse or create an invoice, or turn HTML, Markdown, CSV or images into a PDF with the PDFops tools.
---

# PDF workflows with PDFops

## Getting the file in

Each PDF source is a web link that starts with https, or a small file passed inline. Local paths and attachment paths are not read. If the user attached a file and there is no link, ask for a link to the file before calling a tool.

## Fill a form

1. pdf_inspect lists the field names, types and a fill template.
2. pdf_fill with values keyed by those names. Set flatten only when the result should no longer be editable.

If pdf_inspect reports no fields, the form is flat: call pdf_detect_fields, review the suggestions, pass the good ones to pdf_add_fields, then inspect and fill the new file.

## Read text and tables

- pdf_extract_text reads text and tables page by page. Tables can come back as CSV or Excel.
- pdf_find_text returns the page and position of a phrase.
- Scanned pages have no text layer: turn on the ocr option (English, needs sign-in) and continue from the next_page value in the reply.
- The pages option takes numbers and ranges such as 1-3. Page numbers start at 1. Use pdf_metadata for the page count.

## Invoices

- pdf_parse_invoice turns an invoice with a text layer into JSON with checks (needs sign-in). Report any check that fails.
- pdf_invoice creates an invoice from data, with a Factur-X e-invoice option.

## Combine and edit

pdf_merge, pdf_split, pdf_extract_pages, pdf_delete_pages, pdf_rotate, pdf_page_numbers, pdf_watermark, pdf_edit, pdf_protect, pdf_unlock.

## Create

pdf_html_to_pdf (an HTML string, not a web address; the HTML is rendered as static markup), pdf_text_to_pdf (Markdown, text or CSV), pdf_image_to_pdf (JPG and PNG).

## Allowance

The trial has a limit. pdfops_usage shows what is left once signed in. Check it before a large batch.
