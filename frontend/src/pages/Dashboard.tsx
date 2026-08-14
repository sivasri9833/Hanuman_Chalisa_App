import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FileText, 
  Trash2, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  Search, 
  Plus, 
  AlertCircle
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';

interface TenderItem {
  tender_id: string;
  filename: string;
  size_bytes: number;
  upload_time: string;
  status: 'pending' | 'processed';
  details?: {
    tender_name: string;
    organization: string;
    tender_id_code: string;
    estimated_cost: string;
    bid_end_date: string;
    location: string;
    total_pages: number;
  };
}

export const Dashboard: React.FC<{ setActiveTenderId: (id: string) => void }> = ({ setActiveTenderId }) => {
  const [tenders, setTenders] = useState<TenderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const fetchTenders = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/api/tender/list`);
      setTenders(res.data);
    } catch (err) {
      console.error('Failed to fetch tenders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenders();
  }, []);

  const handleDelete = async (tenderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this tender and all its data?')) return;
    
    try {
      await axios.delete(`${API_BASE}/api/tender/delete/${tenderId}`);
      setTenders(prev => prev.filter(t => t.tender_id !== tenderId));
    } catch (err) {
      console.error('Failed to delete tender:', err);
      alert('Error deleting tender.');
    }
  };

  const handleTenderClick = (tender: TenderItem) => {
    setActiveTenderId(tender.tender_id);
    if (tender.status === 'processed') {
      navigate(`/summary/${tender.tender_id}`);
    } else {
      alert('This tender is not processed yet. You will be redirected to process it.');
      navigate('/upload');
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Stats calculation
  const totalTenders = tenders.length;
  const processedTenders = tenders.filter(t => t.status === 'processed').length;
  const pendingTenders = tenders.filter(t => t.status === 'pending').length;

  const filteredTenders = tenders.filter(t => {
    const filenameMatch = t.filename.toLowerCase().includes(searchTerm.toLowerCase());
    const nameMatch = t.details?.tender_name.toLowerCase().includes(searchTerm.toLowerCase());
    const orgMatch = t.details?.organization.toLowerCase().includes(searchTerm.toLowerCase());
    const locationMatch = t.details?.location.toLowerCase().includes(searchTerm.toLowerCase());
    return filenameMatch || nameMatch || orgMatch || locationMatch;
  });

  return (
    <div style={{ padding: '40px', marginLeft: 'var(--sidebar-width)', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '6px' }}>Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Track, analyze, and query your tender portfolio.</p>
        </div>
        <button 
          onClick={() => navigate('/upload')}
          className="btn-primary"
        >
          <Plus size={18} />
          <span>Upload Tender</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px',
        marginBottom: '36px'
      }}>
        <div className="card-hover" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '12px', borderRadius: '10px' }}>
            <FileText size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Tenders</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 700 }}>{totalTenders}</h3>
          </div>
        </div>

        <div className="card-hover" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)', padding: '12px', borderRadius: '10px' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Processed</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 700 }}>{processedTenders}</h3>
          </div>
        </div>

        <div className="card-hover" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)', padding: '12px', borderRadius: '10px' }}>
            <Clock size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Pending</span>
            <h3 style={{ fontSize: '1.8rem', fontWeight: 700 }}>{pendingTenders}</h3>
          </div>
        </div>
      </div>

      {/* Main Panel */}
      <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
        
        {/* Search Bar */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search by tender name, organization, ID or file name..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px 12px 48px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
          </div>
        </div>

        {/* Tenders Table */}
        {loading ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <div className="loading-shimmer" style={{ height: '40px', width: '100%', borderRadius: '8px', marginBottom: '12px' }}></div>
            <div className="loading-shimmer" style={{ height: '40px', width: '100%', borderRadius: '8px', marginBottom: '12px' }}></div>
            <div className="loading-shimmer" style={{ height: '40px', width: '100%', borderRadius: '8px' }}></div>
          </div>
        ) : filteredTenders.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <AlertCircle size={40} style={{ color: 'var(--text-muted)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>No tenders found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '320px', marginBottom: '12px' }}>
              {searchTerm ? 'Try adjusting your search filters.' : 'Get started by uploading your first tender PDF documents.'}
            </p>
            {!searchTerm && (
              <button onClick={() => navigate('/upload')} className="btn-primary">
                <Plus size={16} /> Upload Now
              </button>
            )}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border)', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
                  <th style={{ padding: '12px 16px' }}>Document / Tender</th>
                  <th style={{ padding: '12px 16px' }}>Organization</th>
                  <th style={{ padding: '12px 16px' }}>Cost</th>
                  <th style={{ padding: '12px 16px' }}>Deadline</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTenders.map(t => (
                  <tr 
                    key={t.tender_id}
                    onClick={() => handleTenderClick(t)}
                    style={{ 
                      borderBottom: '1px solid var(--border)', 
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-primary)'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          backgroundColor: 'var(--primary-light)',
                          color: 'var(--primary)',
                          padding: '8px',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          <FileText size={18} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '280px' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                            {t.details?.tender_name !== 'Unknown' && t.details?.tender_name ? t.details.tender_name : t.filename}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            ID: {t.details?.tender_id_code !== 'Unknown' && t.details?.tender_id_code ? t.details.tender_id_code : t.tender_id} • {formatSize(t.size_bytes)}
                          </span>
                        </div>
                      </div>
                    </td>
                    
                    <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>
                      {t.details?.organization !== 'Unknown' ? t.details?.organization : 'N/A'}
                    </td>
                    
                    <td style={{ padding: '16px', fontWeight: 500 }}>
                      {t.details?.estimated_cost !== 'Unknown' ? t.details?.estimated_cost : 'N/A'}
                    </td>
                    
                    <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>
                      {t.details?.bid_end_date !== 'Unknown' ? t.details?.bid_end_date : 'N/A'}
                    </td>
                    
                    <td style={{ padding: '16px' }}>
                      {t.status === 'processed' ? (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 8px',
                          borderRadius: '12px',
                          backgroundColor: 'var(--success-light)',
                          color: 'var(--success)',
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }}>
                          <CheckCircle2 size={12} /> Processed
                        </span>
                      ) : (
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 8px',
                          borderRadius: '12px',
                          backgroundColor: 'var(--warning-light)',
                          color: 'var(--warning)',
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }}>
                          <Clock size={12} /> Pending
                        </span>
                      )}
                    </td>
                    
                    <td style={{ padding: '16px', textAlign: 'right' }} onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        {t.status === 'processed' && (
                          <button
                            onClick={() => {
                              setActiveTenderId(t.tender_id);
                              navigate('/chat');
                            }}
                            style={{
                              border: 'none',
                              backgroundColor: 'transparent',
                              color: 'var(--primary)',
                              cursor: 'pointer',
                              padding: '6px',
                              borderRadius: '6px'
                            }}
                            title="Chat with Tender"
                          >
                            <MessageSquare size={16} />
                          </button>
                        )}
                        <button
                          onClick={(e) => handleDelete(t.tender_id, e)}
                          style={{
                            border: 'none',
                            backgroundColor: 'transparent',
                            color: 'var(--error)',
                            cursor: 'pointer',
                            padding: '6px',
                            borderRadius: '6px'
                          }}
                          title="Delete Tender"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
