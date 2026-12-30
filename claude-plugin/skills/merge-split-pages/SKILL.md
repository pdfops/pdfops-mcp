---
name: merge-split-pages
description: Merge, split and tidy up PDF pages. Use when the user asks to combine several PDFs into one, split a PDF, pull out, reorder or delete pages, rotate sideways pages, add page numbers or stamp a DRAFT or CONFIDENTIAL watermark.
---

# Merge, split and edit pages

## Getting the file in

Each file is a web link that starts with https, or a small file passed inline. Local paths and attachment paths are not read. If the user attached a file and there is no link, ask for a link before calling a tool. A PDF can be up to 4 MB.

## Tools

- pdf_merge (the files, in order). Takes two to 20 files; JPG and PNG images can be among them.
- pdf_split (the file, and either ranges or every). In ranges such as 1-2,3-5 each group becomes one part.
- pdf_extract_pages (the file, and pages) keeps only the listed pages, in the order listed, so it also reorders.
- pdf_delete_pages (the file, and pages) removes the listed pages.
- pdf_rotate (the file, degrees of 90, 180 or 270, and optionally pages) turns pages clockwise.
- pdf_page_numbers (the file, and optionally a format such as Page {n} of {total}).
- pdf_watermark (the file, and the text).
- pdf_metadata (the file) gives the page count.
- pdfops_usage shows how many calls are left. Check it before a large batch.

Pages start at 1. A page list can hold numbers, ranges, an open range such as 8- and the word last.

## When a call is refused

- A page or range past the end: call pdf_metadata, tell the user how many pages the file has, and ask which ones they meant.
- File or batch too large: each PDF can be up to 4 MB and one call about 4.5 MB in all. Merge in smaller groups only if the combined result stays within the limit; otherwise ask for smaller copies.
- Split output too large: a split returns at most 100 parts and about 4 MB in all. Extract one range at a time.
- Characters the font cannot draw, such as emoji or Chinese: watermarks and page numbers take Latin text only.
- A link that fails to download usually needs a sign-in or opens a preview page: ask for a link that downloads the file directly.
