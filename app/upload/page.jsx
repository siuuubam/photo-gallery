'use client';
import { useState } from 'react';

export default function UploadPage() {
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visibility, setVisibility] = useState('private');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (files.length === 0) return alert('Please select at least one photo.');

    setUploading(true);
    setProgress(0);

    let uploaded = 0;

    for (const file of files) {
      setStatus(`Uploading ${file.name}...`);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('visibility', visibility);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        setStatus(`Failed to upload ${file.name}`);
        continue;
      }

      uploaded++;
      setProgress(Math.round((uploaded / files.length) * 100));
    }

    setUploading(false);
    setStatus(`✅ Done! ${uploaded} of ${files.length} photo(s) uploaded.`);
    setFiles([]);
    setVisibility('private');
    e.target.reset();
  };

  return (
    <main style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '1.5rem' }}>Upload Photos</h1>

      <form onSubmit={handleUpload}>
        <input
          type="file"
          multiple
          accept="image/*,video/*"
          onChange={e => setFiles(Array.from(e.target.files))}
          style={{ display: 'block', marginBottom: '1rem' }}
        />

        {files.length > 0 && (
          <p style={{ marginBottom: '1rem', color: '#555' }}>
            {files.length} file(s) selected
          </p>
        )}

        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.9rem' }}>
            Who can see this?
          </p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setVisibility('private')}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: '6px',
                border: visibility === 'private' ? '2px solid #0070f3' : '2px solid #ddd',
                background: visibility === 'private' ? '#eaf3ff' : 'white',
                fontWeight: visibility === 'private' ? '700' : '500',
                cursor: 'pointer',
              }}
            >
              🔒 Private
            </button>
            <button
              type="button"
              onClick={() => setVisibility('public')}
              style={{
                flex: 1,
                padding: '0.6rem',
                borderRadius: '6px',
                border: visibility === 'public' ? '2px solid #0070f3' : '2px solid #ddd',
                background: visibility === 'public' ? '#eaf3ff' : 'white',
                fontWeight: visibility === 'public' ? '700' : '500',
                cursor: 'pointer',
              }}
            >
              🌍 Public
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading}
          style={{
            width: '100%',
            padding: '0.7rem 1.5rem',
            background: uploading ? '#aaaaaa' : '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: uploading ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            fontWeight: '600'
          }}
        >
          {uploading ? `Uploading... ${progress}%` : 'Upload'}
        </button>
      </form>

      {status && (
        <p style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0f0f0', borderRadius: '6px' }}>
          {status}
        </p>
      )}

      <p style={{ marginTop: '2rem', color: '#888', fontSize: '0.85rem' }}>
        <a href="/" style={{ color: '#a6f300' }}>← Back to gallery</a>
      </p>
    </main>
  );
}