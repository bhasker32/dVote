import { useState } from "react";
import { toast } from "sonner";
import { Vote, ArchiveX } from "lucide-react";
import { castVoteOnChain } from "../services/blockchain";
import { useAppContext } from "../context/AppContext";

export default function ElectionsPage() {
  const { elections, loadingElections, refreshElections } = useAppContext();
  const [votingState, setVotingState] = useState({});

  const vote = async (electionId, candidateId) => {
    const key = `${electionId}-${candidateId}`;
    setVotingState(prev => ({ ...prev, [key]: true }));
    try {
      const res = await castVoteOnChain(electionId, candidateId);
      toast.success(
        <div>
          <b>Vote submitted securely!</b>
          <p style={{ margin: "5px 0 0", fontSize: "0.8rem", opacity: 0.8 }}>Mode: {res.mode}</p>
        </div>
      );
      await refreshElections();
    } catch (err) {
      toast.error(err?.shortMessage || err?.reason || err?.message || "Voting failed");
    } finally {
      setVotingState(prev => ({ ...prev, [key]: false }));
    }
  };

  const activeElections = elections.filter((election) => election.active);

  if (loadingElections) {
    return (
      <div className="glass-panel loading-state">
        <div className="spinner"></div>
        <p>Synchronizing with blockchain...</p>
      </div>
    );
  }

  return (
    <div className="glass-panel">
      <h2 className="section-title"><Vote size={24} color="var(--accent-primary)" /> Active Elections</h2>
      <p className="subtle-text">
        Select a candidate and cast your vote using your connected MetaMask account. Gas fees are covered by testnet POL.
      </p>

      {activeElections.length === 0 ? (
        <div className="empty-state">
          <ArchiveX size={48} color="var(--text-muted)" style={{ opacity: 0.5, marginBottom: '1rem' }} />
          <h3>No Elections Open</h3>
          <p>There are no active elections available at the moment. Please check back later.</p>
        </div>
      ) : (
        <div className="grid-2">
          {activeElections.map((election) => (
            <div key={election.id} className="card">
              <div className="election-header">
                <h3 className="election-title">{election.title}</h3>
                <span className="status-badge active">Live</span>
              </div>

              <div className="candidate-list">
                {election.candidates.map((c) => (
                  <div key={c.id} className="candidate-item">
                    <div className="candidate-info">
                      <span className="candidate-name">{c.name}</span>
                      <span className="candidate-votes">{c.votes} votes</span>
                    </div>

                    <button
                      className="btn btn-secondary"
                      onClick={() => vote(election.id, c.id)}
                      disabled={votingState[`${election.id}-${c.id}`]}
                    >
                      {votingState[`${election.id}-${c.id}`] ? (
                        <span className="btn-content"><div className="spinner" style={{width: 16, height: 16, borderWidth: 2, marginBottom: 0}}></div> Voting</span>
                      ) : (
                        "Vote"
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
