import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useModel } from '../../state/store';
import { buildFacts } from '../../ai/buildFacts';
import { demoAnalysis } from '../../ai/demoAnalysis';
import { parseVerdict, verdictTone } from '../../ai/parseVerdict';
import Markdown from '../../ai/miniMarkdown';

const toneVar: Record<string, string> = { pos: 'var(--pos)', neg: 'var(--neg)', warn: 'var(--warn)' };

type Status = 'idle' | 'running' | 'done';
type Source = 'claude' | 'demo' | null;

export default function AIPanel() {
  const model = useModel();
  const [status, setStatus] = useState<Status>('idle');
  const [raw, setRaw] = useState('');
  const [source, setSource] = useState<Source>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const parsed = parseVerdict(raw);
  const tone = toneVar[verdictTone(parsed.verdict)];

  async function run() {
    if (timer.current) window.clearTimeout(timer.current);
    setStatus('running');
    setRaw('');
    setSource(null);
    const facts = buildFacts(model);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(facts),
      });
      const ct = res.headers.get('content-type') ?? '';
      // Only a real streamed text/plain response is the live path; anything else
      // (dev SPA fallback, 503 no-key JSON, network error) → bundled demo.
      if (!res.ok || !res.body || !ct.includes('text/plain')) throw new Error('fallback');

      setSource('claude');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setRaw(acc);
      }
      setStatus('done');
    } catch {
      // --- Demo fallback: reveal the deterministic analysis with a typewriter ---
      setSource('demo');
      const full = demoAnalysis(facts);
      let i = 0;
      const tick = () => {
        i = Math.min(full.length, i + 12);
        setRaw(full.slice(0, i));
        if (i < full.length) timer.current = window.setTimeout(tick, 12);
        else setStatus('done');
      };
      tick();
    }
  }

  return (
    <div className="grid" style={{ gap: 18 }}>
      {status === 'idle' && (
        <div className="glass glass-pad" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14 }}>
          <p className="muted" style={{ margin: 0, fontSize: 14.5, maxWidth: 620 }}>
            Hand the computed figures to Claude for a plain-English read: what the numbers mean, the key financial and
            non-financial risks, how the alternatives compare, and a clear verdict — <strong>Accept</strong>,{' '}
            <strong>Reject</strong>, <strong>Delay</strong>, or <strong>Review Further</strong>.
          </p>
          <button className="btn" onClick={run} style={{ background: 'linear-gradient(100deg, var(--night), var(--magenta))', borderColor: 'transparent', color: '#fff' }}>
            ✦ Get AI Analysis
          </button>
        </div>
      )}

      {status !== 'idle' && (
        <div className="glass glass-pad" style={{ borderColor: `color-mix(in srgb, ${tone} 28%, var(--border))` }}>
          {/* Verdict badge */}
          <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
              {parsed.verdict ? (
                <motion.div
                  key={parsed.verdict}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                  className="row"
                  style={{ gap: 10, padding: '9px 18px', borderRadius: 999, border: `1px solid color-mix(in srgb, ${tone} 45%, transparent)`, background: `color-mix(in srgb, ${tone} 14%, transparent)` }}
                >
                  <span className="dot" style={{ background: tone, boxShadow: `0 0 12px ${tone}` }} />
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: tone, fontSize: 16 }}>{parsed.verdict}</span>
                  {parsed.confidence && <span className="faint" style={{ fontSize: 12 }}>{parsed.confidence} confidence</span>}
                </motion.div>
              ) : (
                <span className="muted" style={{ fontSize: 14 }}>Analysing…</span>
              )}
            </div>
            <span className="chip">
              <span className="dot" style={{ background: source === 'claude' ? 'var(--court)' : 'var(--amber)' }} />
              {source === 'claude' ? 'Analysed by Claude (Anthropic)' : 'Sample analysis · offline demo'}
            </span>
          </div>

          {/* Streamed narrative */}
          <div className="ai-body">
            <Markdown text={parsed.body} />
            {status === 'running' && <span className="ai-cursor" />}
          </div>

          <hr className="divider" style={{ margin: '16px 0' }} />
          <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <span className="faint" style={{ fontSize: 12, maxWidth: 560 }}>
              AI output is advisory. The deterministic figures above are the source of truth; the final judgment is the analyst's.
            </span>
            <button className="btn btn-ghost" onClick={run} disabled={status === 'running'}>
              ↻ Re-run
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
