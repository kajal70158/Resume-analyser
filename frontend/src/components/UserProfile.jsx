import React, { useState } from 'react';
import { User, Mail, Calendar, LogOut, Award, BarChart, CheckCircle2, Edit2, Save, X, Camera, AlertCircle } from 'lucide-react';

const UserProfile = ({ user, resumes, onLogout, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [avatar, setAvatar] = useState(user.avatar || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const totalUploads = resumes.length;
  
  const averageScore = totalUploads > 0 
    ? Math.round(resumes.reduce((acc, cur) => acc + cur.score, 0) / totalUploads) 
    : 0;

  const highestScore = totalUploads > 0 
    ? Math.max(...resumes.map(r => r.score)) 
    : 0;

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
      });
    } catch (e) {
      return dateString;
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (limit to 2MB for avatar payload ease)
      if (file.size > 2 * 1024 * 1024) {
        setError('Profile picture must be under 2MB.');
        return;
      }

      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result); // Base64 data URL
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Name and Email cannot be empty.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ name, email, avatar }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update profile info');
      }

      // Propagate profile details update back to parent state
      onUpdateProfile(data);
      setSuccess(true);
      setIsEditing(false);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred while saving profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setName(user.name || '');
    setEmail(user.email || '');
    setAvatar(user.avatar || '');
    setError(null);
    setIsEditing(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Profile Header Block */}
      <div className="glass-card profile-header-panel" style={{ position: 'relative' }}>
        
        {/* Avatar Area with Image Upload trigger in editing mode */}
        <div style={{ position: 'relative' }}>
          {avatar ? (
            <img 
              src={avatar} 
              alt={user.name} 
              style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid rgba(139, 92, 246, 0.4)',
                boxShadow: 'var(--shadow-neon)'
              }}
            />
          ) : (
            <div className="profile-avatar-large">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
          )}
          
          {isEditing && (
            <label style={{
              position: 'absolute',
              bottom: '0',
              right: '0',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--accent-purple)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              border: '2px solid var(--bg-card)',
              color: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              transition: 'var(--transition-fast)'
            }} title="Upload profile picture">
              <Camera size={14} />
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageChange} 
                style={{ display: 'none' }} 
              />
            </label>
          )}
        </div>

        {/* Info panel */}
        <div style={{ flex: 1 }}>
          {isEditing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '300px' }}>
              <div className="auth-form-group" style={{ marginBottom: 0 }}>
                <label>Name</label>
                <input 
                  type="text" 
                  className="auth-input" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  style={{ padding: '0.5rem 0.75rem' }}
                />
              </div>
              <div className="auth-form-group" style={{ marginBottom: 0 }}>
                <label>Email</label>
                <input 
                  type="email" 
                  className="auth-input" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ padding: '0.5rem 0.75rem' }}
                />
              </div>
            </div>
          ) : (
            <>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                {user.name}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.25rem' }}>
                <Mail size={14} /> {user.email}
              </p>
            </>
          )}
          
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.4rem' }}>
            <Calendar size={14} /> Member since {formatDate(user.createdAt)}
          </p>
        </div>

        {/* Action Button on Top Right */}
        <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}>
          {isEditing ? (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn-secondary" onClick={handleCancel} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} disabled={loading}>
                <X size={14} /> Cancel
              </button>
              <button className="btn-primary" onClick={handleSave} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} disabled={loading}>
                {loading ? (
                  <div className="spinner" style={{ width: '12px', height: '12px', borderWidth: '2px' }}></div>
                ) : (
                  <>
                    <Save size={14} /> Save
                  </>
                )}
              </button>
            </div>
          ) : (
            <button className="btn-secondary" onClick={() => setIsEditing(true)} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', gap: '0.4rem' }}>
              <Edit2 size={14} /> Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Status Notifications */}
      {error && (
        <div className="glass-card" style={{ 
          borderColor: 'rgba(239, 68, 68, 0.25)', 
          background: 'rgba(239, 68, 68, 0.05)',
          color: '#f87171',
          padding: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.85rem'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="glass-card" style={{ 
          borderColor: 'rgba(16, 185, 129, 0.25)', 
          background: 'rgba(16, 185, 129, 0.05)',
          color: '#34d399',
          padding: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.85rem'
        }}>
          <CheckCircle2 size={18} />
          <span>Profile changes saved successfully!</span>
        </div>
      )}

      {/* Main Stats and Overview Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
        
        {/* Actions panel */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', marginBottom: '1.25rem' }}>Account Controls</h3>
          
          <button 
            className="btn-secondary" 
            onClick={onLogout}
            style={{ 
              color: 'var(--accent-red)', 
              borderColor: 'rgba(239, 68, 68, 0.15)',
              justifyContent: 'center',
              width: '100%'
            }}
          >
            <LogOut size={16} /> Sign Out Account
          </button>
        </div>

        {/* Stats breakdown */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', marginBottom: '1.5rem', fontWeight: 600 }}>
            Activity Overview
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
            
            <div className="glass-card" style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.02)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-purple)', marginBottom: '0.5rem' }}>
                <BarChart size={18} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Total Resumes</span>
              </div>
              <h3 style={{ fontSize: '2rem', fontWeight: 800 }}>{totalUploads}</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Uploaded files parsed</p>
            </div>

            <div className="glass-card" style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.02)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
                <Award size={18} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Highest Score</span>
              </div>
              <h3 style={{ fontSize: '2rem', fontWeight: 800 }}>{highestScore}%</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Best ATS compatibility</p>
            </div>

            <div className="glass-card" style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.02)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-green)', marginBottom: '0.5rem' }}>
                <CheckCircle2 size={18} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Average Score</span>
              </div>
              <h3 style={{ fontSize: '2rem', fontWeight: 800 }}>{averageScore}%</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Overall archive average</p>
            </div>

          </div>

          <div style={{ 
            marginTop: '2rem', 
            padding: '1rem', 
            background: 'rgba(139, 92, 246, 0.03)', 
            border: '1px solid rgba(139, 92, 246, 0.1)', 
            borderRadius: 'var(--radius-md)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.5
          }}>
            🌟 <strong>Security Notice:</strong> All upload analyses are fully isolated and bound to your encrypted credentials. Recruiter dashboards can only view results that you explicitly choose to share.
          </div>
        </div>

      </div>

    </div>
  );
};

export default UserProfile;
