import React, { useState } from 'react';
import { Sparkles, User, Mail, Lock, AlertCircle } from 'lucide-react';

const Login = ({ onAuthSuccess }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const url = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister ? { name, email, password } : { email, password };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      // Save token in localStorage
      localStorage.setItem('token', data.token);
      
      // Pass data to App state
      onAuthSuccess(data.user, data.token);
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        
        {/* Logo and title */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div className="logo-icon" style={{ width: '50px', height: '50px', fontSize: '1.5rem', marginBottom: '0.75rem' }}>✨</div>
          <h2 className="auth-title">Resume<span style={{ color: 'var(--accent-purple)' }}>AI</span></h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>ATS Optimizer & Career Suite</p>
        </div>

        <h3 style={{ 
          fontSize: '1.2rem', 
          fontFamily: 'var(--font-display)', 
          textAlign: 'center', 
          marginBottom: '1.25rem',
          fontWeight: 600
        }}>
          {isRegister ? 'Create Your Account' : 'Welcome Back'}
        </h3>

        <form onSubmit={handleSubmit}>
          
          {isRegister && (
            <div className="auth-form-group">
              <label>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="auth-input" 
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="auth-form-group">
            <label>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
              <input 
                type="email" 
                className="auth-input" 
                style={{ paddingLeft: '2.5rem' }}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-form-group" style={{ marginBottom: '1.75rem' }}>
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                className="auth-input" 
                style={{ paddingLeft: '2.5rem' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && (
            <div style={{ 
              marginBottom: '1.25rem', 
              padding: '0.8rem 1rem', 
              borderRadius: 'var(--radius-md)', 
              background: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid rgba(239, 68, 68, 0.25)', 
              color: '#f87171',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.85rem'
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ width: '100%', padding: '0.85rem' }}
            disabled={loading}
          >
            {loading ? (
              <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></div>
            ) : (
              <>
                <Sparkles size={16} /> {isRegister ? 'Sign Up' : 'Sign In'}
              </>
            )}
          </button>

        </form>

        <p className="auth-toggle-link">
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <span onClick={() => {
            setIsRegister(!isRegister);
            setError(null);
          }}>
            {isRegister ? 'Sign In' : 'Sign Up'}
          </span>
        </p>

      </div>
    </div>
  );
};

export default Login;
