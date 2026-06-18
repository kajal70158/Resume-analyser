import React from 'react';
import { Trash2, FileText, CheckCircle2, ChevronRight } from 'lucide-react';

const HistoryList = ({ resumes, onSelectResume, onDeleteResume }) => {
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
    } catch (e) {
      return dateString;
    }
  };

  const getScoreClass = (score) => {
    if (score >= 80) return 'high';
    if (score >= 60) return 'medium';
    return 'low';
  };

  const handleDelete = (e, id) => {
    e.stopPropagation(); // Prevent opening the report when deleting
    if (window.confirm('Are you sure you want to delete this resume analysis?')) {
      onDeleteResume(id);
    }
  };

  if (!resumes || resumes.length === 0) {
    return (
      <div className="empty-state">
        <FileText className="empty-state-icon" />
        <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>No resumes analyzed yet</h4>
        <p>Upload your first resume in PDF or TXT format to get started.</p>
      </div>
    );
  }

  return (
    <div className="history-grid">
      {resumes.map((resume) => {
        // Peek at technical skills to display
        const techSkills = resume.skills?.technical || [];
        const skillsPeek = techSkills.slice(0, 4).join(', ');
        const scoreClass = getScoreClass(resume.score);

        return (
          <div 
            key={resume._id} 
            className="glass-card history-card"
            onClick={() => onSelectResume(resume._id)}
          >
            <div className="history-card-top">
              <div>
                <h4 className="history-card-title" title={resume.name}>{resume.name}</h4>
                <span className="history-card-date">{formatDate(resume.createdAt)}</span>
              </div>
              <div className={`history-card-score ${scoreClass}`}>
                {resume.score}
              </div>
            </div>

            <div className="history-card-footer">
              <span className="history-skills-peek" title={techSkills.join(', ')}>
                {skillsPeek ? `Skills: ${skillsPeek}${techSkills.length > 4 ? '...' : ''}` : 'No technical skills identified'}
              </span>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button 
                  className="history-delete-btn" 
                  onClick={(e) => handleDelete(e, resume._id)}
                  title="Delete analysis"
                >
                  <Trash2 size={15} />
                </button>
                <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default HistoryList;
