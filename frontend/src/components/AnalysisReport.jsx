import React, { useState } from 'react';
import { 
  ArrowLeft, Trash2, CheckCircle2, AlertTriangle, 
  HelpCircle, ShieldCheck, Cpu, Code, Settings, 
  Users2, Target, ArrowRight, Sparkles, AlertOctagon, FileText
} from 'lucide-react';
import SpellChecker from './SpellChecker';
import CoverLetterGenerator from './CoverLetterGenerator';

const AnalysisReport = ({ resume, onBack, onDelete, onMatchJob }) => {
  const [activeTab, setActiveTab] = useState('score'); // 'score', 'spellcheck', 'coverletter'

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--accent-green)';
    if (score >= 60) return 'var(--accent-yellow)';
    return 'var(--accent-red)';
  };

  const getScoreDescription = (score) => {
    if (score >= 80) return 'Good ATS Match';
    if (score >= 60) return 'Needs Optimization';
    return 'Critical Review';
  };

  const scoreColor = getScoreColor(resume.score);
  const strokeDashoffset = 314 - (314 * resume.score) / 100;

  const renderTabContent = () => {
    switch (activeTab) {
      case 'score':
        return (
          <>
            {/* Main Score and Metric Grid */}
            <div className="score-metrics-panel">
              
              {/* Overall Score Circle Gauge */}
              <div className="glass-card overall-score-card">
                <div className="gauge-wrapper">
                  <svg className="gauge-svg" viewBox="0 0 120 120">
                    <circle className="gauge-bg" cx="60" cy="60" r="50" />
                    <circle 
                      className="gauge-fill" 
                      cx="60" 
                      cy="60" 
                      r="50" 
                      stroke={scoreColor}
                      strokeDasharray="314"
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>
                  <div className="gauge-value" style={{ color: scoreColor }}>
                    {resume.score}
                    <span style={{ fontSize: '0.65rem' }}>/ 100</span>
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: scoreColor }}>
                    {getScoreDescription(resume.score)}
                  </h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    Overall ATS Compatibility
                  </p>
                </div>
              </div>

              {/* Breakdown Metric 1: Formatting */}
              <div className="glass-card metric-bar-card">
                <div className="metric-bar-label">
                  <span>Structure & Formatting</span>
                  <span>{resume.metrics?.formatting || 50}%</span>
                </div>
                <div className="metric-bar-bg">
                  <div 
                    className="metric-bar-fill" 
                    style={{ 
                      width: `${resume.metrics?.formatting || 50}%`,
                      background: 'linear-gradient(90deg, var(--accent-blue) 0%, var(--accent-cyan) 100%)' 
                    }}
                  ></div>
                </div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  Checks for clear section titles, appropriate length, and contact fields.
                </p>
              </div>

              {/* Breakdown Metric 2: Language */}
              <div className="glass-card metric-bar-card">
                <div className="metric-bar-label">
                  <span>Impact & Language</span>
                  <span>{resume.metrics?.language || 50}%</span>
                </div>
                <div className="metric-bar-bg">
                  <div 
                    className="metric-bar-fill" 
                    style={{ 
                      width: `${resume.metrics?.language || 50}%`,
                      background: 'linear-gradient(90deg, var(--accent-purple) 0%, var(--accent-violet) 100%)' 
                    }}
                  ></div>
                </div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  Measures active action verb density and strong phrasing vs passive words.
                </p>
              </div>

              {/* Breakdown Metric 3: Skills */}
              <div className="glass-card metric-bar-card">
                <div className="metric-bar-label">
                  <span>Core Keywords</span>
                  <span>{resume.metrics?.skills || 50}%</span>
                </div>
                <div className="metric-bar-bg">
                  <div 
                    className="metric-bar-fill" 
                    style={{ 
                      width: `${resume.metrics?.skills || 50}%`,
                      background: 'linear-gradient(90deg, var(--accent-green) 0%, var(--accent-cyan) 100%)' 
                    }}
                  ></div>
                </div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  Evaluates skill representation and volume of standard technical terms.
                </p>
              </div>

            </div>

            {/* Details Sections */}
            <div className="analysis-sections-grid">
              
              {/* Left Side: Summary & Analysis Checklists */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                
                {/* Summary Box */}
                <div className="glass-card">
                  <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ShieldCheck size={20} style={{ color: 'var(--accent-cyan)' }} /> Recruiter Summary
                  </h3>
                  <p className="summary-text">{resume.analysis?.summary}</p>
                </div>

                {/* Actionable checklist */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  
                  {/* Critical Fixes (Only show if any exist) */}
                  {resume.analysis?.criticalFixes && resume.analysis.criticalFixes.length > 0 && (
                    <div>
                      <h4 className="checklist-title" style={{ color: 'var(--accent-red)' }}>
                        <AlertTriangle size={18} /> Critical Fixes Required
                      </h4>
                      <ul className="checklist-items">
                        {resume.analysis.criticalFixes.map((item, idx) => (
                          <li key={idx} className="checklist-item critical">
                            <AlertTriangle size={16} style={{ color: 'var(--accent-red)' }} />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Strengths */}
                  <div>
                    <h4 className="checklist-title" style={{ color: 'var(--accent-green)' }}>
                      <CheckCircle2 size={18} /> Key Strengths
                    </h4>
                    <ul className="checklist-items">
                      {resume.analysis?.strengths && resume.analysis.strengths.map((item, idx) => (
                        <li key={idx} className="checklist-item strength">
                          <CheckCircle2 size={16} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Improvements */}
                  <div>
                    <h4 className="checklist-title" style={{ color: 'var(--accent-yellow)' }}>
                      <HelpCircle size={18} /> Optimization Recommendations
                    </h4>
                    <ul className="checklist-items">
                      {resume.analysis?.improvements && resume.analysis.improvements.map((item, idx) => (
                        <li key={idx} className="checklist-item improvement">
                          <HelpCircle size={16} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>
              </div>

              {/* Right Side: Skills Inventory */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Cpu size={20} style={{ color: 'var(--accent-purple)' }} /> Skills Inventory
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Keywords extracted from your resume categorized by ATS classifications.
                </p>

                <div className="skills-wrapper">
                  
                  {/* Technical Skills */}
                  <div className="skill-category">
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Code size={13} style={{ color: 'var(--accent-cyan)' }} /> Technical Skills
                    </h4>
                    <div className="skills-tag-cloud">
                      {resume.skills?.technical && resume.skills.technical.length > 0 ? (
                        resume.skills.technical.map((skill, idx) => (
                          <span key={idx} className="skill-tag">{skill}</span>
                        ))
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>None identified</span>
                      )}
                    </div>
                  </div>

                  {/* Tools & Frameworks */}
                  <div className="skill-category">
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Settings size={13} style={{ color: 'var(--accent-purple)' }} /> Tools & Software
                    </h4>
                    <div className="skills-tag-cloud">
                      {resume.skills?.tools && resume.skills.tools.length > 0 ? (
                        resume.skills.tools.map((skill, idx) => (
                          <span key={idx} className="skill-tag">{skill}</span>
                        ))
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>None identified</span>
                      )}
                    </div>
                  </div>

                  {/* Soft Skills */}
                  <div className="skill-category">
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Users2 size={13} style={{ color: 'var(--accent-violet)' }} /> Interpersonal Skills
                    </h4>
                    <div className="skills-tag-cloud">
                      {resume.skills?.soft && resume.skills.soft.length > 0 ? (
                        resume.skills.soft.map((skill, idx) => (
                          <span key={idx} className="skill-tag">{skill}</span>
                        ))
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>None identified</span>
                      )}
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </>
        );
      case 'spellcheck':
        return <SpellChecker resumeId={resume._id} />;
      case 'coverletter':
        return <CoverLetterGenerator resumeId={resume._id} />;
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header Panel */}
      <div className="report-header">
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button className="btn-secondary" onClick={onBack} style={{ padding: '0.5rem' }}>
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              {resume.name}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Uploaded on {new Date(resume.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-primary" onClick={onMatchJob}>
            <Target size={16} /> Job Matcher <ArrowRight size={14} />
          </button>
          <button 
            className="btn-secondary" 
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this analysis?')) {
                onDelete(resume._id);
              }
            }}
            style={{ color: 'var(--accent-red)', borderColor: 'rgba(239, 68, 68, 0.15)' }}
          >
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>

      {/* Tabs Switcher Menu */}
      <nav className="report-tabs-menu">
        <button 
          className={`report-tab-btn ${activeTab === 'score' ? 'active' : ''}`}
          onClick={() => setActiveTab('score')}
        >
          <FileText size={16} /> ATS Audit
        </button>
        <button 
          className={`report-tab-btn ${activeTab === 'spellcheck' ? 'active' : ''}`}
          onClick={() => setActiveTab('spellcheck')}
        >
          <AlertOctagon size={16} /> Spell & Writing check
        </button>
        <button 
          className={`report-tab-btn ${activeTab === 'coverletter' ? 'active' : ''}`}
          onClick={() => setActiveTab('coverletter')}
        >
          <Sparkles size={16} /> Cover Letter Writer
        </button>
      </nav>

      {/* Tab Contents */}
      {renderTabContent()}

    </div>
  );
};

export default AnalysisReport;
