import { useState } from 'react';
import { Fingerprint } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IsotopeForensicsPanel } from './components/IsotopeForensicsPanel';

export function App() {
  const [resetCounter, setResetCounter] = useState(0);

  return (
    <ErrorBoundary
      moduleName="E-Waste Isotope Forensics"
      onReset={() => setResetCounter((c) => c + 1)}
    >
      <div className="app-shell">
        <header className="app-header">
          <div className="header-inner">
            <div className="brand">
              <div className="brand-icon">
                <Fingerprint size={21} />
              </div>
              <div>
                <h1 className="brand-title">Isotopic Fingerprinting &amp; E-Waste Forensics Lab</h1>
                <p className="brand-subtitle">
                  Multi-isotope Pb/Sn/Cu/Li provenance matching, Bayesian unmixing &amp; illegal trafficking route reconstruction
                </p>
              </div>
            </div>
            <div className="status-pill" title="100% client-side offline-ready workbench">
              <span className="status-dot" />
              24/7 OFFLINE READY
            </div>
          </div>
        </header>

        <main className="main-content">
          <ErrorBoundary
            key={resetCounter}
            moduleName="E-Waste Isotope Forensics"
            onReset={() => setResetCounter((c) => c + 1)}
          >
            <IsotopeForensicsPanel />
          </ErrorBoundary>
        </main>

        <footer className="app-footer">
          Isotopic Fingerprinting &amp; E-Waste Forensics Lab · Deployed on GitHub Pages · 100% Client-Side Scientific Simulator
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default App;
