// Invoice helpers for the npm MCP server. This package ships on its own, so these are COPIES of the API's
// (src/api/invoice-input.ts isEmail, src/api/invoice-warnings.ts cleanWarning); the test in mcp/test/ and
// tests/invoice-mcp-copies.test.ts feed the same case list (mcp/test/invoice-shared-cases.json) to both.

// Linear email shape check: length bound, exactly one @, ordinary local part without edge or doubled dots,
// letters/digits/hyphens in domain labels, a last label of two or more letters.
export const isEmail = (raw: string): boolean => {
  const t = raw.trim();
  if (t.length < 6 || t.length > 254) return false;
  const at = t.indexOf('@');
  if (at < 1 || at !== t.lastIndexOf('@')) return false;
  const local = t.slice(0, at);
  if (local.length > 64 || !/^[A-Za-z0-9._%+-]+$/.test(local)) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  const labels = t.slice(at + 1).split('.');
  if (labels.length < 2) return false;
  for (const l of labels) {
    if (l.length < 1 || l.length > 63 || !/^[A-Za-z0-9-]+$/.test(l) || l.startsWith('-') || l.endsWith('-')) return false;
  }
  return /^[A-Za-z]{2,}$/.test(labels[labels.length - 1]);
};

/** Printable ASCII only, whitespace collapsed, capped: the same cleaner as the API's cleanWarning. */
export const cleanWarning = (s: string, max = 600): string => s.replace(/[^\x20-\x7e]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

const UNKNOWN = 'The API sent a note this server does not recognise.';
const DATE = '\\d{4}-\\d{2}-\\d{2}';
// Each note the API can send (src/api/invoice-warnings.ts WARN), matched whole. What an agent sees is a FIXED
// sentence rebuilt from the captured parts (field, date, unit, order, line index): none of the caller's own
// text, which the API echoes inside quotes, is passed on.
const NOTES: [RegExp, (m: RegExpExecArray) => string][] = [
  [new RegExp(`^(date|due): .+ read as (${DATE}) \\(Unix (seconds|milliseconds), UTC\\)$`), (m) => `${m[1]}: the value was read as ${m[2]} (Unix ${m[3]}, UTC)`],
  [new RegExp(`^(date|due): .+ read as (${DATE}) \\((year([/.])month\\4day|day([/.])month\\5year, the day is above 12|month([/.])day\\6year, the day is above 12|day and month are equal \\(\\d{1,2}\\))\\)$`), (m) => `${m[1]}: the value was read as ${m[2]} (${m[3]})`],
  [/^to: name was empty, so the email .+ \(to\.lines\[(\d+)\]\) is printed as the recipient$/, (m) => `to: the name was empty, so the email address in to.lines[${m[1]}] is printed as the recipient`],
  [/^due: .+ is not a Unix timestamp this endpoint reads, so no due date is printed$/, () => 'due: the number is not a Unix timestamp this endpoint reads, so no due date is printed'],
];

/** The API's x-pdfops-warning header as the fixed set of messages, or undefined when there is none. */
export const describeInvoiceWarning = (header: string | null): string | undefined => {
  if (header === null) return undefined;
  const clean = cleanWarning(header, 1000);
  if (!clean) return undefined;
  const out = clean.split('; ').map((note) => {
    for (const [re, build] of NOTES) {
      const m = re.exec(note);
      if (m) return build(m);
    }
    return UNKNOWN;
  });
  return [...new Set(out)].join('; ');
};
