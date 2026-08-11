// ---------------------------------------------------------------------------
// Project Rally — Claude AI proxy (Vercel Edge Function)
// The ANTHROPIC_API_KEY lives here, server-side; it never reaches the browser.
// Claude INTERPRETS the deterministically-computed figures it is given — it is
// explicitly told not to recompute or invent numbers.
// ---------------------------------------------------------------------------

import Anthropic from '@anthropic-ai/sdk';

export const config = { runtime: 'edge' };

const SYSTEM = `You are a corporate-finance analyst advising a non-finance client on a capital investment.

You are given deterministically-computed results (NPV, IRR, MIRR, payback, break-even, sensitivity, scenarios). DO NOT recompute or invent any numbers — interpret the figures you are given. Be precise, plain-spoken, and honest about uncertainty. Currency is AED.

Respond in this exact format:
- The FIRST line must be exactly: @@VERDICT: <one of: Accept | Reject | Delay | Review Further> @@CONFIDENCE: <Low | Medium | High>@@
- Then GitHub-flavoured markdown with these four sections, in order:
## In plain English
## Key risks
## Alternatives & scenarios
## Recommendation

In "Key risks", separate financial from non-financial risks. In "Alternatives & scenarios", compare the best/base/worst scenarios and the indoor-vs-outdoor alternative. End "Recommendation" by reminding the reader the analysis is advisory and the final decision rests with them. Keep the whole response under ~350 words. Use **bold** for the headline numbers and the verdict.`;

function buildUser(facts: unknown): string {
  return `Here are the computed results for the investment. Analyse them:\n\n${JSON.stringify(facts, null, 2)}\n\nWrite the analysis now, starting with the verdict token line.`;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    // Signals the client to fall back to its bundled demo analysis.
    return new Response(JSON.stringify({ error: 'no_api_key' }), {
      status: 503,
      headers: { 'content-type': 'application/json' },
    });
  }

  let facts: unknown;
  try {
    facts = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'bad_request' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  }

  const client = new Anthropic({ apiKey });
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const s = client.messages.stream({
          model: 'claude-sonnet-5',
          max_tokens: 1200,
          thinking: { type: 'disabled' }, // fast, direct output — no reasoning preamble
          system: SYSTEM,
          messages: [{ role: 'user', content: buildUser(facts) }],
        });
        for await (const event of s) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
      } catch {
        controller.enqueue(encoder.encode('\n\n[AI stream error]'));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  });
}
