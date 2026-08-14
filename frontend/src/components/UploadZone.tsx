import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader } from 'lucide-react';
import confetti from 'canvas-confetti';

const API_BASE = 'http://localhost:8000';

interface UploadFileState {
  id: string;
  name: string;
  size: number;
  progress: number;
  status: 'uploading' | 'processing' | 'success' | 'error';
  errorMsg?: string;
}

interface UploadZoneProps {
  onUploadSuccess: (tenderId: string) => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onUploadSuccess }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [filesState, setFilesState] = useState<UploadFileState[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const triggerInputClick = () => {
    fileInputRef.current?.click();
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFiles = async (files: File[]) => {
    const pdfFiles = files.filter(f => f.name.endsWith('.pdf'));
    if (pdfFiles.length === 0) {
      alert('Only PDF files are supported.');
      return;
    }

    const newFilesState: UploadFileState[] = pdfFiles.map(f => ({
      id: Math.random().toString(36).substr(2, 9),
      name: f.name,
      size: f.size,
      progress: 0,
      status: 'uploading'
    }));

    setFilesState(prev => [...prev, ...newFilesState]);

    // Process files sequentially or in parallel
    for (let i = 0; i < pdfFiles.length; i++) {
      const file = pdfFiles[i];
      const stateObj = newFilesState[i];
      
      const formData = new FormData();
      formData.append('files', file);

      try {
        // 1. Upload Phase
        const uploadRes = await axios.post(`${API_BASE}/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
            setFilesState(prev => prev.map(f => 
              f.id === stateObj.id ? { ...f, progress: percentCompleted * 0.4 } : f // 0-40% is upload
            ));
          }
        });

        const tenderInfo = uploadRes.data.uploaded_tenders[0];
        const tenderId = tenderInfo.tender_id;

        // 2. Transition to Processing Phase
        setFilesState(prev => prev.map(f => 
          f.id === stateObj.id ? { ...f, status: 'processing', progress: 50 } : f // 50% is starting processing
        ));

        // 3. Process Phase (OCR, Embedding, Gemini extraction)
        await axios.post(`${API_BASE}/process/${tenderId}`);

        // Update to success
        setFilesState(prev => prev.map(f => 
          f.id === stateObj.id ? { ...f, status: 'success', progress: 100 } : f
        ));

        // Trigger Success Celebration and Callback
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.8 }
        });
        
        onUploadSuccess(tenderId);

      } catch (err: any) {
        console.error('File process failed:', err);
        setFilesState(prev => prev.map(f => 
          f.id === stateObj.id ? { 
            ...f, 
            status: 'error', 
            errorMsg: err.response?.data?.detail || 'Failed to process tender PDF.'
          } : f
        ));
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%', maxWidth: '800px' }}>
      
      {/* Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerInputClick}
        style={{
          border: isDragActive ? '2px dashed var(--primary)' : '2px dashed var(--border)',
          borderRadius: '16px',
          padding: '48px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isDragActive ? 'var(--primary-light)' : 'var(--bg-secondary)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          minHeight: '220px'
        }}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileInput}
          style={{ display: 'none' }}
          multiple
          accept=".pdf"
        />
        
        <div style={{
          backgroundColor: 'var(--primary-light)',
          color: 'var(--primary)',
          borderRadius: '50%',
          padding: '16px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Upload size={32} />
        </div>
        
        <h3 style={{ marginBottom: '8px', fontSize: '1.2rem', fontWeight: 600 }}>
          Drag & Drop Tender PDFs
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', maxWidth: '360px', marginBottom: '4px' }}>
          or <span style={{ color: 'var(--primary)', fontWeight: 600 }}>browse files</span> on your computer
        </p>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Supports multiple files (PDF only)</span>
      </div>

      {/* Upload/Process File List */}
      {filesState.length > 0 && (
        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 600, borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
            Processing Queue
          </h4>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filesState.map(file => (
              <div key={file.id} style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                padding: '12px',
                backgroundColor: 'var(--bg-primary)',
                borderRadius: '8px',
                border: '1px solid var(--border)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                    <FileText size={18} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
                    <span style={{
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap'
                    }} title={file.name}>
                      {file.name}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      ({formatSize(file.size)})
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    {file.status === 'uploading' && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 500 }}>
                        Uploading...
                      </span>
                    )}
                    {file.status === 'processing' && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Loader size={12} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                        Analyzing...
                      </span>
                    )}
                    {file.status === 'success' && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <CheckCircle2 size={14} /> Ready
                      </span>
                    )}
                    {file.status === 'error' && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--error)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <AlertCircle size={14} /> Error
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${file.progress}%`,
                    height: '100%',
                    backgroundColor: file.status === 'error' ? 'var(--error)' : file.status === 'success' ? 'var(--success)' : 'var(--primary)',
                    borderRadius: '3px',
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>

                {file.errorMsg && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--error)', marginTop: '4px' }}>
                    {file.errorMsg}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
