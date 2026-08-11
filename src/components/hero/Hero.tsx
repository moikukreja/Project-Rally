import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CourtScene from '../three/CourtScene';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/** Landing hero: WebGL padel court behind an animated headline, with GSAP
 *  intro + scroll choreography. */
export default function Hero() {
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      // Intro: headline elements rise and fade in.
      gsap.from('.hero-rise', {
        y: 34,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.12,
        delay: 0.15,
      });
      // Scroll: overlay drifts up and fades as the user leaves the hero.
      gsap.to(overlay.current, {
        yPercent: -24,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={root}
      style={{ position: 'relative', height: '94vh', minHeight: 560, overflow: 'hidden' }}
    >
      {/* WebGL layer (non-interactive so the page scrolls over it) */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <CourtScene reduced={reduced} />
      </div>

      {/* Legibility scrim */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, rgba(7,8,13,0.82) 0%, rgba(7,8,13,0.35) 34%, transparent 58%), radial-gradient(120% 80% at 50% 120%, rgba(7,8,13,0.85), transparent 55%), linear-gradient(180deg, rgba(7,8,13,0.5) 0%, transparent 30%, transparent 60%, rgba(7,8,13,0.85) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Overlay content */}
      <div
        ref={overlay}
        className="container"
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          paddingTop: '13vh',
          alignItems: 'flex-start',
          gap: 18,
        }}
      >
        <span className="chip hero-rise">
          <span className="dot" style={{ background: 'var(--ball)' }} />
          Corporate Finance · Capital Budgeting
        </span>

        <h1
          className="hero-rise"
          style={{ fontSize: 'clamp(44px, 8vw, 96px)', lineHeight: 0.98, letterSpacing: '-0.03em', textShadow: '0 4px 40px rgba(0,0,0,0.55)' }}
        >
          PROJECT <span className="grad-text">RALLY</span>
        </h1>

        <p
          className="hero-rise muted"
          style={{ fontSize: 'clamp(16px, 2.2vw, 22px)', fontStyle: 'italic', maxWidth: 620, margin: 0, color: '#c4cbdb', textShadow: '0 2px 18px rgba(7,8,13,0.9)' }}
        >
          Game, set, payback? Appraising an indoor padel-club investment in Dubai's year-round heat.
        </p>

        <div className="hero-rise row" style={{ gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
          <span className="chip">
            <span className="dot" style={{ background: 'var(--court)' }} />6-court indoor club · Dubai
          </span>
          <span className="chip">
            <span className="dot" style={{ background: 'var(--night)' }} />AI-augmented recommendation
          </span>
          <span className="chip">
            <span className="dot" style={{ background: 'var(--amber)' }} />13 capital-budgeting measures
          </span>
        </div>

        <a href="#control-room" className="hero-rise btn" style={{ marginTop: 14, textDecoration: 'none' }}>
          Model the investment ↓
        </a>
      </div>

      {/* scroll cue */}
      <div
        aria-hidden
        style={{ position: 'absolute', bottom: 22, left: '50%', transform: 'translateX(-50%)', zIndex: 2 }}
        className="faint"
      >
        <span style={{ fontSize: 12, letterSpacing: '0.2em' }}>SCROLL</span>
      </div>
    </section>
  );
}
