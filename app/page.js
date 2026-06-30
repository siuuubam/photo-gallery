```javascript
'use client';
import { useEffect, useState } from 'react';

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/photos')
      .then(res => res.json())
      .then(data => {
        setPhotos(data);
        setLoading(false);
      });
  }, []);

  const handleDownload = async (url, filename) => {
    const response = await fetch(url);     complete code iin page.js
    const blob = await response.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename || 'photo.jpg';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  if (loading) return <p style={{ padding: '2rem' }}>Loading photos...</p>;

  
return (
    <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <h1 style={{ fontSize: '2rem', margin: 0 }}>📷 nErv</h1>
        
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
          ⬆ Upload Photos
        </a>
      </div>

      {photos.length === 0 && (






        <p>No photos yet. Go to /upload to add some!</p>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '1.5rem'
      }}>
        {photos.map(photo => {
          const filename = photo.public_id.split('/').pop();
          return (
            <div key={photo.public_id} style={{
              background: 'white',
              borderRadius: '10px',
              overflow: 'hidden',
              boxShadow: '0 2px 12px rgba(0,0,0,0.1)'
            }}>
              <img
                src={photo.secure_url}
                alt={filename}
                style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block' }}
              />
              <div style={{ padding: '1rem' }}>
                <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {filename}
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
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
```