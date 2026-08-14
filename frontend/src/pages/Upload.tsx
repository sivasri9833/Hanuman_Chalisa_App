import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadZone } from '../components/UploadZone';
import { ArrowLeft, HelpCircle } from 'lucide-react';

interface UploadPageProps {
  setActiveTenderId: (id: string) => void;
}

export const Upload: React.FC<UploadPageProps> = ({ setActiveTenderId }) => {
  const navigate = useNavigate();

  const handleUploadSuccess = (tenderId: string) => {
    setActiveTenderId(tenderId);
    // Give user a brief second to see "success" progress bar before navigating
    setTimeout(() => {
      navigate(`/summary/${tenderId}`);
    }, 1500);
  };

  return (
    <div style={{ padding: '40px', marginLeft: 'var(--sidebar-width)', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Back Button */}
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
          marginBottom: '24px',
          padding: 0
        }}
      >
        <ArrowLeft size={16} />
        <span>Back to Dashboard</span>
      </button>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '6px' }}>Upload Documents</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Upload tender PDFs to run full analysis, OCR, extract structural parameters, and index for RAG chat.
          </p>
        </div>

        {/* Upload Component */}
        <UploadZone onUploadSuccess={handleUploadSuccess} />

        {/* Info card */}
        <div style={{
          marginTop: '36px',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '20px',
          display: 'flex',
          gap: '16px'
        }}>
          <div style={{ color: 'var(--primary)', flexShrink: 0 }}>
            <HelpCircle size={22} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '4px' }}>How does parsing work?</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              We extract text and tables using PyMuPDF and pdfplumber. If the document is a scanned PDF (minimal text content), our backend will fall back to EasyOCR to extract textual contents from high-resolution page renders automatically. Gemini then structures the information into 22 parameters, generates summaries, timeline milestones, and compliance checklists.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
