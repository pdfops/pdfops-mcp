---
name: parse-invoices
description: Turn an invoice PDF into structured data. Use when the user asks to read an invoice or bill into JSON, get the vendor, invoice number, dates, line items and totals, or check that the amounts add up. Needs sign-in.
---

# Parse invoices

## Getting the file in

Each file is a web link that starts with https, or a small file passed inline. Local paths and attachment paths are not read. If the user attached a file and there is no link, ask for a link before calling a tool. A PDF can be up to 4 MB.

## Tool

pdf_parse_invoice (the file, and optionally pages) returns vendor, customer, invoice number, dates, currency, line items and totals. A field the invoice does not state is empty.

The invoice needs a text layer. The text of the pages goes to Claude Haiku 5.5, run by Anthropic and reached through OpenRouter, which writes the fields. Tell the user this if they ask where the file goes.

## Read the checks

Each value says whether it appears in the document, and the reply says whether the amounts add up. Neither proves a value is right. Report every failed check. An invoice whose prices include tax reports that the subtotal does not match.

## Limits

Needs the free PDFops sign-in. It counts 2 calls per page, reads at most 10 pages a call, and allows 50 parse calls a day.

## When a call is refused

- Sign-in needed: ask the user to sign in, then run the same call again.
- No text layer (a scan): this tool does not read scans. Use pdf_extract_text with ocr set to "auto", then pick the fields from that text and say they came from OCR and were not checked.
- More than 10 pages: pass pages, such as 1-10, and then the rest.
- Daily limit reached: say it resets at midnight UTC.
- A link that fails to download usually needs a sign-in or opens a preview page: ask for a link that downloads the file directly.
