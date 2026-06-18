import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, AlertCircle } from 'lucide-react';

const FileUpload = ({ onUploadSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const processFile = async (file) => {
    if (file.size > 10 * 1024 * 1024) {
      setError('File size too large. Maximum size is 10MB.');
      return;
    }

    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await fetch('/api/resumes/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to analyze resume');
      }

      const result = await response.json();
      onUploadSuccess(result);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'An error occurred during upload and analysis.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-card analyzing-overlay">
        <div className="spinner"></div>
        <div className="pulse-text">Extracting text & evaluating resume format...</div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>This may take a few seconds as the AI parses sections & grades keywords.</p>
      </div>
    );
  }

  return (
    <div className="glass-card" style={{ padding: '2rem' }}>
      <h3 style={{ marginBottom: '1.25rem', fontFamily: 'var(--font-display)', fontWeight: 600 }}>Analyze New Document</h3>
      
      <div 
        className={`upload-container ${dragActive ? "drag-active" : ""}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          className="file-input" 
          onChange={handleChange}
        />
        
        <UploadCloud className="upload-icon" />
        <p className="upload-title">Drag & drop your file here</p>
        <p className="upload-subtitle">or click to browse local files</p>
        
        <div style={{ marginTop: '0.5rem' }}>
          <span className="upload-file-types">Supports PDF, DOCX, TXT, Images, etc. (Max 10MB)</span>
        </div>
      </div>

      {error && (
        <div style={{ 
          marginTop: '1.25rem', 
          padding: '1rem', 
          borderRadius: 'var(--radius-md)', 
          background: 'rgba(239, 68, 68, 0.1)', 
          border: '1px solid rgba(239, 68, 68, 0.25)', 
          color: '#f87171',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '0.9rem'
        }}>
          <AlertCircle size={20} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
