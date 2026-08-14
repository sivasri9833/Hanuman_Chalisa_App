import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  ArrowLeftRight, 
  FileSpreadsheet, 
  Check, 
  AlertCircle,
  TrendingUp
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';

interface TenderItem {
  tender_id: string;
  filename: string;
  status: 'pending' | 'processed';
  details?: {
    tender_name: string;
    organization: string;
    estimated_cost: string;
    bid_end_date: string;
  };
}

interface ComparisonMatrixItem {
  tender_id: string;
  tender_name: string;
  organization: string;
  bid_end_date: string;
  emd_amount: string;
  estimated_cost: string;
  eligibility_criteria: string;
  location: string;
  tender_category: string;
  submission_mode: string;
}

export const TenderComparison: React.FC = () => {
  const [tenders, setTenders] = useState<TenderItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  
  const [comparing, setComparing] = useState(false);
  const [matrix, setMatrix] = useState<ComparisonMatrixItem[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchTendersList = async () => {
    try {
      setLoadingList(true);
      const res = await axios.get(`${API_BASE}/api/tender/list`);
      // Only display processed tenders for comparison
      const processed = res.data.filter((t: any) => t.status === 'processed');
      setTenders(processed);
    } catch (err) {
      console.error('Failed to load tenders:', err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchTendersList();
  }, []);

  const toggleSelectTender = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) 
        ? prev.filter(tid => tid !== id) 
        : [...prev, id]
    );
  };

  const handleCompare = async () => {
    if (selectedIds.length < 2) {
      alert('Please select at least 2 tenders to compare.');
      return;
    }

    try {
      setComparing(true);
      setErrorMsg(null);
      
      const res = await axios.post(`${API_BASE}/compare`, {
        tender_ids: selectedIds
      });
      
      setMatrix(res.data.comparison_matrix);
      setAiAnalysis(res.data.ai_analysis);
    } catch (err: any) {
      console.error('Comparison error:', err);
      setErrorMsg(err.response?.data?.detail || 'Failed to compare tenders.');
    } finally {
      setComparing(false);
    }
  };

  const handleExportExcel = () => {
    if (selectedIds.length < 2) return;
    const queryIds = selectedIds.join(',');
    window.open(`${API_BASE}/api/tender/compare/export-excel?tender_ids=${queryIds}`, '_blank');
  };

  return (
    <div style={{ padding: '40px', marginLeft: 'var(--sidebar-width)', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '6px' }}>Compare Tenders</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Select multiple processed tenders to compare key metrics side-by-side.
          </p>
        </div>

        {/* Selection Area */}
        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '32px'
        }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px' }}>
            Select Tenders to Compare ({selectedIds.length} selected)
          </h3>
          
          {errorMsg && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 16px',
              backgroundColor: 'var(--error-light)',
              color: 'var(--error)',
              border: '1px solid var(--error)',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginBottom: '16px'
            }}>
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}
          
          {loadingList ? (
            <div className="loading-shimmer" style={{ height: '60px', width: '100%', borderRadius: '8px' }}></div>
          ) : tenders.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '24px' }}>
              No processed tenders available. Please upload and process at least two tenders first.
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '16px',
              marginBottom: '20px'
            }}>
              {tenders.map(t => {
                const isSelected = selectedIds.includes(t.tender_id);
                return (
                  <div
                    key={t.tender_id}
                    onClick={() => toggleSelectTender(t.tender_id)}
                    style={{
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                      backgroundColor: isSelected ? 'var(--primary-light)' : 'var(--bg-primary)',
                      borderRadius: '10px',
                      padding: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      border: '1px solid var(--border)',
                      backgroundColor: isSelected ? 'var(--primary)' : 'var(--bg-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      flexShrink: 0
                    }}>
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </div>
                    
                    <div style={{ overflow: 'hidden' }}>
                      <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', marginBottom: '4px' }}>
                        {t.details?.tender_name !== 'Unknown' ? t.details?.tender_name : t.filename}
                      </h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>
                        Cost: {t.details?.estimated_cost !== 'Unknown' ? t.details?.estimated_cost : 'Not Specified'}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Deadline: {t.details?.bid_end_date !== 'Unknown' ? t.details?.bid_end_date : 'Not Specified'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button
              onClick={handleCompare}
              disabled={selectedIds.length < 2 || comparing}
              className="btn-primary"
              style={{ opacity: selectedIds.length < 2 ? 0.6 : 1, cursor: selectedIds.length < 2 ? 'not-allowed' : 'pointer' }}
            >
              <ArrowLeftRight size={16} />
              <span>{comparing ? 'Comparing...' : 'Compare Selected'}</span>
            </button>
          </div>
        </div>

        {/* Comparison Results */}
        {matrix.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* Table */}
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '24px',
              overflowX: 'auto'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Side-by-Side Comparison</h3>
                <button onClick={handleExportExcel} className="btn-secondary" style={{ fontSize: '0.85rem' }}>
                  <FileSpreadsheet size={14} /> Export Comparison to Excel
                </button>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    <th style={{ padding: '12px 16px', width: '200px' }}>Parameters</th>
                    {matrix.map((t, idx) => (
                      <th key={t.tender_id} style={{ padding: '12px 16px' }}>
                        <span style={{ display: 'block', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 600 }}>Tender #{idx + 1}</span>
                        <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{t.tender_name}</strong>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { key: 'organization', label: 'Organization' },
                    { key: 'tender_category', label: 'Category' },
                    { key: 'estimated_cost', label: 'Estimated Cost' },
                    { key: 'emd_amount', label: 'EMD Amount' },
                    { key: 'bid_end_date', label: 'Submission Deadline' },
                    { key: 'location', label: 'Location' },
                    { key: 'submission_mode', label: 'Submission Mode' },
                    { key: 'eligibility_criteria', label: 'Eligibility Guidelines' }
                  ].map((row, rowIdx) => (
                    <tr 
                      key={row.key} 
                      style={{ 
                        borderBottom: '1px solid var(--border)', 
                        fontSize: '0.85rem',
                        backgroundColor: rowIdx % 2 === 0 ? 'var(--bg-primary)' : 'transparent'
                      }}
                    >
                      <td style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {row.label}
                      </td>
                      {matrix.map(t => (
                        <td key={t.tender_id} style={{ padding: '14px 16px', lineHeight: '1.4' }}>
                          {t[row.key as keyof ComparisonMatrixItem]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* AI Insights */}
            {aiAnalysis && (
              <div style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                padding: '28px'
              }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
                  <span>AI Comparative Insights</span>
                </h3>
                <div style={{
                  fontSize: '0.95rem',
                  lineHeight: '1.6',
                  color: 'var(--text-secondary)',
                  whiteSpace: 'pre-wrap'
                }}>
                  {aiAnalysis}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
};
