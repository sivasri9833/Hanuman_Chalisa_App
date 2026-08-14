import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Database, 
  Key, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle,
  Server
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';

export const Settings: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [dbStats, setDbStats] = useState<{ total_chunks: number; collection_name: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState(false);
  const [clearingDb, setClearingDb] = useState(false);
  const [isKeyConfigured, setIsKeyConfigured] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/api/health`);
      setDbStats(res.data.chromadb);
      setIsKeyConfigured(res.data.gemini_api_key_configured);
    } catch (err) {
      console.error('Failed to load settings health details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) return;
    
    try {
      setSavingKey(true);
      setSaveSuccess(false);
      // Call backend to update API Key
      await axios.post(`${API_BASE}/api/settings/apikey`, { api_key: apiKey });
      setIsKeyConfigured(true);
      setApiKey('');
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      fetchSettings();
    } catch (err) {
      console.error('Failed to save API Key:', err);
      alert('Failed to save API Key.');
    } finally {
      setSavingKey(false);
    }
  };

  const handleClearDb = async () => {
    if (!confirm('Are you sure you want to clear the entire database? This will delete all tender document embeddings and cannot be undone.')) return;
    
    try {
      setClearingDb(true);
      await axios.post(`${API_BASE}/api/settings/cleardb`);
      alert('Vector database cleared successfully.');
      fetchSettings();
    } catch (err) {
      console.error('Failed to clear database:', err);
      alert('Failed to clear database.');
    } finally {
      setClearingDb(false);
    }
  };

  return (
    <div style={{ padding: '40px', marginLeft: 'var(--sidebar-width)', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '6px' }}>Settings</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Configure Gemini AI API keys, check vector database sizes, and clear persistent collections.
          </p>
        </div>

        {loading ? (
          <div className="loading-shimmer" style={{ height: '200px', borderRadius: '16px' }}></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            
            {/* API Key Panel */}
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '24px'
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Key size={18} style={{ color: 'var(--primary)' }} />
                <span>Gemini API Key</span>
              </h3>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 16px',
                backgroundColor: isKeyConfigured ? 'var(--success-light)' : 'var(--error-light)',
                borderRadius: '8px',
                border: isKeyConfigured ? '1px solid var(--success)' : '1px solid var(--error)',
                fontSize: '0.85rem',
                color: isKeyConfigured ? 'var(--success)' : 'var(--error)',
                fontWeight: 600,
                marginBottom: '20px'
              }}>
                {isKeyConfigured ? (
                  <>
                    <CheckCircle2 size={16} />
                    <span>Gemini API Key is active & loaded from environment variables.</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={16} />
                    <span>No active Gemini API Key found. Tender analysis and chat features will fail.</span>
                  </>
                )}
              </div>

              <form onSubmit={handleSaveKey} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Update API Key
                </label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <input
                    type="password"
                    placeholder="Enter your Gemini API key (AIzaSy...)"
                    value={apiKey}
                    onChange={e => setApiKey(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                      outline: 'none',
                      fontSize: '0.9rem'
                    }}
                  />
                  <button
                    type="submit"
                    disabled={savingKey || !apiKey.trim()}
                    className="btn-primary"
                    style={{ opacity: !apiKey.trim() ? 0.6 : 1 }}
                  >
                    {savingKey ? 'Saving...' : 'Save Key'}
                  </button>
                </div>
                {saveSuccess && (
                  <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 500 }}>
                    API Key saved successfully!
                  </span>
                )}
              </form>
            </div>

            {/* ChromaDB Status Panel */}
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '24px'
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Database size={18} style={{ color: 'var(--accent)' }} />
                <span>Vector Database Status</span>
              </h3>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                marginBottom: '24px'
              }}>
                <div style={{ padding: '16px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '10px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>
                    Chroma Collection
                  </span>
                  <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                    {dbStats?.collection_name || 'N/A'}
                  </strong>
                </div>

                <div style={{ padding: '16px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '10px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>
                    Total Indexed Chunks
                  </span>
                  <strong style={{ fontSize: '1.3rem', color: 'var(--primary)', fontWeight: 800 }}>
                    {dbStats?.total_chunks ?? 0}
                  </strong>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px' }}>Clear Vector Store</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '500px' }}>
                    Deletes all documents, pages, and chunk embeddings from the Chroma DB. Use this to perform clean resets.
                  </p>
                </div>
                <button
                  onClick={handleClearDb}
                  disabled={clearingDb}
                  style={{
                    backgroundColor: 'var(--error-light)',
                    color: 'var(--error)',
                    border: '1px solid var(--error)',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Trash2 size={14} />
                  <span>{clearingDb ? 'Clearing...' : 'Clear All'}</span>
                </button>
              </div>
            </div>

            {/* Server Settings */}
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div style={{
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                padding: '12px',
                borderRadius: '10px'
              }}>
                <Server size={24} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '2px' }}>API Server URL</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Connected to: <strong style={{ color: 'var(--primary)' }}>{API_BASE}</strong>
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};
