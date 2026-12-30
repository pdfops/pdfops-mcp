---
name: pdf-workflows
description: Use when the user wants to fill a PDF form, make a flat form fillable, merge, split, rotate or number pages, extract text or tables, read a scanned PDF, parse or create an invoice, or turn HTML, Markdown, CSV or images into a PDF with the PDFops tools.
---

# PDF workflows with PDFops

## Getting the file in

Each PDF source is an https:// link or a data:application/pdf;base64 URI. Local paths and attachment paths are not read. If the user attached a file and there is no link and no small data URI, ask for an https:// link before calling a tool.

## Fill a form

1. `pdf_inspect` lists the field names, types and a fill template.
2. `pdf_fill` with values keyed by those names. Set `flatten` only when the result should no longer be editable.

If `pdf_inspect` returns `count: 0`, the form is flat: run `pdf_detect_fields`, review the suggestions, pass the good ones to `pdf_add_fields`, then inspect and fill the new file.

## Read text and tables

- `pdf_extract_text` reads text and tables page by page. `tables_format` can be `csv` or `xlsx`.
- `pdf_find_text` returns the page and position of a phrase.
- Scanned pages have no text layer: pass `ocr: true` (English, needs sign-in) and continue from `next_page`.
- `pages` takes numbers and ranges such as `1-3`. Page numbers start at 1. Use `pdf_metadata` for the page count.

## Invoices

- `pdf_parse_invoice` turns an invoice with a text layer into JSON with checks (needs sign-in). Report any check that fails.
- `pdf_invoice` creates an invoice from data, with a Factur-X e-invoice option.

## Combine and edit

`pdf_merge`, `pdf_split`, `pdf_extract_pages`, `pdf_delete_pages`, `pdf_rotate`, `pdf_page_numbers`, `pdf_watermark`, `pdf_edit`, `pdf_protect`, `pdf_unlock`.

## Create

`pdf_html_to_pdf` (an HTML string, not a URL; JavaScript is off), `pdf_text_to_pdf` (Markdown, text or CSV), `pdf_image_to_pdf` (JPG and PNG).

## Allowance

The trial has a limit. `pdfops_usage` shows what is left once signed in. Check it before a large batch.
