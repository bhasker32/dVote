import { useState } from "react";
import { toast } from "sonner";
import { PlusCircle, Users, Settings, Play, Square, ArchiveX } from "lucide-react";
import {
  createElection,
  addCandidates,
  startElection,
  endElection,
  deleteElection
} from "../services/blockchain";
import { useAppContext } from "../context/AppContext";
import { Navigate } from "react-router-dom";

export default function AdminPage() {
  const { isAdmin, elections, refreshElections } = useAppContext();
  const [newTitle, setNewTitle] = useState("");
  const [candidateNames, setCandidateNames] = useState("");
  const [selectedElection, setSelectedElection] = useState("");
  const [loading, setLoading] = useState({});

  if (elections.length > 0 && !selectedElection) {
    setSelectedElection(elections[0].id);
  }

  // Security check
  if (isAdmin === false) {
    return (
      <div className="glass-panel empty-state">
        <ShieldCheck size={48} color="var(--danger)" style={{ opacity: 0.8, marginBottom: '1rem' }} />
        <h3 style={{ color: "var(--danger)" }}>Admin Access Required</h3>
        <p>You must connect the MetaMask wallet that originally deployed the smart contract to view the Admin Control Center.</p>
      </div>
    );
  }

  const handleCreateElection = async () => {
    if (!newTitle) return toast.error("Enter a title");
    setLoading(prev => ({ ...prev, create: true }));
    try {
      await createElection(newTitle);
      setNewTitle("");
      await refreshElections();
      toast.success("Election created successfully!");
    } catch (e) {
      toast.error(e.message || "Failed to create election");
    } finally {
      setLoading(prev => ({ ...prev, create: false }));
    }
  };

  const handleAddCandidates = async () => {
    if (!selectedElection || !candidateNames) return toast.error("Select election and enter candidate names");
    setLoading(prev => ({ ...prev, add: true }));
    try {
      const namesArray = candidateNames.split(",").map(n => n.trim()).filter(n => n);
      if (namesArray.length === 0) return toast.error("Enter valid candidate names");
      
      await addCandidates(selectedElection, namesArray);
      setCandidateNames("");
      await refreshElections();
      toast.success(`Added ${namesArray.length} candidate(s) successfully!`);
    } catch (e) {
      toast.error(e.message || "Failed to add candidates");
    } finally {
      setLoading(prev => ({ ...prev, add: false }));
    }
  };

  const handleStart = async (id) => {
    setLoading(prev => ({ ...prev, [id + '-start']: true }));
    try {
      await startElection(id);
      await refreshElections();
      toast.success("Election started!");
    } catch (e) {
      toast.error(e.message || "Failed to start election");
    } finally {
      setLoading(prev => ({ ...prev, [id + '-start']: false }));
    }
  };

  const handleEnd = async (id) => {
    setLoading(prev => ({ ...prev, [id + '-end']: true }));
    try {
      await endElection(id);
      await refreshElections();
      toast.success("Election ended!");
    } catch (e) {
      toast.error(e.message || "Failed to end election");
    } finally {
      setLoading(prev => ({ ...prev, [id + '-end']: false }));
    }
  };

  return (
    <div className="glass-panel">
      <h2 className="section-title"><Settings size={26} color="var(--accent-primary)" /> Admin Control Center</h2>
      <p className="subtle-text">Manage elections, add candidates, and control voting phases.</p>
      
      <div className="grid-2">
        <div className="card">
          <h3 className="section-title" style={{fontSize: '1.2rem'}}><PlusCircle size={20} /> Create Election</h3>
          <div className="input-group vertical">
            <input 
              type="text" 
              className="input-field"
              value={newTitle} 
              onChange={(e) => setNewTitle(e.target.value)} 
              placeholder="E.g., Global Representative 2026" 
            />
            <button className="btn btn-primary" onClick={handleCreateElection} disabled={loading.create}>
              {loading.create ? <span className="btn-content"><div className="spinner-small"></div> Creating...</span> : "Deploy Election"}
            </button>
          </div>
        </div>

        {elections.length > 0 && (
          <div className="card">
            <h3 className="section-title" style={{fontSize: '1.2rem'}}><Users size={20} /> Register Candidates</h3>
            <div className="input-group vertical">
              <select 
                className="input-field"
                value={selectedElection} 
                onChange={(e) => setSelectedElection(e.target.value)}
              >
                {elections.map((el) => (
                  <option key={el.id} value={el.id}>{el.title}</option>
                ))}
              </select>
              <input 
                type="text" 
                className="input-field"
                value={candidateNames} 
                onChange={(e) => setCandidateNames(e.target.value)} 
                placeholder="Comma separated: Alice, Bob..." 
              />
              <button className="btn btn-secondary" onClick={handleAddCandidates} disabled={loading.add}>
                {loading.add ? <span className="btn-content"><div className="spinner-small"></div> Adding...</span> : "Add Candidates"}
              </button>
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: '3rem' }}>
        <h3 className="section-title" style={{fontSize: '1.4rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem'}}>
          Election Registry
        </h3>
        
        {elections.length === 0 ? (
          <div className="empty-state">
             <ArchiveX size={48} color="var(--text-muted)" style={{ opacity: 0.5, marginBottom: '1rem' }} />
             <p>No elections found in the registry.</p>
          </div>
        ) : (
          <div className="grid-2" style={{ marginTop: '1.5rem' }}>
            {elections.map((el) => (
              <div key={el.id} className="card" style={{ padding: '1.5rem' }}>
                <div className="election-header" style={{ marginBottom: '1rem', paddingBottom: '1rem' }}>
                  <h4 className="election-title">{el.title}</h4>
                  <span className={`status-badge ${el.active ? "active" : "inactive"}`}>
                    {el.active ? "Live" : "Ended/Draft"}
                  </span>
                </div>
                
                <div style={{ display: 'flex', gap: '0.8rem', marginBottom: '1.5rem' }}>
                  {!el.active ? (
                    <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => handleStart(el.id)} disabled={loading[el.id + '-start']}>
                      {loading[el.id + '-start'] ? <div className="spinner-small"></div> : <Play size={16} />} Start
                    </button>
                  ) : (
                    <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleEnd(el.id)} disabled={loading[el.id + '-end']}>
                      {loading[el.id + '-end'] ? <div className="spinner-small"></div> : <Square size={16} />} End
                    </button>
                  )}
                </div>
                
                <div className="candidate-list">
                  {el.candidates.map(c => (
                    <div key={c.id} className="candidate-item" style={{ padding: '0.6rem 1rem' }}>
                      <span className="candidate-name" style={{ fontSize: '0.9rem' }}>{c.name}</span>
                      <span className="candidate-votes" style={{ fontSize: '0.8rem' }}>{c.votes} votes</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
