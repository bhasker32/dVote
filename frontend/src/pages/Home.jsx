import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Activity, Globe } from "lucide-react";
import ConnectWallet from "../components/ConnectWallet";

export default function Home() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <section className="glass-panel hero">
        <p className="eyebrow">The Future of Civic Tech</p>
        <h1 className="hero-title">Decentralized Voting,<br/>Uncompromised Integrity.</h1>
        <p className="hero-subtitle">
          dVote leverages blockchain technology to ensure transparent, tamper-proof, and accessible elections for everyone. Cast your vote with absolute confidence.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem', flexWrap: 'wrap' }}>
          <Link to="/elections" className="btn btn-primary">
            View Elections <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="glass-panel">
        <ConnectWallet />
      </section>

      <section className="grid-2">
        <div className="card">
          <ShieldCheck size={36} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Cryptographically Secure</h3>
          <p className="subtle-text" style={{ marginBottom: 0 }}>Every vote is hashed and permanently recorded on the Polygon Amoy blockchain, making tampering mathematically impossible.</p>
        </div>
        <div className="card">
          <Activity size={36} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Real-time Transparency</h3>
          <p className="subtle-text" style={{ marginBottom: 0 }}>Monitor active elections and view live vote tallies instantly. The public ledger is open for anyone to audit.</p>
        </div>
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <Globe size={36} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Global Accessibility</h3>
          <p className="subtle-text" style={{ marginBottom: 0 }}>Vote securely from anywhere in the world using just your Web3 wallet. No centralized servers, no single point of failure.</p>
        </div>
      </section>
    </div>
  );
}
