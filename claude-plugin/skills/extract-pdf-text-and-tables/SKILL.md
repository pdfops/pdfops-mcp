---
name: extract-pdf-text-and-tables
description: Get text and tables out of a PDF. Use when the user asks to read a PDF, convert PDF to text, pull a statement or report table into CSV or Excel, find where a word or clause appears, or read a scanned PDF with OCR.
---

# Extract text and tables

## Getting the file in

Each file is a web link that starts with https, or a small file passed inline. Local paths and attachment paths are not read. If the user attached a file and there is no link, ask for a link before calling a tool. A PDF can be up to 4 MB.

## Tools

- pdf_extract_text (the file, and optionally pages) returns text page by page, with tables as rows. Set tables_format to csv, or to xlsx for one Excel workbook (not for scans). Turn on include_lines only when positions are needed.
- pdf_find_text (the file, and the query) returns each hit with its page and position. It can also take a regular expression.

pdfops_usage shows how many calls are left; check it before reading a long scan.

Pages start at 1, written like 1-3,5,8-. One call reads up to 200 pages.

## Scanned PDFs

A scan is a picture of text, so without OCR it comes back with no text and a list of the pages without text. Call again with ocr set to true and pages set to those pages (this also works with pdf_find_text), and follow the hint in the reply. Set it to true, not "auto", because only true opens sign-in for a user who is not signed in. OCR reads English only, needs a free sign-in, counts as 5 calls and covers about 12 pages a call. Continue from the next page value in the reply until none is left. A scan returns text or CSV tables, not an Excel workbook.

## When a call is refused or comes back empty

- Empty text: say the pages are scans and offer OCR. Never fill the gap from guesswork.
- OCR asks for sign-in: tell the user that reading scans needs the free PDFops sign-in, then run the same call again.
- File too large: the limit is 4 MB per PDF. With sign-in, a link to a file of up to 25 MB works for reading, and it counts as more than one call.
- Reply cut off: it says where to continue. Read the rest in parts.
- A link that fails to download usually needs a sign-in or opens a preview page: ask for a link that downloads the file directly.
