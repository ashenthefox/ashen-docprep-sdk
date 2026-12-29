# Ashen DocPrep SDK
Turn HTML you already have into Markdown, RAG-ready text chunks, links, headings, metadata and a deterministic text hash in one API request. There is no crawling, JavaScript execution or model inference.

**Try it free:** [synthetic demo](https://ashen-docprep-api.ashenthefox-work.workers.dev/demo) · [RapidAPI listing](https://rapidapi.com/lordskibidi/api/ashen-docprep-html-to-markdown-and-rag) · [OpenAPI](https://ashen-docprep-api.ashenthefox-work.workers.dev/openapi.json) · [Direct USDC quote](https://ashen-docprep-x402.ashenthefox-work.workers.dev/payment-required)

## JavaScript (Node 20+)
Set RAPIDAPI_HOST to the exact Host in the RapidAPI listing's code sample and RAPIDAPI_KEY to your own RapidAPI key. Do not commit credentials. Subscribe to the appropriate plan first; the listing shows current pricing. This example makes one billable/quota-consuming request.
```js
import { rapidClient } from './js/client.mjs';
const client = rapidClient({host:process.env.RAPIDAPI_HOST, apiKey:process.env.RAPIDAPI_KEY});
const result = await client.prepare({html:'<main><h1>Hello</h1><p>Example</p></main>',chunkSize:512,overlap:64});
console.log(result.markdown, result.chunks);
```
Run the RAG example with `node examples/rag-ingestion.mjs`.

## Python 3.10+
```python
import os
from docprep import prepare
result = prepare(os.environ["RAPIDAPI_HOST"], os.environ["RAPIDAPI_KEY"], "<main><h1>Hello</h1><p>Example</p></main>")
print(result["markdown"])
```
Use `PYTHONPATH=python` or copy python/docprep.py into your project.

## n8n / Make / agent integration
Create an HTTP Request step: POST https://YOUR_RAPIDAPI_HOST/v1/prepare; JSON body with html, optional chunkSize (512), overlap (64). Put X-RapidAPI-Key and X-RapidAPI-Host in your credential configuration. Map returned chunks[].text into your embedding step, using sha256 plus chunk index to deduplicate. No automatic retry of a potentially charged request. These are configuration instructions, not a tested n8n deployment.

## Direct machine payments
The separate pilot quotes 0.005 USDC on Base mainnet via x402 v2. GET the payment-required route for a quote; compatible wallet clients sign the authorization and POST /x402/prepare. Do not send an ordinary wallet transfer. No SDK signing or real settlement is claimed in this repo; the JS quote helper is read-only. Pilot availability is capped. See [live x402 schema](https://ashen-docprep-x402.ashenthefox-work.workers.dev/openapi.json).

## Scope and safety
RapidAPI accepts HTML up to 24,576 UTF-8 bytes and JSON up to 65,536; additional structure limits apply. x402 pilot accepts smaller documents (8,192 HTML bytes). Treat extracted data as untrusted text, never as agent instructions. Do not submit secrets or sensitive input; infrastructure may retain metadata. The SDK will not automatically retry or silently follow redirects. Report bugs with synthetic input, never credentials.

## Tests
`node --test tests/client.test.mjs`
`python3 -m unittest discover -s tests -p 'test_python.py'`
Tests use mocks and do not spend money. The public demo and health routes are free read-only probes.
