import React, { useState } from 'react';
import { Sparkles, FileText, Clipboard, Check, AlertTriangle } from 'lucide-react';

const CoverLetterGenerator = ({ resumeId }) => {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [letter, setLetter] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setLetter('');
    setCopied(false);

    try {
      const response = await fetch(`/api/resumes/${resumeId}/coverletter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ company, role }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to generate cover letter');
      }

      const data = await response.json();
      setLetter(data.coverLetter);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred while generating cover letter.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!letter) return;
    navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-card" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
        <Sparkles size={20} style={{ color: 'var(--accent-cyan)' }} />
        <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', fontWeight: 600 }}>AI Cover Letter Generator</h3>
      </div>
      
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
        Tailor a high-impact cover letter dynamically matched to your resume details and customized for your target employer.
      </p>

      <div className="letter-generator-layout">
        
        {/* Form panel */}
        <form onSubmit={handleGenerate} className="letter-form-panel">
          <div className="auth-form-group">
            <label>Target Company</label>
            <input 
              type="text" 
              className="auth-input" 
              placeholder="e.g. Google, Stripe, Local Startup"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
            />
          </div>

          <div className="auth-form-group">
            <label>Target Job Title</label>
            <input 
              type="text" 
              className="auth-input" 
              placeholder="e.g. React Developer, Product Manager"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', marginRight: '0.5rem' }}></div>
                Writing letter...
              </>
            ) : (
              <>
                <Sparkles size={16} /> Generate Tailored Letter
              </>
            )}
          </button>

          {error && (
            <div style={{ 
              color: 'var(--accent-red)', 
              fontSize: '0.82rem', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.4rem',
              marginTop: '0.5rem'
            }}>
              <AlertTriangle size={14} />
              <span>{error}</span>
            </div>
          )}
        </form>

        {/* Output Panel */}
        <div className="letter-output-panel">
          {letter ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tailored Draft Preview</span>
                <button 
                  className="btn-secondary" 
                  onClick={handleCopyToClipboard}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', gap: '0.3rem' }}
                >
                  {copied ? (
                    <>
                      <Check size={14} style={{ color: 'var(--accent-green)' }} /> Copied!
                    </>
                  ) : (
                    <>
                      <Clipboard size={14} /> Copy Copy
                    </>
                  )}
                </button>
              </div>
              <textarea 
                className="letter-preview-area"
                value={letter}
                onChange={(e) => setLetter(e.target.value)}
              ></textarea>
            </>
          ) : (
            <div 
              className="glass-card empty-state" 
              style={{ 
                height: '100%', 
                justifyContent: 'center', 
                borderStyle: 'dashed',
                background: 'rgba(13, 15, 26, 0.2)' 
              }}
            >
              <FileText className="empty-state-icon" style={{ opacity: 0.5 }} />
              <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem' }}>No Cover Letter Drafted</h4>
              <p style={{ fontSize: '0.8rem' }}>Enter the company name and target role to generate a customizable, ATS-friendly cover letter matching your work history.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default CoverLetterGenerator;
