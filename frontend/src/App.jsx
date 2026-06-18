import React, { useState, useEffect } from 'react';
import { Sparkles, LayoutDashboard, History, Upload, User, AlertCircle, LogOut } from 'lucide-react';
import Dashboard from './components/Dashboard';
import FileUpload from './components/FileUpload';
import HistoryList from './components/HistoryList';
import AnalysisReport from './components/AnalysisReport';
import JobMatcher from './components/JobMatcher';
import Login from './components/Login';
import UserProfile from './components/UserProfile';

function App() {
  const [view, setView] = useState('dashboard'); // 'dashboard', 'upload', 'history', 'report', 'match', 'profile'
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Authentication State
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [authLoading, setAuthLoading] = useState(true);

  // 1. Visit Notification Trigger (called once per app load)
  useEffect(() => {
    const notifyVisit = async () => {
      try {
        await fetch('/api/tracking/visit', { method: 'POST' });
        console.log('📡 Site visit tracked successfully.');
      } catch (err) {
        console.error('Failed to notify visit tracking:', err);
      }
    };
    notifyVisit();
  }, []);

  // 2. Validate session on mount
  useEffect(() => {
    if (token) {
      fetchUserProfile();
    } else {
      setAuthLoading(false);
    }
  }, [token]);

  // 3. Fetch resumes when authenticated user loads
  useEffect(() => {
    if (user) {
      fetchResumes();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/auth/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Session expired');
      }

      const data = await response.json();
      setUser(data);
      setView('dashboard');
    } catch (err) {
      console.warn('Session invalid, clearing authentication token.');
      handleLogout();
    } finally {
      setAuthLoading(false);
    }
  };

  const fetchResumes = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/resumes', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to retrieve resume history');
      }
      const data = await response.json();
      setResumes(data);
    } catch (err) {
      console.error(err);
      setError('Could not sync data history. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (userData, userToken) => {
    setToken(userToken);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setResumes([]);
    setSelectedResumeId(null);
    setView('dashboard');
  };

  const handleUploadSuccess = (newResume) => {
    setResumes(prev => [newResume, ...prev]);
    setSelectedResumeId(newResume._id);
    setView('report');
  };

  const handleDeleteResume = async (id) => {
    try {
      const response = await fetch(`/api/resumes/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete resume entry');
      }

      setResumes(prev => prev.filter(r => r._id !== id));
      
      if (selectedResumeId === id) {
        setSelectedResumeId(null);
        setView('dashboard');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting resume analysis report.');
    }
  };

  const getSelectedResume = () => {
    return resumes.find(r => r._id === selectedResumeId);
  };

  const renderActiveView = () => {
    if (loading && resumes.length === 0) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div className="spinner"></div>
        </div>
      );
    }

    switch (view) {
      case 'dashboard':
        return (
          <Dashboard 
            resumes={resumes} 
            onSelectResume={(id) => {
              setSelectedResumeId(id);
              setView('report');
            }}
            onDeleteResume={handleDeleteResume}
            onNavigateToUpload={() => setView('upload')}
          />
        );
      case 'upload':
        return (
          <FileUpload onUploadSuccess={handleUploadSuccess} />
        );
      case 'history':
        return (
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 600 }}>Analysis Archive</h3>
            <HistoryList 
              resumes={resumes} 
              onSelectResume={(id) => {
                setSelectedResumeId(id);
                setView('report');
              }}
              onDeleteResume={handleDeleteResume}
            />
          </div>
        );
      case 'report':
        const selectedResume = getSelectedResume();
        return selectedResume ? (
          <AnalysisReport 
            resume={selectedResume}
            onBack={() => setView('dashboard')}
            onDelete={handleDeleteResume}
            onMatchJob={() => setView('match')}
          />
        ) : (
          <div className="glass-card empty-state">
            <p>Select a resume to view its report.</p>
            <button className="btn-primary" onClick={() => setView('dashboard')}>Return to Dashboard</button>
          </div>
        );
      case 'match':
        const matchResume = getSelectedResume();
        return matchResume ? (
          <JobMatcher 
            resume={matchResume}
            onBack={() => setView('report')}
          />
        ) : (
          <div className="glass-card empty-state">
            <p>Select a resume to align with a job description.</p>
            <button className="btn-primary" onClick={() => setView('dashboard')}>Return to Dashboard</button>
          </div>
        );
      case 'profile':
        return (
          <UserProfile 
            user={user} 
            resumes={resumes} 
            onLogout={handleLogout} 
            onUpdateProfile={(updatedUser) => setUser(updatedUser)}
          />
        );
      default:
        setView('dashboard');
        return null;
    }
  };

  // Loading screen for validating current token
  if (authLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <div className="spinner"></div>
        <div className="pulse-text" style={{ fontSize: '0.9rem' }}>Securing credential pathways...</div>
      </div>
    );
  }

  // Enforce Login/Registration if user is not authenticated
  if (!user) {
    return <Login onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="app-container">
      {/* Navigation Bar */}
      <header className="navbar">
        <a href="#" className="logo-container" onClick={() => setView('dashboard')}>
          <div className="logo-icon">✨</div>
          <span className="logo-text">Resume<span style={{ color: 'var(--accent-purple)' }}>AI</span></span>
        </a>

        <nav className="nav-links">
          <button 
            className={`nav-btn ${view === 'dashboard' ? 'active' : ''}`}
            onClick={() => setView('dashboard')}
          >
            <LayoutDashboard size={16} /> Dashboard
          </button>
          <button 
            className={`nav-btn ${view === 'upload' ? 'active' : ''}`}
            onClick={() => setView('upload')}
          >
            <Upload size={16} /> Upload & Scan
          </button>
          <button 
            className={`nav-btn ${view === 'history' ? 'active' : ''}`}
            onClick={() => setView('history')}
          >
            <History size={16} /> History
          </button>
          <button 
            className={`nav-btn ${view === 'profile' ? 'active' : ''}`}
            onClick={() => setView('profile')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingRight: '1rem' }}
          >
            {user.avatar ? (
              <img 
                src={user.avatar} 
                alt={user.name} 
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '1px solid rgba(255,255,255,0.2)'
                }}
              />
            ) : (
              <User size={16} />
            )}
            <span>Profile</span>
          </button>
        </nav>
      </header>

      {/* Main Page Area */}
      <main className="main-content">
        {error && (
          <div className="glass-card" style={{ 
            borderColor: 'rgba(239, 68, 68, 0.25)', 
            background: 'rgba(239, 68, 68, 0.05)',
            color: '#f87171',
            padding: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem',
            fontSize: '0.9rem'
          }}>
            <AlertCircle size={20} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {renderActiveView()}
      </main>
    </div>
  );
}

export default App;
