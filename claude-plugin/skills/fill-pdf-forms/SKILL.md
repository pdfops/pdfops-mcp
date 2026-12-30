---
name: fill-pdf-forms
description: Fill out a PDF form. Use when the user asks to fill in an application, tax form, contract or other PDF, list its fields, flatten it, place a signature image on it, or turn a flat form with blank lines or boxes into a fillable PDF.
---

# Fill PDF forms

## Getting the file in

Each file is a web link that starts with https, or a small file passed inline. Local paths and attachment paths are not read. If the user attached a file and there is no link, ask for a link before calling a tool. A PDF can be up to 4 MB.

## Tools, in order

1. pdf_inspect (the file) lists field names, types, allowed options, length limits and a ready fill template.
2. pdf_fill (the file, and the values keyed by field name). Every value is text; a checkbox takes "true" or "false"; a dropdown or radio value must be one of the listed options. Turn on flatten only when the result should no longer be editable.

If pdf_inspect finds no fields, the form is flat:

1. pdf_detect_fields suggests fields from drawn lines, boxes and underscores. Review them; low-confidence ones can be wrong.
2. pdf_add_fields (the file, and the good suggestions) creates them. Then inspect and fill the new file.

To place a signature image, a date or other text at a position, use pdf_edit. It stamps the page; it is not an electronic signature.

## When a call is refused

- File too large: tell the user the limit is 4 MB per PDF and ask for a smaller copy. With sign-in, pdf_inspect and pdf_detect_fields also read a link to a file of up to 25 MB, but filling still needs 4 MB or less.
- Password needed: ask the user for the password and pass it.
- No fields found even by detection: the page is probably a picture of a form, or its blank areas have no line or box, which detection misses. Say so, and offer to stamp text with pdf_edit instead.
- Unknown field or value too long: read the names and limits from pdf_inspect again and tell the user which value has to change.
- A link that fails to download usually needs a sign-in or opens a preview page: ask for a link that downloads the file directly.
