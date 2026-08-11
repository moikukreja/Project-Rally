/** Top bar: wordmark, tagline and author attribution. */
export default function Header() {
  return (
    <header style={{ paddingTop: 28, paddingBottom: 10 }}>
      <div className="container row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
        <div className="row" style={{ gap: 13 }}>
          <div
            aria-hidden
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'linear-gradient(135deg, var(--court), var(--night))',
              boxShadow: '0 6px 22px -6px var(--court)',
              display: 'grid',
              placeItems: 'center',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              color: '#06070c',
              fontSize: 20,
            }}
          >
            R
          </div>
          <div className="stack">
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em' }}>
              PROJECT <span className="grad-text">RALLY</span>
            </div>
            <div className="faint" style={{ fontSize: 12 }}>
              AI-augmented capital budgeting engine
            </div>
          </div>
        </div>

        <div className="row" style={{ gap: 10 }}>
          <span className="chip">
            <span className="dot" style={{ background: 'var(--court)' }} />
            Corporate Finance · SP Jain Dubai
          </span>
          <span className="chip">
            <span className="dot" style={{ background: 'var(--ball)' }} />
            Prem Kukreja
          </span>
        </div>
      </div>
    </header>
  );
}
