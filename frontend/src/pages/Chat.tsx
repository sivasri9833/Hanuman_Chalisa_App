import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { 
  Send, 
  Bot, 
  User as UserIcon, 
  BookOpen, 
  Trash2, 
  Sparkles,
  AlertCircle
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  citations?: Array<{
    page_num: number;
    filename: string;
    text_preview: string;
  }>;
}

interface TenderListItem {
  tender_id: string;
  filename: string;
  details?: {
    tender_name: string;
  };
}

export const Chat: React.FC = () => {
  const location = useLocation();
  const initialTenderId = location.state?.tenderId || '';

  const [tenders, setTenders] = useState<TenderListItem[]>([]);
  const [selectedTenderId, setSelectedTenderId] = useState<string>(initialTenderId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingTenders, setLoadingTenders] = useState(true);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load processed tenders
  useEffect(() => {
    const fetchTenders = async () => {
      try {
        setLoadingTenders(true);
        const res = await axios.get(`${API_BASE}/api/tender/list`);
        const processed = res.data.filter((t: any) => t.status === 'processed');
        setTenders(processed);
        
        // If none selected but we have processed tenders, default to the first one
        if (!selectedTenderId && processed.length > 0) {
          setSelectedTenderId(processed[0].tender_id);
        }
      } catch (err) {
        console.error('Failed to load tenders:', err);
      } finally {
        setLoadingTenders(false);
      }
    };
    fetchTenders();
  }, []);

  // Auto-scroll on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = async (text: string) => {
    if (!text.trim() || !selectedTenderId || sending) return;

    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setSending(true);

    try {
      // Map history format: [{role, content}]
      const historyPayload = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await axios.post(`${API_BASE}/chat`, {
        tender_id: selectedTenderId,
        message: text,
        history: historyPayload
      });

      const assistantMessage: Message = {
        role: 'assistant',
        content: res.data.answer,
        citations: res.data.citations
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Chat API failed:', err);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'I encountered an error trying to connect to the assistant service.'
      }]);
    } finally {
      setSending(false);
    }
  };

  const clearChat = () => {
    if (confirm('Clear conversation history?')) {
      setMessages([]);
    }
  };

  const suggestionPrompts = [
    'What is the last submission date?',
    'What is the EMD amount?',
    'Who is eligible to apply?',
    'List all required documents.',
    'What is the estimated project cost?'
  ];

  return (
    <div style={{
      display: 'flex',
      marginLeft: 'var(--sidebar-width)',
      height: '100vh',
      backgroundColor: 'var(--bg-primary)'
    }}>
      
      {/* Selection Left Sidebar */}
      <div style={{
        width: '300px',
        backgroundColor: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: '24px'
      }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px' }}>Target Tender</h3>
        
        {loadingTenders ? (
          <div className="loading-shimmer" style={{ height: '50px', borderRadius: '8px' }}></div>
        ) : tenders.length === 0 ? (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
            <AlertCircle size={16} />
            <span>No analyzed tenders found. Upload a tender document first.</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', flex: 1 }}>
            {tenders.map(t => {
              const isSelected = t.tender_id === selectedTenderId;
              return (
                <button
                  key={t.tender_id}
                  onClick={() => {
                    setSelectedTenderId(t.tender_id);
                    setMessages([]); // clear history when switching document context
                  }}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border)',
                    backgroundColor: isSelected ? 'var(--primary-light)' : 'transparent',
                    color: isSelected ? 'var(--primary)' : 'var(--text-primary)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontWeight: isSelected ? 600 : 500,
                    fontSize: '0.85rem',
                    display: 'block',
                    width: '100%',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap'
                  }}
                  title={t.details?.tender_name !== 'Unknown' ? t.details?.tender_name : t.filename}
                >
                  {t.details?.tender_name !== 'Unknown' ? t.details?.tender_name : t.filename}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Chat Deck */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        
        {/* Chat Header */}
        <div style={{
          height: 'var(--header-height)',
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 32px'
        }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>AI Tender QA Assistant</h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Context locked to retrieved PDF segments only</span>
          </div>
          
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                border: 'none',
                background: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 500
              }}
            >
              <Trash2 size={14} /> Clear chat
            </button>
          )}
        </div>

        {/* Message Stream */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {messages.length === 0 ? (
            <div style={{
              margin: 'auto',
              maxWidth: '500px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div style={{
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                padding: '16px',
                borderRadius: '50%',
                display: 'inline-flex'
              }}>
                <Bot size={36} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>Ask anything about this Tender</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.4' }}>
                  Ask detailed questions about dates, eligibility constraints, EMD amount, payment protocols, and compliance files. The assistant only answers using text extracted from the document.
                </p>
              </div>

              {/* Suggestions */}
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '12px'
              }}>
                {suggestionPrompts.map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    disabled={!selectedTenderId}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '20px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-secondary)',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  gap: '16px',
                  maxWidth: '75%',
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  flexDirection: m.role === 'user' ? 'row-reverse' : 'row'
                }}
              >
                {/* Avatar */}
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: m.role === 'user' ? 'var(--primary)' : 'var(--accent)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {m.role === 'user' ? <UserIcon size={16} /> : <Bot size={16} />}
                </div>

                {/* Bubble */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{
                    padding: '16px 20px',
                    borderRadius: '16px',
                    backgroundColor: m.role === 'user' ? 'var(--primary-light)' : 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                    fontSize: '0.92rem',
                    lineHeight: '1.5',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {m.content}
                  </div>

                  {/* Page Citations */}
                  {m.citations && m.citations.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingLeft: '4px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', alignSelf: 'center' }}>
                        <BookOpen size={12} /> Sources:
                      </span>
                      {m.citations.map((cite, cIdx) => (
                        <div
                          key={cIdx}
                          style={{
                            fontSize: '0.75rem',
                            padding: '3px 8px',
                            backgroundColor: 'var(--bg-tertiary)',
                            borderRadius: '4px',
                            border: '1px solid var(--border)',
                            color: 'var(--text-secondary)',
                            cursor: 'help'
                          }}
                          title={cite.text_preview}
                        >
                          Page {cite.page_num}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div style={{ display: 'flex', gap: '16px', maxWidth: '75%', alignSelf: 'flex-start' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Bot size={16} />
              </div>
              <div style={{
                padding: '16px 20px',
                borderRadius: '16px',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.9rem',
                color: 'var(--text-muted)'
              }}>
                <Sparkles size={14} className="animate-pulse" style={{ animation: 'pulse 1.5s infinite ease-in-out' }} />
                <span>Searching document context...</span>
              </div>
            </div>
          )}
          
          <div ref={chatEndRef}></div>
        </div>

        {/* Input Bar */}
        <div style={{
          padding: '24px 32px',
          backgroundColor: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border)'
        }}>
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSend(input);
            }}
            style={{
              display: 'flex',
              gap: '12px'
            }}
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={!selectedTenderId || sending}
              placeholder={selectedTenderId ? "Ask a question about the active tender..." : "Please select or upload a tender to chat"}
              style={{
                flex: 1,
                padding: '14px 20px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                outline: 'none',
                fontSize: '0.95rem'
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || !selectedTenderId || sending}
              className="btn-primary"
              style={{
                opacity: (!input.trim() || !selectedTenderId || sending) ? 0.6 : 1,
                cursor: (!input.trim() || !selectedTenderId || sending) ? 'not-allowed' : 'pointer',
                padding: '0 24px'
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
