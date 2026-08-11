import Background from './components/layout/Background';
import Header from './components/layout/Header';
import Hero from './components/hero/Hero';
import LiveResultsBar from './components/form/LiveResultsBar';
import ControlRoom from './components/form/ControlRoom';
import Dashboard from './components/dashboard/Dashboard';

/**
 * Part 2 composition: aurora background, header, sticky live-results bar and the
 * Control Room input form. The hero (Part 4) and full dashboard (Part 3) slot in
 * above and below the Control Room respectively.
 */
export default function App() {
  return (
    <>
      <Background />
      <Header />
      <Hero />
      <main style={{ paddingBottom: 120 }}>
        <div style={{ marginTop: 8 }}>
          <LiveResultsBar />
        </div>
        <ControlRoom />
        <Dashboard />
      </main>
      <footer className="container" style={{ paddingBottom: 40 }}>
        <hr className="divider" style={{ marginBottom: 16 }} />
        <div className="faint row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 12.5 }}>
          <span>Project Rally · Corporate Finance · Masters in AI with Business, SP Jain Dubai</span>
          <span>Author: Prem Kukreja</span>
        </div>
      </footer>
    </>
  );
}
