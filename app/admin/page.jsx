'use client';
import { useEffect, useState } from 'react';

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/users')
      .then(res => res.json())
      .then(data => {
        setUsers(data.users || []);
        setSessions(data.sessions || []);
        setLoading(false);
      });
  }, []);

  const handleBlock = async (email, block) => {
    await fetch('/api/admin/block', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, block }),
    });
    setUsers(users.map(u =>
      u.email === email ? { ...u, is_blocked: block } : u
    ));
  };

  const handleLogoutAll = async () => {
    if (!confirm('Log out ALL devices from nErv?')) return;
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ all: true }),
    });
    window.location.href = '/login';
  };

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>;

  return (
    <main style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <a href="/" style={{ color: '#0070f3', textDecoration: 'none', fontSize: '0.9rem' }}>← Back to gallery</a>
          <h1 style={{ fontSize: '1.8rem', margin: '0.5rem 0 0' }}>👥 Users</h1>
        </div>
        <button
          onClick={handleLogoutAll}
          style={{
            background: '#ef4444',
            color: 'white',
            padding: '0.7rem 1.4rem',
            borderRadius: '8px',
            border: 'none',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          🚪 Logout All Devices
        </button>
      </div>

      {/* Users table */}
      <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
        All Users ({users.length})
      </h2>

      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          background: 'white',
          borderRadius: '10px',
          overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
        }}>
          <thead>
            <tr style={{ background: '#f8f8f8' }}>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: '#666' }}>Email</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: '#666' }}>Joined</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: '#666' }}>Status</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: '#666' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, i) => (
              <tr key={user.id} style={{ borderTop: i > 0 ? '1px solid #f0f0f0' : 'none' }}>
                <td style={{ padding: '1rem', fontWeight: '500' }}>{user.email}</td>
                <td style={{ padding: '1rem', color: '#666', fontSize: '0.9rem' }}>
                  {new Date(user.created_at).toLocaleDateString()}
                </td>
                <td style={{ padding: '1rem' }}>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '999px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    background: user.is_blocked ? '#fee2e2' : '#dcfce7',
                    color: user.is_blocked ? '#dc2626' : '#16a34a'
                  }}>
                    {user.is_blocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>
                  <button
                    onClick={() => handleBlock(user.email, !user.is_blocked)}
                    style={{
                      padding: '0.4rem 0.9rem',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '0.85rem',
                      background: user.is_blocked ? '#0070f3' : '#ef4444',
                      color: 'white'
                    }}
                  >
                    {user.is_blocked ? 'Unblock' : 'Block'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Active Sessions */}
      <h2 style={{ fontSize: '1.2rem', margin: '2rem 0 1rem' }}>
        Active Sessions ({sessions.length})
      </h2>

      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          background: 'white',
          borderRadius: '10px',
          overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
        }}>
          <thead>
            <tr style={{ background: '#f8f8f8' }}>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: '#666' }}>Email</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: '#666' }}>Device</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: '#666' }}>Login Time</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.85rem', color: '#666' }}>Expires</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session, i) => (
              <tr key={session.id} style={{ borderTop: i > 0 ? '1px solid #f0f0f0' : 'none' }}>
                <td style={{ padding: '1rem', fontWeight: '500' }}>{session.email}</td>
                <td style={{ padding: '1rem', color: '#666', fontSize: '0.8rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {session.device || 'Unknown'}
                </td>
                <td style={{ padding: '1rem', color: '#666', fontSize: '0.9rem' }}>
                  {new Date(session.created_at).toLocaleString()}
                </td>
                <td style={{ padding: '1rem', color: '#666', fontSize: '0.9rem' }}>
                  {new Date(session.expires_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}