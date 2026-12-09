// TASK-785: the stdio server cleans PDFOPS_API_KEY and falls back to keyless on a docs placeholder,
// on both code paths (SDK-backed pdf_rotate, direct-REST pdf_text_to_pdf). Loopback stub API only.

import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const SERVER = join(import.meta.dirname, '..', 'dist', 'index.js');
const FAKE_PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
const PDF_URI = `data:application/pdf;base64,${FAKE_PDF.toString('base64')}`;
const REAL = 'pdfops_live_' + 'a'.repeat(40);

let stub;
let calls;
before(async () => {
  calls = [];
  stub = createServer((req, res) => {
    req.resume();
    req.on('end', () => {
      calls.push({ url: req.url, key: req.headers['x-api-key'] });
      res.writeHead(200, { 'content-type': 'application/pdf' });
      res.end(FAKE_PDF);
    });
  });
  await new Promise((r) => stub.listen(0, '127.0.0.1', r));
});
after(() => stub.close());

const env = (key) => ({ PATH: process.env.PATH ?? '', PDFOPS_BASE_URL: `http://127.0.0.1:${stub.address().port}`, PDFOPS_API_KEY: key });

// Runs both tools against a server started with this key; returns the key header each call carried and stderr.
const run = async (key) => {
  calls.length = 0;
  const transport = new StdioClientTransport({ command: process.execPath, args: [SERVER], env: env(key), stderr: 'pipe' });
  let stderr = '';
  transport.stderr?.on('data', (d) => (stderr += d));
  const c = new Client({ name: 'test', version: '0.0.0' });
  await c.connect(transport);
  try {
    const a = await c.callTool({ name: 'pdf_rotate', arguments: { pdf_path: PDF_URI, degrees: 90 } });
    const b = await c.callTool({ name: 'pdf_text_to_pdf', arguments: { content: 'hi' } });
    assert.ok(!a.isError && !b.isError, JSON.stringify([a, b]));
    await c.callTool({ name: 'pdf_rotate', arguments: { pdf_path: PDF_URI, degrees: 90 } });
  } finally {
    await c.close();
  }
  return { keys: calls.map((x) => x.key), urls: calls.map((x) => x.url), stderr };
};

test('a real key passes through unchanged on both paths, with no stderr note', async () => {
  const r = await run(REAL);
  assert.deepEqual(r.keys, [REAL, REAL, REAL]);
  assert.equal(r.stderr, '');
});

test('whitespace, wrapping quotes and Bearer are stripped on both paths', async () => {
  for (const given of [` ${REAL}\n`, `"${REAL}"`, `'${REAL}'`, `Bearer ${REAL}`, `<${REAL}>`]) {
    const r = await run(given);
    assert.deepEqual(r.keys, [REAL, REAL, REAL], given);
    assert.equal(r.stderr, '', given);
  }
});

test('a placeholder goes keyless on both paths, with one stderr note not one per call', async () => {
  for (const given of ['YOUR_API_KEY', 'pdfops_live_...', '<your key>', 'your-key']) {
    const r = await run(given);
    assert.equal(r.keys.length, 3, given);
    assert.ok(r.keys.every((k) => k === undefined), given);
    assert.equal(r.stderr.match(/docs placeholder/g)?.length, 1, given);
    assert.ok(!r.stderr.includes(given), given);
  }
});

test('stdout stays pure JSON-RPC when the placeholder note is written', async () => {
  const child = spawn(process.execPath, [SERVER], { env: env('YOUR_API_KEY'), stdio: ['pipe', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  child.stdout.on('data', (d) => (out += d));
  child.stderr.on('data', (d) => (err += d));
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 't', version: '0' } } }) + '\n');
  await new Promise((r) => setTimeout(r, 1500));
  child.kill();
  assert.match(err, /docs placeholder/);
  const lines = out.split('\n').filter(Boolean);
  assert.ok(lines.length >= 1);
  for (const l of lines) assert.equal(JSON.parse(l).jsonrpc, '2.0', l);
});

test('pdfops_usage with a placeholder key reports the placeholder, not the generic missing-key error', async () => {
  const transport = new StdioClientTransport({ command: process.execPath, args: [SERVER], env: env('YOUR_API_KEY'), stderr: 'pipe' });
  const c = new Client({ name: 'test', version: '0.0.0' });
  await c.connect(transport);
  try {
    calls.length = 0;
    const r = await c.callTool({ name: 'pdfops_usage', arguments: {} });
    assert.equal(r.isError, true);
    const text = r.content.map((x) => x.text ?? '').join(' ');
    assert.match(text, /docs placeholder/);
    assert.equal(calls.length, 0);
  } finally {
    await c.close();
  }
});

test('a key with an interior newline or space goes keyless and is never echoed (no header-error leak)', async () => {
  for (const given of [`${REAL.slice(0, 20)}\n${REAL.slice(20)}`, `${REAL.slice(0, 20)} ${REAL.slice(20)}`]) {
    const r = await run(given);
    assert.ok(r.keys.every((k) => k === undefined));
    assert.ok(!r.stderr.includes(REAL.slice(0, 20)));
  }
});
