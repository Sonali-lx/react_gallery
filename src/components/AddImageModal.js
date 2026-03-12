import React, { useState } from 'react';
import './gallery.css';

function getImageSizeFromUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = reject;
    img.src = url;
  });
}

export default function AddImageModal({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function addByUrl() {
    setError('');
    if (!url) return setError('Enter an image URL');
    setLoading(true);
    try {
      const dims = await getImageSizeFromUrl(url);
      const img = {
        name: `Added - ${new Date().toISOString().slice(0,10)}`,
        url: url,
        thumbnailUrl: `${url}?w=400`,
        size: 0,
        sizeFormatted: '0.00 MB',
        width: dims.width,
        height: dims.height,
        date: new Date().toISOString(),
        uploadDate: new Date().toISOString(),
        mimeType: 'image/*',
        isFavorite: false,
      };
      onAdd(img);
      setOpen(false);
      setUrl('');
    } catch (e) {
      setError('Could not load image from URL');
    } finally { setLoading(false); }
  }

  function addByFile() {
    if (!file) return setError('Choose a file first');
    setLoading(true); setError('');
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      const imgEl = new window.Image();
      imgEl.onload = () => {
        const img = {
          name: file.name,
          url: dataUrl,
          thumbnailUrl: dataUrl,
          size: file.size,
          sizeFormatted: `${(file.size/1024/1024).toFixed(2)} MB`,
          width: imgEl.naturalWidth,
          height: imgEl.naturalHeight,
          date: new Date().toISOString(),
          uploadDate: new Date().toISOString(),
          mimeType: file.type || 'image/*',
          isFavorite: false,
        };
        onAdd(img);
        setOpen(false);
        setFile(null);
        setLoading(false);
      };
      imgEl.onerror = () => { setError('Invalid image file'); setLoading(false); };
      imgEl.src = dataUrl;
    };
    reader.onerror = () => { setError('Could not read file'); setLoading(false); };
    reader.readAsDataURL(file);
  }

  return (
    <div className="add-image-root">
      <button onClick={() => setOpen(true)} className="add-image-btn">+ Add Image</button>
      {open && (
        <div className="add-modal" role="dialog" aria-modal="true">
          <div className="add-modal-content">
            <h3>Add Image</h3>
            <div>
              <label>Image URL</label>
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
              <button onClick={addByUrl} disabled={loading}>{loading ? 'Adding...' : 'Add from URL'}</button>
            </div>
            <div>
              <label>Upload file</label>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
              <button onClick={addByFile} disabled={loading}>{loading ? 'Adding...' : 'Upload'}</button>
            </div>
            {error && <div className="add-error">{error}</div>}
            <div style={{marginTop:12}}>
              <button onClick={() => setOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
