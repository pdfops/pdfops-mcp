// The npm MCP server's copies of the API's invoice email check and warning cleaner, and its fixed set of
// warning messages, against the shared case list (the API side runs the same list in tests/invoice-mcp-copies.test.ts).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cleanWarning, describeInvoiceWarning, isEmail } from '../dist/invoice-helpers.js';

const cases = JSON.parse(readFileSync(new URL('./invoice-shared-cases.json', import.meta.url), 'utf8'));

test('isEmail copy: shared list, including lookalikes', () => {
  for (const [value, ok] of cases.emails) assert.equal(isEmail(value), ok, JSON.stringify(value));
  assert.equal(isEmail(`${'a'.repeat(64)}@${'b'.repeat(60)}.com`), true);
  assert.equal(isEmail(`${'a'.repeat(65)}@b.com`), false);
  for (const v of ['a@' + '.'.repeat(300000), '@'.repeat(300000), 'a'.repeat(300000) + '@b.co']) {
    const t = performance.now();
    assert.equal(isEmail(v), false);
    assert.ok(performance.now() - t < 50);
  }
});

test('cleanWarning copy: printable ASCII, collapsed, capped', () => {
  for (const [input, want] of cases.cleaning) assert.equal(cleanWarning(input), want, JSON.stringify(input));
  assert.equal(cleanWarning('x'.repeat(700)).length, 600);
});

test('describeInvoiceWarning: only the fixed messages come through, never the caller text', () => {
  for (const [input, want] of cases.descriptions) assert.equal(describeInvoiceWarning(input), want, input);
  assert.equal(describeInvoiceWarning(null), undefined);
  assert.equal(describeInvoiceWarning('  '), undefined);
  assert.doesNotMatch(describeInvoiceWarning('to: name was empty, so the email "evil@example.com" (to.lines[0]) is printed as the recipient'), /evil/);
});
