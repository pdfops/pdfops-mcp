---
name: protect-and-metadata
description: Password protect or unlock a PDF and edit its details. Use when the user asks to add or remove a password, restrict printing or copying, or read or change the title, author, keywords or page count of a PDF.
---

# Protect, unlock and metadata

## Getting the file in

Each file is a web link that starts with https, or a small file passed inline. Local paths and attachment paths are not read. If the user attached a file and there is no link, ask for a link before calling a tool. A PDF can be up to 4 MB.

## Tools

- pdf_protect (the file, and a user password to open it or an owner password for restrictions, each 1 to 32 characters). permissions lists what stays allowed: print, copy, modify, annotate, fill-forms.
- pdf_unlock (the file, and the password if it needs one to open). Use it only on a PDF the user owns or may unlock. It does not guess or break passwords.
- pdf_metadata (the file) reads page count, page sizes, title, author, dates and whether it was encrypted.
- pdf_set_metadata (the file, and at least one of title, author, subject, creator, keywords). The result is saved without encryption, so protect it again afterwards if needed.

Restrictions only apply in PDF viewers when an owner password is set; say so if the user relies on them.

## When a call is refused

- Wrong or missing password: ask the user for it. There is no way around an unknown password.
- Password too long or with unusual characters: ask for one of up to 32 Latin characters.
- File too large: the limit is 4 MB per PDF.
- A link that fails to download usually needs a sign-in or opens a preview page: ask for a link that downloads the file directly.
