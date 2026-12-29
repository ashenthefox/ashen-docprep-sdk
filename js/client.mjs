const ORIGIN = 'https://ashen-docprep-api.ashenthefox-work.workers.dev';
const X402 = 'https://ashen-docprep-x402.ashenthefox-work.workers.dev';
export class DocPrepError extends Error {
  constructor(status, code, message) {
    super(message); this.name = 'DocPrepError'; this.status = status; this.code = code;
  }
}
export function rapidClient({host, apiKey, timeoutMs = 15000, fetchImpl = globalThis.fetch} = {}) {
  if (typeof host !== 'string' || !/^[a-z0-9-]+\.p\.rapidapi\.com$/.test(host)) throw new TypeError('Use the exact RapidAPI host from the listing code sample.');
  if (typeof apiKey !== 'string' || !apiKey.trim() || /[\r\n]/.test(apiKey)) throw new TypeError('RapidAPI API key required.');
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60000) throw new TypeError('Invalid timeout.');
  return Object.freeze({
    async prepare(input) {
      if (!input || typeof input.html !== 'string' || !input.html.trim()) throw new TypeError('Nonempty HTML required.');
      if (new TextEncoder().encode(input.html).length > 24576) throw new RangeError('HTML exceeds 24576 UTF-8 bytes.');
      const body = JSON.stringify(input);
      if (new TextEncoder().encode(body).length > 65536) throw new RangeError('Request exceeds 65536 UTF-8 bytes.');
      const r = await fetchImpl('https://' + host + '/v1/prepare', {
        method:'POST', redirect:'error', signal:AbortSignal.timeout(timeoutMs),
        headers:{'Content-Type':'application/json','X-RapidAPI-Key':apiKey,'X-RapidAPI-Host':host}, body
      });
      let result;
      try { result = await r.json(); } catch { throw new DocPrepError(r.status,'invalid_response','API response was not JSON.'); }
      if (!r.ok) throw new DocPrepError(r.status,result?.error?.code || 'http_error','DocPrep request failed (HTTP '+r.status+').');
      if (typeof result?.markdown !== 'string' || !Array.isArray(result.chunks) || result.untrustedContent !== true) throw new DocPrepError(r.status,'invalid_response','Unexpected DocPrep output.');
      return result;
    }
  });
}
export async function demo({fetchImpl = globalThis.fetch} = {}) {
  const r = await fetchImpl(ORIGIN+'/demo',{redirect:'error',signal:AbortSignal.timeout(15000)});
  if (!r.ok) throw new DocPrepError(r.status,'http_error','Demo unavailable.');
  return r.json();
}
export async function quote({fetchImpl = globalThis.fetch} = {}) {
  const r = await fetchImpl(X402+'/payment-required',{redirect:'error',signal:AbortSignal.timeout(15000)});
  if (r.status !== 402 || !r.headers.get('payment-required')) throw new DocPrepError(r.status,'quote_unavailable','No payment quote returned.');
  return {status:r.status, paymentRequired:r.headers.get('payment-required')};
}
