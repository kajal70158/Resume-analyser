import React, { useState } from 'react';
import { 
  ArrowLeft, Target, Sparkles, CheckCircle2, 
  XCircle, BarChart, FileText, ChevronRight, HelpCircle 
} from 'lucide-react';

const JobMatcher = ({ resume, onBack }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [matching, setMatching] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleMatchSubmit = async () => {
    if (!jobDescription.trim()) {
      setError('Please paste a Job Description first.');
      return;
    }

    setMatching(true);
    setError(null);

    try {
      const response = await fetch(`/api/resumes/${resume._id}/match`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ jobDescription }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to match job description');
      }

      const matchData = await response.json();
      setResults(matchData);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred while matching.');
    } finally {
      setMatching(false);
    }
  };

  const strokeDashoffset = results ? 314 - (314 * results.jdMatch) / 100 : 314;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header Panel */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <button className="btn-secondary" onClick={onBack} style={{ padding: '0.5rem' }}>
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
            Job Description Matcher
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Compare <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{resume.name}</span> against target job postings.
          </p>
        </div>
      </div>

      <div className="matcher-container">
        
        {/* Left Side: Input JD */}
        <div className="glass-card jd-input-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} style={{ color: 'var(--accent-purple)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Paste Target Job Description</h3>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Paste the full job responsibilities and requirements text below to find keyword gaps.
          </p>
          <textarea
            className="jd-textarea"
            placeholder="Pasted text here... e.g. 'We are looking for a React Developer with experience in Node.js, TypeScript, and AWS...'"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          ></textarea>
          
          <button 
            className="btn-primary" 
            onClick={handleMatchSubmit} 
            disabled={matching}
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            {matching ? (
              <>
                <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', marginRight: '0.5rem' }}></div>
                Comparing keywords...
              </>
            ) : (
              <>
                <Target size={16} /> Scan & Align Resume
              </>
            )}
          </button>

          {error && (
            <p style={{ color: 'var(--accent-red)', fontSize: '0.85rem', marginTop: '0.5rem' }}>{error}</p>
          )}
        </div>

        {/* Right Side: Results */}
        <div>
          {results ? (
            <div className="matcher-results-panel">
              
              {/* Score Banner */}
              <div className="matcher-score-banner">
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', color: 'var(--accent-cyan)' }}>
                    JD Compatibility Match
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    How well your resume fits the listing
                  </p>
                </div>

                <div className="gauge-wrapper" style={{ width: '100px', height: '100px' }}>
                  <svg className="gauge-svg" viewBox="0 0 120 120">
                    <circle className="gauge-bg" cx="60" cy="60" r="50" />
                    <circle 
                      className="gauge-fill" 
                      cx="60" 
                      cy="60" 
                      r="50" 
                      stroke="var(--accent-cyan)"
                      strokeDasharray="314"
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>
                  <div className="gauge-value" style={{ color: 'var(--accent-cyan)', fontSize: '1.6rem' }}>
                    {results.jdMatch}%
                  </div>
                </div>
              </div>

              {/* Keywords Breakdowns */}
              <div className="keyword-stats-grid">
                
                {/* Matched Keywords */}
                <div className="keyword-box" style={{ borderLeft: '3px solid var(--accent-green)' }}>
                  <h4>
                    <CheckCircle2 size={14} style={{ color: 'var(--accent-green)' }} /> Matched ({results.jdKeywordsMatch?.matched?.length || 0})
                  </h4>
                  <div className="skills-tag-cloud" style={{ marginTop: '0.5rem' }}>
                    {results.jdKeywordsMatch?.matched && results.jdKeywordsMatch.matched.length > 0 ? (
                      results.jdKeywordsMatch.matched.map((kw, idx) => (
                        <span key={idx} className="skill-tag" style={{ 
                          borderColor: 'rgba(16, 185, 129, 0.15)',
                          background: 'rgba(16, 185, 129, 0.03)',
                          color: '#a7f3d0'
                        }}>{kw}</span>
                      ))
                    ) : (
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>No matches detected</span>
                    )}
                  </div>
                </div>

                {/* Missing Keywords */}
                <div className="keyword-box" style={{ borderLeft: '3px solid var(--accent-red)' }}>
                  <h4>
                    <XCircle size={14} style={{ color: 'var(--accent-red)' }} /> Missing ({results.jdKeywordsMatch?.missing?.length || 0})
                  </h4>
                  <div className="skills-tag-cloud" style={{ marginTop: '0.5rem' }}>
                    {results.jdKeywordsMatch?.missing && results.jdKeywordsMatch.missing.length > 0 ? (
                      results.jdKeywordsMatch.missing.map((kw, idx) => (
                        <span key={idx} className="skill-tag" style={{ 
                          borderColor: 'rgba(239, 68, 68, 0.2)',
                          background: 'rgba(239, 68, 68, 0.03)',
                          color: '#fca5a5',
                          borderStyle: 'dashed'
                        }}>{kw}</span>
                      ))
                    ) : (
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>No keywords missing!</span>
                    )}
                  </div>
                </div>

              </div>

              {/* Density & Custom Recommendations */}
              <div className="glass-card">
                <h4 style={{ fontSize: '0.95rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <BarChart size={16} style={{ color: 'var(--accent-purple)' }} /> JD keyword density: <span style={{ color: 'var(--text-primary)' }}>{results.jdKeywordsMatch?.density || 0}%</span>
                </h4>
                
                <h4 className="checklist-title" style={{ color: 'var(--accent-yellow)', fontSize: '0.95rem', marginBottom: '0.75rem' }}>
                  <HelpCircle size={16} /> Targeted Adjustments
                </h4>
                <ul className="checklist-items">
                  {results.improvements && results.improvements.slice(-3).map((rec, idx) => (
                    <li key={idx} className="checklist-item improvement" style={{ fontSize: '0.85rem' }}>
                      <HelpCircle size={14} style={{ marginTop: '1px' }} />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          ) : (
            <div className="glass-card empty-state" style={{ height: '100%', justifyContent: 'center' }}>
              <Sparkles className="empty-state-icon" style={{ animation: 'pulse 2s infinite' }} />
              <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>Awaiting Scanner Input</h4>
              <p>Paste the job description and click Scan to run the comparison. The AI will cross-reference your resume text to highlight alignment gaps.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default JobMatcher;
