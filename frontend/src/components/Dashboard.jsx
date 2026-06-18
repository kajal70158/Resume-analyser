import React from 'react';
import { FileText, Award, BarChart3, Clock, Sparkles } from 'lucide-react';
import HistoryList from './HistoryList';

const Dashboard = ({ resumes, onSelectResume, onDeleteResume, onNavigateToUpload }) => {
  const totalResumes = resumes.length;
  
  const averageScore = totalResumes > 0 
    ? Math.round(resumes.reduce((acc, cur) => acc + cur.score, 0) / totalResumes) 
    : 0;

  // Calculate unique skills count
  const allSkills = resumes.reduce((acc, cur) => {
    if (cur.skills) {
      if (cur.skills.technical) cur.skills.technical.forEach(s => acc.tech.add(s.toLowerCase()));
      if (cur.skills.soft) cur.skills.soft.forEach(s => acc.soft.add(s.toLowerCase()));
      if (cur.skills.tools) cur.skills.tools.forEach(s => acc.tools.add(s.toLowerCase()));
    }
    return acc;
  }, { tech: new Set(), soft: new Set(), tools: new Set() });

  const totalUniqueSkills = allSkills.tech.size + allSkills.soft.size + allSkills.tools.size;

  // Simple SVG graph data for last 5 resume scores
  const lastResumes = [...resumes].reverse().slice(-5);
  const chartHeight = 100;
  const chartWidth = 360;
  const padding = 20;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Hero Header */}
      <div className="glass-card" style={{ 
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(0, 242, 254, 0.05) 100%)',
        border: '1px solid rgba(139, 92, 246, 0.15)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '600px' }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '0.4rem', 
            padding: '0.3rem 0.8rem', 
            background: 'rgba(255, 255, 255, 0.04)', 
            border: '1px solid rgba(255, 255, 255, 0.07)', 
            borderRadius: '50px',
            fontSize: '0.75rem',
            color: 'var(--accent-cyan)',
            marginBottom: '1rem',
            fontWeight: 500
          }}>
            <Sparkles size={12} />
            <span>AI-Powered Formatting & Keyword Analysis</span>
          </div>
          <h2 style={{ fontSize: '2.2rem', marginBottom: '0.5rem', fontWeight: 800 }}>Optimize your resume for bots & humans.</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
            Upload your resume to instantly receive an ATS compatibility score, detailed structure suggestions, language feedback, and align it perfectly with any job description.
          </p>
          <button className="btn-primary" onClick={onNavigateToUpload}>
            <Sparkles size={16} /> Analyze Resume
          </button>
        </div>
        
        {/* Glow backdrop circles */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'rgba(139, 92, 246, 0.2)',
          filter: 'blur(60px)',
          zIndex: 1
        }}></div>
      </div>

      {/* Grid Metrics */}
      <div className="dashboard-grid">
        <div className="glass-card metric-card">
          <div className="metric-icon-box purple">
            <FileText size={24} />
          </div>
          <div className="metric-info">
            <h3>{totalResumes}</h3>
            <p>Resumes Analyzed</p>
          </div>
        </div>

        <div className="glass-card metric-card">
          <div className="metric-icon-box cyan">
            <Award size={24} />
          </div>
          <div className="metric-info">
            <h3>{totalResumes > 0 ? `${averageScore}%` : 'N/A'}</h3>
            <p>Average ATS Score</p>
          </div>
        </div>

        <div className="glass-card metric-card">
          <div className="metric-icon-box green">
            <BarChart3 size={24} />
          </div>
          <div className="metric-info">
            <h3>{totalUniqueSkills}</h3>
            <p>Unique Skills Indexed</p>
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="db-main-layout">
        {/* Left: History list */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={18} style={{ color: 'var(--accent-purple)' }} /> Recent Uploads
            </h3>
            {totalResumes > 0 && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Showing last {Math.min(resumes.length, 6)}</span>}
          </div>
          <HistoryList 
            resumes={resumes.slice(0, 6)} 
            onSelectResume={onSelectResume} 
            onDeleteResume={onDeleteResume} 
          />
        </div>

        {/* Right: Insights & Progress Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* SVG Score Trends */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', fontWeight: 600 }}>Score History</h3>
            
            {lastResumes.length > 1 ? (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
                <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ overflow: 'visible' }}>
                  {/* Grid Lines */}
                  {[0, 25, 50, 75, 100].map((level, i) => {
                    const y = chartHeight - padding - (level / 100) * (chartHeight - padding * 2);
                    return (
                      <g key={i}>
                        <line x1={padding * 2} y1={y} x2={chartWidth - padding} y2={y} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                        <text x={padding * 1.5} y={y + 4} fill="var(--text-muted)" fontSize="8" textAnchor="end">{level}</text>
                      </g>
                    );
                  })}
                  
                  {/* Score Path Line */}
                  <path
                    d={lastResumes.map((res, index) => {
                      const x = padding * 2 + (index / (lastResumes.length - 1)) * (chartWidth - padding * 3);
                      const y = chartHeight - padding - (res.score / 100) * (chartHeight - padding * 2);
                      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
                    }).join(' ')}
                    fill="none"
                    stroke="url(#chartGrad)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Gradient definition */}
                  <defs>
                    <linearGradient id="chartGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="var(--accent-blue)" />
                      <stop offset="100%" stopColor="var(--accent-purple)" />
                    </linearGradient>
                  </defs>

                  {/* Data Points */}
                  {lastResumes.map((res, index) => {
                    const x = padding * 2 + (index / (lastResumes.length - 1)) * (chartWidth - padding * 3);
                    const y = chartHeight - padding - (res.score / 100) * (chartHeight - padding * 2);
                    return (
                      <g key={index}>
                        <circle cx={x} cy={y} r="5" fill="#07080e" stroke="var(--accent-purple)" strokeWidth="2.5" />
                        <text x={x} y={y - 10} fill="var(--text-primary)" fontSize="9" fontWeight="700" textAnchor="middle">{res.score}</text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            ) : (
              <div style={{ 
                height: chartHeight, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                border: '1px dashed rgba(255, 255, 255, 0.05)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-muted)',
                fontSize: '0.85rem'
              }}>
                Upload multiple resumes to view progress trends
              </div>
            )}
          </div>

          {/* Quick Tips Box */}
          <div className="glass-card" style={{ 
            background: 'rgba(0, 242, 254, 0.02)',
            borderColor: 'rgba(0, 242, 254, 0.1)'
          }}>
            <h4 style={{ 
              fontSize: '0.9rem', 
              color: 'var(--accent-cyan)', 
              fontFamily: 'var(--font-display)', 
              marginBottom: '0.5rem', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.4rem'
            }}>
              💡 Quick Optimization Tips
            </h4>
            <ul style={{ 
              listStyle: 'none', 
              fontSize: '0.82rem', 
              color: 'var(--text-secondary)', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '0.5rem',
              paddingLeft: '0.2rem'
            }}>
              <li>• Always include a dedicated technical skills grid to make matching easier.</li>
              <li>• Avoid text inside graphics or text-boxes. ATS readers ignore them.</li>
              <li>• Use active verbs like "spearheaded" or "automated" instead of passive ones.</li>
              <li>• Highlight concrete, quantifiable achievements (e.g. "reduced latency by 40%").</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
