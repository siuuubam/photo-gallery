'use client';
import { useEffect, useState } from 'react';

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch('/api/photos')
      .then(res => res.json())
      .then(data => {
        setPhotos(data);
        setLoading(false);
      });
  }, []);

  const handleDownload = async (url, filename) => {
    const response = await fetch(url);
    const blob = await response.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename || 'file';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const handleDelete = async (public_id) => {
    if (!confirm('Are you sure you want to delete this?')) return;

    const res = await fetch('/api/delete', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ public_id }),
    });

    if (res.ok) {
      setPhotos(photos.filter(p => p.public_id !== public_id));
      setSelected(null);
    } else {
      alert('Failed to delete');
    }
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>;

  return (
    <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <img
  src="/logo.svg"
  alt="nErv"
  style={{ height: '60px', width: 'auto' }}
/>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
           <a
            href="/upload"
            style={{
              background: '#0070f3',
              color: 'white',
              padding: '0.7rem 1.4rem',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '0.95rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            ⬆ Upload
          </a>
          <a
            href="/admin"
            style={{
              background: '#7c3aed',
              color: 'white',
              padding: '0.7rem 1.4rem',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '0.95rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            👥 Users
          </a>
          <button
            onClick={async () => {
              await fetch('/api/auth/logout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ all: false }),
              });
              window.location.href = '/login';
            }}
            style={{
              background: '#ef4444',
              color: 'white',
              padding: '0.7rem 1.4rem',
              borderRadius: '8px',
              border: 'none',
              fontWeight: '600',
              fontSize: '0.95rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {photos.length === 0 && (
        <p>No media yet. Go to /upload to add some!</p>
      )}

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '1.5rem'
      }}>
        {photos.map(photo => {
          const filename = photo.public_id.split('/').pop();
          const isVideo = photo.resource_type === 'video';
          return (
            <div key={photo.public_id} style={{
              background: 'white',
              borderRadius: '10px',
              overflow: 'hidden',
              boxShadow: '0 2px 12px rgba(0,0,0,0.1)'
            }}>
              {isVideo ? (
                <video
                  src={photo.secure_url}
                  onClick={() => setSelected(photo)}
                  style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block', cursor: 'pointer' }}
                />
              ) : (
                <img
                  src={photo.secure_url}
                  alt={filename}
                  onClick={() => setSelected(photo)}
                  style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block', cursor: 'pointer' }}
                />
              )}
              <div style={{ padding: '1rem' }}>
                <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {isVideo ? '🎥 ' : '🖼 '}{filename}
                </p>
                <button
                  onClick={() => handleDownload(photo.secure_url, filename)}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    background: '#0070f3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    fontWeight: '600'
                  }}
                >
                  ⬇ Download
                </button>
                <button
                  onClick={() => handleDelete(photo.public_id)}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    background: '#ff4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    marginTop: '0.5rem'
                  }}
                >
                  🗑 Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{
            position: 'fixed',
            top: 0, left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0,0,0,0.9)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}
        >
          {selected.resource_type === 'video' ? (
            <video
              src={selected.secure_url}
              controls
              autoPlay
              onClick={e => e.stopPropagation()}
              style={{
                maxWidth: '90vw',
                maxHeight: '80vh',
                borderRadius: '8px'
              }}
            />
          ) : (
            <img
              src={selected.secure_url}
              alt=""
              onClick={e => e.stopPropagation()}
              style={{
                maxWidth: '90vw',
                maxHeight: '80vh',
                borderRadius: '8px',
                objectFit: 'contain'
              }}
            />
          )}
          <div style={{
            display: 'flex',
            gap: '1rem',
            marginTop: '1.5rem',
            flexWrap: 'wrap',
            justifyContent: 'center'
          }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDownload(selected.secure_url, selected.public_id.split('/').pop());
              }}
              style={{
                padding: '0.7rem 1.5rem',
                background: '#0070f3',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600'
              }}
            >
              ⬇ Download
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(selected.public_id);
              }}
              style={{
                padding: '0.7rem 1.5rem',
                background: '#ff4444',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600'
              }}
            >
              🗑 Delete
            </button>
            <button
              onClick={() => setSelected(null)}
              style={{
                padding: '0.7rem 1.5rem',
                background: 'rgba(255,255,255,0.15)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600'
              }}
            >
              ✕ Close
            </button>
          </div>
        </div>
      )}

    </main>
  );
}