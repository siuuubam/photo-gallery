'use client';
import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/auth/send-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();

    if (res.ok) {
      setSent(true);
    } else {
      setError(data.error || 'Something went wrong');
    }

    setLoading(false);
  };

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f5f5f5',
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '2.5rem',
        maxWidth: '400px',
        width: '100%',
        boxShadow: '0 4px 24px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>📷 nErv</h1>
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          Enter your email to get a login link
        </p>

        {sent ? (
          <div style={{
            background: '#f0fdf4',
            border: '1px solid #86efac',
            borderRadius: '8px',
            padding: '1.5rem',
            textAlign: 'center'
          }}>
            <p style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📧</p>
            <p style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Check your email!</p>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              We sent a login link to <strong>{email}</strong>.
              It expires in 15 minutes.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid #ddd',
                fontSize: '1rem',
                marginBottom: '1rem',
                boxSizing: 'border-box'
              }}
            />

            {error && (
              <p style={{
                color: '#ef4444',
                marginBottom: '1rem',
                fontSize: '0.9rem'
              }}>
                {error === 'Access denied' ? '🚫 Your access has been denied.' : error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.75rem',
                background: loading ? '#aaa' : '#0070f3',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Sending...' : 'Send Login Link'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}