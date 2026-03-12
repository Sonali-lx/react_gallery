import React, { useState, useMemo, useEffect } from 'react';
import imagesJson from '../data/images.json';
import ImageCard from './ImageCard';
import Lightbox from './Lightbox';
import AddImageModal from './AddImageModal';
import './gallery.css';

export default function Gallery({ view: propView, setView: propSetView }) {
  const initialData = imagesJson.data;
  const [query, setQuery] = useState('');
  const view = propView || 'all';
  const setView = propSetView || (() => {});
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [images, setImages] = useState(() => {
    try {
      const rawFavs = localStorage.getItem('picsarrt_favs');
      const favs = rawFavs ? JSON.parse(rawFavs) : [];
      const rawUploads = localStorage.getItem('picsarrt_uploads');
      const uploads = rawUploads ? JSON.parse(rawUploads) : [];
      const merged = [...initialData, ...uploads];
      return merged.map(img => ({ ...img, isFavorite: favs.includes(img.id) ? true : img.isFavorite }));
    } catch (e) {
      return initialData;
    }
  });

  // filters: date range and size (MB)
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sizeMinMB, setSizeMinMB] = useState('');
  const [sizeMaxMB, setSizeMaxMB] = useState('');

  useEffect(() => {
    // keep localStorage in sync whenever images favorites change
    const favIds = images.filter(i => i.isFavorite).map(i => i.id);
    try { localStorage.setItem('picsarrt_favs', JSON.stringify(favIds)); } catch(e) {}
    // persist uploaded images (those with isUploaded flag)
    try {
      const uploads = images.filter(i => i.isUploaded);
      localStorage.setItem('picsarrt_uploads', JSON.stringify(uploads));
    } catch (e) {}
  }, [images]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minBytes = sizeMinMB ? parseFloat(sizeMinMB) * 1024 * 1024 : null;
    const maxBytes = sizeMaxMB ? parseFloat(sizeMaxMB) * 1024 * 1024 : null;
    return images.filter(img => {
      if (view === 'favorites' && !img.isFavorite) return false;
      if (q && !img.name.toLowerCase().includes(q)) return false; // search by name only
      if (dateFrom) {
        const dFrom = new Date(dateFrom);
        if (new Date(img.date) < dFrom) return false;
      }
      if (dateTo) {
        const dTo = new Date(dateTo);
        // include the dateTo day fully
        dTo.setHours(23,59,59,999);
        if (new Date(img.date) > dTo) return false;
      }
      if (minBytes !== null && img.size < minBytes) return false;
      if (maxBytes !== null && img.size > maxBytes) return false;
      return true;
    });
  }, [images, query, view, dateFrom, dateTo, sizeMinMB, sizeMaxMB]);

  function openAt(index) {
    setSelectedIndex(index);
  }

  function closeLightbox() {
    setSelectedIndex(null);
  }

  function goNext() {
    setSelectedIndex((i) => (i === null ? null : Math.min(filtered.length - 1, i + 1)));
  }

  function goPrev() {
    setSelectedIndex((i) => (i === null ? null : Math.max(0, i - 1)));
  }

  function toggleFavorite(id) {
    setImages(prev => prev.map(img => img.id === id ? { ...img, isFavorite: !img.isFavorite } : img));
  }

  // ensure selectedIndex remains valid after filters or favorites change
  useEffect(() => {
    if (selectedIndex === null) return;
    const cur = filtered[selectedIndex];
    if (!cur) {
      // try to find by id
      const prevId = images[selectedIndex]?.id;
      if (!prevId) { setSelectedIndex(null); return; }
      const newIndex = filtered.findIndex(i => i.id === prevId);
      if (newIndex === -1) setSelectedIndex(null);
      else setSelectedIndex(newIndex);
    }
  }, [filtered, images, selectedIndex]);

  return (
    <div className="gallery-root">
      <AddImageModal
        onAdd={(img) => {
          // ensure unique id
          setImages(prev => {
            const maxId = prev.reduce((m, it) => Math.max(m, it.id || 0), 0);
            const withId = { ...img, id: (img.id || (maxId + 1)), isUploaded: true };
            return [withId, ...prev];
          });
        }}
      />
      <div className="gallery-controls">
        <input
          aria-label="Search images"
          placeholder="Search by name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="filter-row">
          <label>From <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} /></label>
          <label>To <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} /></label>
          <label>Min MB <input type="number" min="0" step="0.1" value={sizeMinMB} onChange={(e) => setSizeMinMB(e.target.value)} /></label>
          <label>Max MB <input type="number" min="0" step="0.1" value={sizeMaxMB} onChange={(e) => setSizeMaxMB(e.target.value)} /></label>
        </div>
        <div className="results-count">{filtered.length} images</div>
      </div>

      <div className="grid">
        {filtered.map((img, idx) => (
          <ImageCard
            key={img.id}
            image={img}
            onClick={() => openAt(idx)}
            onToggleFavorite={toggleFavorite}
          />
        ))}
      </div>

      {selectedIndex !== null && (
        <Lightbox
          image={filtered[selectedIndex]}
          onClose={closeLightbox}
          onNext={goNext}
          onPrev={goPrev}
          hasNext={selectedIndex < filtered.length - 1}
          hasPrev={selectedIndex > 0}
          onToggleFavorite={toggleFavorite}
        />
      )}
    </div>
  );
}
