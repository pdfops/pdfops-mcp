// Shared by the hosted Node entry and the stdio client. TLS uses the original hostname.
import { lookup as dnsLookup } from 'node:dns/promises';
import { request as httpsRequest } from 'node:https';
import type { LookupFunction } from 'node:net';
import { Readable, Transform, pipeline } from 'node:stream';
import { createBrotliDecompress, createGunzip, createInflate, createInflateRaw } from 'node:zlib';

export const MAX_INPUT_BYTES = 4 * 1024 * 1024;

// What went wrong, typed, so a caller can tell a refusal that sent no request from a connection failure:
// blocked (local, private or internal host, by name or by DNS answer), unresolved (no DNS answer), invalid (not https, or
// credentials in the URL), encoding (a content-encoding this transport does not decode), wire_cap (a compressed body over
// the byte cap; `bytes` is the size when known).
export class PublicHttpsError extends Error {
  constructor(
    message: string,
    readonly failure: 'blocked' | 'unresolved' | 'invalid' | 'encoding' | 'wire_cap',
    readonly bytes?: number,
  ) {
    super(message);
  }
}

export const blockedHost = (hostname: string): boolean => {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) {
    return true;
  }
  const v4 = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(h);
  if (v4) {
    const a = Number(v4[1]);
    const b = Number(v4[2]);
    const c = Number(v4[3]);
    return (
      a === 0 ||
      a === 127 ||
      a === 10 ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0 && c === 0) || // 192.0.0.0/24 (Oracle Cloud metadata 192.0.0.192)
      (a === 169 && b === 254) ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 198 && (b === 18 || b === 19)) || // benchmarking 198.18/15
      a >= 224 // multicast and reserved 224/4, 240/4
    );
  }
  if (h.includes(':')) {
    return (
      h.startsWith('::') || // unspecified, loopback, IPv4-compatible and IPv4-mapped
      /^f[cd][0-9a-f]{0,2}:/.test(h) || // fc00::/7
      /^fe[89a-f][0-9a-f]?:/.test(h) || // fe80::/10 link-local, fec0::/10 site-local
      /^64:ff9b:/.test(h) || // NAT64
      /^2002:/.test(h) || // 6to4
      /^0{1,4}:0{1,4}:0{1,4}:0{1,4}:0{1,4}:/.test(h) // uncompressed ::x forms
    );
  }
  return false;
};

export type LookupFn = (host: string) => Promise<Array<{ address: string }>>;
export const defaultLookup: LookupFn = (host) => dnsLookup(host, { all: true });

/**
 * One GET to `url`, connecting only to `addrs` (already checked by the caller). Host header, SNI and
 * certificate verification still use the URL's hostname; the lookup hook just hands back the pinned
 * addresses, so the name is never resolved a second time. No accept-encoding is sent, but a gzip, deflate
 * or br body is still decoded here (any other encoding is refused), so the capped read counts decoded bytes.
 * Nothing inside the response callback may throw: that would be an uncaught exception in the process.
 */
export type Transport = (url: URL, addrs: string[], headers: Record<string, string>, signal: AbortSignal, maxWireBytes?: number) => Promise<Response>;

export const pinnedTransport: Transport = (url, addrs, headers, signal, maxWireBytes = MAX_INPUT_BYTES) =>
  new Promise((resolveRes, reject) => {
    const entries = addrs.map((address) => ({ address, family: address.includes(':') ? 6 : 4 }));
    const lookup = ((_host, opts, cb) => {
      if (opts.all) (cb as unknown as (e: null, a: typeof entries) => void)(null, entries);
      else cb(null, entries[0].address, entries[0].family);
    }) as LookupFunction;
    // agent: false = a fresh, unpooled socket, so no earlier connection can stand in for this pin.
    const req = httpsRequest(url, { method: 'GET', headers, lookup, signal, agent: false }, (res) => {
      const fail = (e: unknown): void => {
        res.destroy();
        reject(e instanceof RangeError || e instanceof TypeError ? new Error('the server sent an invalid HTTP response') : e);
      };
      try {
        const h = new Headers();
        for (let i = 0; i < res.rawHeaders.length; i += 2) h.append(res.rawHeaders[i], res.rawHeaders[i + 1]);
        const status = res.statusCode ?? 0;
        const noBody = status === 204 || status === 205 || status === 304;
        const send = (body: Readable | null): void => {
          try {
            resolveRes(new Response(body && (Readable.toWeb(body) as ReadableStream<Uint8Array>), { status, statusText: res.statusMessage, headers: h }));
          } catch (e) {
            fail(e);
          }
        };
        if (noBody) res.resume();
        // Only a 2xx body is decoded (anything else is discarded or reported by status); a blank value is identity.
        const enc = String(res.headers['content-encoding'] ?? '').trim().toLowerCase() || 'identity';
        if (noBody || status < 200 || status > 299 || enc === 'identity' || res.headers['content-length'] === '0') return send(noBody ? null : res);
        const kind = enc === 'gzip' || enc === 'x-gzip' ? 'gzip' : enc === 'deflate' ? 'deflate' : enc === 'br' ? 'br' : null;
        if (!kind) throw new PublicHttpsError(`the server sent an unsupported content-encoding (${enc.slice(0, 30)})`, 'encoding');
        // the declared length is the compressed size and means nothing for the decoded stream; wire bytes are bounded here
        const declared = Number(res.headers['content-length'] ?? 0);
        if (declared > maxWireBytes) throw new PublicHttpsError(`The compressed body is ${declared} bytes; limit is ${maxWireBytes}`, 'wire_cap', declared);
        h.delete('content-length');
        h.delete('content-encoding');
        let wire = 0;
        const counter = new Transform({
          transform(chunk, _e, cb) {
            wire += chunk.length;
            cb(wire > maxWireBytes ? new PublicHttpsError(`The compressed body is over ${maxWireBytes} bytes; limit is ${maxWireBytes}`, 'wire_cap', wire) : null, chunk);
          },
        });
        const start = (decoder: Transform): void => send(pipeline(res, counter, decoder, () => {}));
        if (kind === 'gzip') start(createGunzip());
        else if (kind === 'br') start(createBrotliDecompress());
        else {
          // 'deflate' is zlib-wrapped by spec but servers also send raw deflate: tell them apart by the first byte
          res.once('readable', () => {
            try {
              const first: Buffer | null = res.read();
              if (first) res.unshift(first);
              start(first && (first[0] & 0x0f) !== 8 ? createInflateRaw() : createInflate());
            } catch (e) {
              fail(e);
            }
          });
        }
      } catch (e) {
        fail(e);
      }
    });
    req.on('error', reject);
    req.end();
  });

export async function publicAddresses(url: URL, lookup: LookupFn, label: string): Promise<string[]> {
  if (url.protocol !== 'https:' || url.username || url.password) throw new PublicHttpsError('Expected an HTTPS URL without credentials', 'invalid');
  if (blockedHost(url.hostname)) throw new PublicHttpsError(`${label}: local, private and internal addresses are not fetched`, 'blocked');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const addresses = await lookup(host).catch(() => []);
  if (!addresses.length) throw new PublicHttpsError(`${label}: host does not resolve`, 'unresolved');
  if (addresses.some(entry => blockedHost(entry.address))) throw new PublicHttpsError(`${label}: resolves to a local, private or internal address; not fetched`, 'blocked');
  return addresses.map(entry => entry.address);
}
