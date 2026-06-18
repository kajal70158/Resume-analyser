import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, ArrowRight, HelpCircle } from 'lucide-react';

const SpellChecker = ({ resumeId }) => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSpellcheck();
  }, [resumeId]);

  const fetchSpellcheck = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/resumes/${resumeId}/spellcheck`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to run spellcheck scan');
      }
      const data = await response.json();
      setIssues(data.issues || []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred during grammar scan.');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityLabel = (severity) => {
    switch (severity) {
      case 'critical': return 'Critical Fix';
      case 'warning': return 'Warning';
      case 'info': return 'Suggestion';
      default: return 'Style Improvement';
    }
  };

  if (loading) {
    return (
      <div className="glass-card analyzing-overlay" style={{ padding: '3rem' }}>
        <div className="spinner"></div>
        <div className="pulse-text">Auditing spelling, grammar, and tone checks...</div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Scanning your text for typo lists and weak cliches...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--accent-red)' }}>
        <AlertTriangle size={32} style={{ marginBottom: '1rem' }} />
        <h4>Failed to complete grammar audit</h4>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem' }}>{error}</p>
        <button className="btn-secondary" onClick={fetchSpellcheck} style={{ marginTop: '1rem' }}>Retry Scan</button>
      </div>
    );
  }

  const criticalCount = issues.filter(i => i.severity === 'critical' || i.type === 'spelling').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Overview Banner */}
      <div className="glass-card" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        background: criticalCount > 0 ? 'rgba(239, 68, 68, 0.02)' : 'rgba(16, 185, 129, 0.02)',
        borderColor: criticalCount > 0 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)'
      }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {criticalCount > 0 ? (
              <>
                <AlertTriangle style={{ color: 'var(--accent-red)' }} /> Spell & Phrasing Check: {issues.length} Issues
              </>
            ) : (
              <>
                <CheckCircle2 style={{ color: 'var(--accent-green)' }} /> Writing Quality Audit Clean!
              </>
            )}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.25rem' }}>
            {criticalCount > 0 
              ? `We flagged ${criticalCount} spelling/typo errors and ${warningCount} grammar or vocabulary improvements.`
              : 'Our scanner did not detect any major spelling typos. Your document shows clear formatting tone.'}
          </p>
        </div>
      </div>

      {/* Issues List */}
      <div className="spell-issues-list">
        {issues.map((issue, idx) => (
          <div 
            key={idx} 
            className={`spell-issue-card ${issue.severity || 'warning'} ${issue.type === 'spelling' ? 'critical' : ''}`}
          >
            <div className="spell-issue-header">
              <span className={`spell-issue-badge ${issue.severity || 'warning'} ${issue.type === 'spelling' ? 'critical' : ''}`}>
                {getSeverityLabel(issue.type === 'spelling' ? 'critical' : issue.severity)}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                Type: {issue.type}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
              <div className="spell-suggestion-box">
                <span className="spell-original">{issue.error}</span>
                <ArrowRight size={12} style={{ color: 'var(--text-muted)' }} />
                <span className="spell-replacement">{issue.suggestion}</span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                {issue.context}
              </p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

export default SpellChecker;
