import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, 
  FileJson, 
  FileText, 
  Calendar, 
  CheckSquare, 
  Info, 
  AlertTriangle,
  Award,
  CheckCircle
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';

interface SummaryData {
  metadata: Record<string, string>;
  summary: {
    overview: string;
    purpose: string;
    eligibility: string;
    important_dates: string;
    payment_details: string;
    required_documents: string[];
    important_conditions: string;
    estimated_value: string;
    submission_checklist: string[];
  };
  scanned: boolean;
  total_pages: number;
}

interface TimelineEvent {
  stage: string;
  date: string;
  description: string;
}

interface ChecklistItem {
  item: string;
  required: boolean;
  details: string;
}

export const TenderSummary: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState<'fields' | 'summary' | 'timeline' | 'checklist'>('fields');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);

  const loadTenderDetails = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      
      const [summaryRes, timelineRes, checklistRes] = await Promise.all([
        axios.get(`${API_BASE}/api/tender/summary/${id}`),
        axios.get(`${API_BASE}/api/tender/timeline/${id}`),
        axios.get(`${API_BASE}/api/tender/checklist/${id}`)
      ]);
      
      setSummaryData(summaryRes.data);
      setTimeline(timelineRes.data.events || []);
      setChecklist(checklistRes.data.items || []);
    } catch (err: any) {
      console.error('Failed to load tender summary details:', err);
      setError(err.response?.data?.detail || 'Failed to load processed tender data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTenderDetails();
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: '40px', marginLeft: 'var(--sidebar-width)', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div className="loading-shimmer" style={{ height: '40px', width: '200px', borderRadius: '8px', marginBottom: '24px' }}></div>
          <div className="loading-shimmer" style={{ height: '120px', width: '100%', borderRadius: '16px', marginBottom: '24px' }}></div>
          <div className="loading-shimmer" style={{ height: '300px', width: '100%', borderRadius: '16px' }}></div>
        </div>
      </div>
    );
  }

  if (error || !summaryData) {
    return (
      <div style={{ padding: '40px', marginLeft: 'var(--sidebar-width)', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', padding: '60px 24px' }}>
          <AlertTriangle size={48} style={{ color: 'var(--error)', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Error Loading Tender</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{error || 'Processed tender data not found.'}</p>
          <button onClick={() => navigate('/')} className="btn-secondary">
            <ArrowLeft size={16} /> Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { metadata, summary } = summaryData;

  const handleDownloadJson = () => {
    window.open(`${API_BASE}/api/tender/download-json/${id}`, '_blank');
  };

  const handleExportPdf = () => {
    window.open(`${API_BASE}/api/tender/export-pdf/${id}`, '_blank');
  };

  // Label mapping for 22 fields in clean readable format
  const fieldMapping = [
    { key: 'tender_name', label: 'Tender Name' },
    { key: 'organization', label: 'Organization' },
    { key: 'tender_id', label: 'Tender ID' },
    { key: 'tender_type', label: 'Tender Type' },
    { key: 'tender_category', label: 'Tender Category' },
    { key: 'publication_date', label: 'Publication Date' },
    { key: 'bid_start_date', label: 'Bid Start Date' },
    { key: 'bid_end_date', label: 'Bid End Date' },
    { key: 'opening_date', label: 'Opening Date' },
    { key: 'emd_amount', label: 'EMD Amount' },
    { key: 'tender_fee', label: 'Tender Fee' },
    { key: 'estimated_cost', label: 'Estimated Cost' },
    { key: 'eligibility_criteria', label: 'Eligibility Criteria' },
    { key: 'contact_details', label: 'Contact Details' },
    { key: 'website', label: 'Website' },
    { key: 'location', label: 'Location' },
    { key: 'submission_mode', label: 'Submission Mode' },
    { key: 'payment_mode', label: 'Payment Mode' },
    { key: 'important_instructions', label: 'Important Instructions' },
    { key: 'technical_requirements', label: 'Technical Requirements' },
    { key: 'financial_requirements', label: 'Financial Requirements' }
  ];

  return (
    <div style={{ padding: '40px', marginLeft: 'var(--sidebar-width)', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
        
        {/* Back and Actions bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <button
            onClick={() => navigate('/')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: 500,
              padding: 0
            }}
          >
            <ArrowLeft size={16} />
            <span>Dashboard</span>
          </button>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={handleDownloadJson} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              <FileJson size={14} /> Download JSON
            </button>
            <button onClick={handleExportPdf} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              <FileText size={14} /> Export PDF Summary
            </button>
          </div>
        </div>

        {/* Tender Profile Header */}
        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '28px',
          marginBottom: '28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '24px'
        }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              <span style={{
                fontSize: '0.75rem',
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                padding: '4px 10px',
                borderRadius: '20px',
                fontWeight: 600
              }}>
                {metadata.tender_category || 'Tender'}
              </span>
              {summaryData.scanned && (
                <span style={{
                  fontSize: '0.75rem',
                  backgroundColor: 'var(--warning-light)',
                  color: 'var(--warning)',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontWeight: 600
                }}>
                  Scanned PDF (OCR)
                </span>
              )}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', alignSelf: 'center' }}>
                Pages: {summaryData.total_pages}
              </span>
            </div>
            
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '8px', lineHeight: '1.3' }}>
              {metadata.tender_name || 'Tender Name'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Award size={16} style={{ color: 'var(--accent)' }} />
              {metadata.organization || 'Issuing Organization'}
            </p>
          </div>

          <div style={{
            textAlign: 'right',
            backgroundColor: 'var(--bg-primary)',
            padding: '16px 20px',
            borderRadius: '12px',
            border: '1px solid var(--border)',
            flexShrink: 0
          }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px', fontWeight: 500 }}>
              Estimated Value
            </span>
            <strong style={{ fontSize: '1.3rem', color: 'var(--primary)', fontWeight: 800 }}>
              {metadata.estimated_cost || 'Not Specified'}
            </strong>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border)',
          marginBottom: '28px',
          gap: '24px'
        }}>
          {[
            { id: 'fields', label: 'Metadata Fields (22)', icon: Info },
            { id: 'summary', label: 'AI Executive Summary', icon: FileText },
            { id: 'timeline', label: 'Milestone Timeline', icon: Calendar },
            { id: 'checklist', label: 'Compliance Checklist', icon: CheckSquare }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 4px',
                border: 'none',
                background: 'none',
                borderBottom: activeTab === tab.id ? '2px solid var(--primary)' : '2px solid transparent',
                color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
                fontWeight: activeTab === tab.id ? 600 : 500,
                fontSize: '0.95rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content Panels */}
        <div style={{ minHeight: '400px' }}>
          
          {/* TAB 1: 22 Key Extracted Fields */}
          {activeTab === 'fields' && (
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '24px'
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px' }}>Extracted Metadata</h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '20px'
              }}>
                {fieldMapping.map(field => (
                  <div key={field.key} style={{
                    padding: '14px',
                    backgroundColor: 'var(--bg-primary)',
                    borderRadius: '8px',
                    border: '1px solid var(--border)'
                  }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                      {field.label}
                    </span>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500, wordBreak: 'break-word', display: 'block', lineHeight: '1.4' }}>
                      {metadata[field.key] || 'Not Specified'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: AI Summary Cards */}
          {activeTab === 'summary' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Overview & Purpose Side by Side */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '24px' }}>
                <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px', color: 'var(--primary)' }}>Tender Overview</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{summary.overview}</p>
                </div>
                <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px', color: 'var(--accent)' }}>Purpose & Scope of Work</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{summary.purpose}</p>
                </div>
              </div>

              {/* Eligibility, Value, Conditions */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '10px' }}>Eligibility Requirements</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{summary.eligibility}</p>
                </div>
                <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '10px' }}>Financial Valuation & Fees</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{summary.payment_details}</p>
                </div>
                <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '10px' }}>Important Conditions</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{summary.important_conditions}</p>
                </div>
              </div>

              {/* Document Lists and Checklists */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '24px' }}>
                <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px' }}>Required Documents</h4>
                  <ul style={{ paddingLeft: '20px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    {summary.required_documents?.map((doc, idx) => (
                      <li key={idx} style={{ marginBottom: '6px' }}>{doc}</li>
                    ))}
                  </ul>
                </div>
                <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px' }}>Submission Checklist</h4>
                  <ul style={{ paddingLeft: '20px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    {summary.submission_checklist?.map((item, idx) => (
                      <li key={idx} style={{ marginBottom: '6px' }}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Milestone Timeline */}
          {activeTab === 'timeline' && (
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '40px 24px'
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '32px' }}>Chronological Milestones</h3>
              
              {timeline.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No timeline milestones could be extracted from this tender.
                </div>
              ) : (
                <div style={{ position: 'relative', paddingLeft: '32px', borderLeft: '3px solid var(--primary-light)' }}>
                  {timeline.map((event, idx) => (
                    <div key={idx} style={{ position: 'relative', marginBottom: '32px' }}>
                      {/* Milestone Node */}
                      <div style={{
                        position: 'absolute',
                        left: '-43px',
                        top: '0px',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--bg-secondary)',
                        border: '4px solid var(--primary)',
                        zIndex: 2
                      }}></div>
                      
                      {/* Card Content */}
                      <div style={{
                        padding: '16px 20px',
                        backgroundColor: 'var(--bg-primary)',
                        border: '1px solid var(--border)',
                        borderRadius: '10px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '12px', flexWrap: 'wrap' }}>
                          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{event.stage}</h4>
                          <span style={{
                            fontSize: '0.8rem',
                            backgroundColor: 'var(--primary-light)',
                            color: 'var(--primary)',
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontWeight: 600
                          }}>
                            {event.date}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                          {event.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Compliance Checklist */}
          {activeTab === 'checklist' && (
            <div style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '24px'
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px' }}>Tender Compliance Matrix</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {checklist.map((item, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '16px',
                    padding: '16px',
                    backgroundColor: 'var(--bg-primary)',
                    borderRadius: '8px',
                    border: '1px solid var(--border)'
                  }}>
                    <div style={{
                      color: item.required ? 'var(--success)' : 'var(--text-muted)',
                      flexShrink: 0,
                      marginTop: '2px'
                    }}>
                      <CheckCircle size={20} fill={item.required ? 'var(--success-light)' : 'transparent'} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{item.item}</span>
                        <span style={{
                          fontSize: '0.75rem',
                          padding: '2px 8px',
                          borderRadius: '10px',
                          backgroundColor: item.required ? 'var(--success-light)' : 'var(--bg-tertiary)',
                          color: item.required ? 'var(--success)' : 'var(--text-secondary)',
                          fontWeight: 600
                        }}>
                          {item.required ? 'Mandatory' : 'Optional'}
                        </span>
                      </h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                        {item.details}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
