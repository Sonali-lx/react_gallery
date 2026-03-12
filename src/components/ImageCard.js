import React from 'react';

export default function ImageCard({ image, onClick, onToggleFavorite }) {
  const [loaded, setLoaded] = React.useState(false);
  const [errored, setErrored] = React.useState(false);

  function onKey(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  }

  function onFavClick(e) {
    e.stopPropagation();
    onToggleFavorite?.(image.id);
  }

  return (
    <div
      className="image-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={onKey}
      aria-label={`Open ${image.name}`}
    >
      <div className="thumb-wrap">
        {!loaded && !errored && <div className="thumb-spinner" />}
        <img
          src={errored ? 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240"><rect width="100%" height="100%" fill="%230b2038"/><text x="50%" y="50%" fill="%23fff" font-size="16" text-anchor="middle" dy=".3em">Image unavailable</text></svg>' : image.thumbnailUrl}
          alt={image.name}
          loading="lazy"
          className={`thumb ${loaded ? 'loaded' : 'loading'}`}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
        />
      </div>
      <div className="meta">
        <div className="title">{image.name}</div>
        <div className="tags">{image.tags.slice(0,3).join(', ')}</div>
      </div>
      <button className={`fav ${image.isFavorite ? 'on' : ''}`} onClick={onFavClick} aria-pressed={image.isFavorite} aria-label={image.isFavorite ? 'Unfavorite' : 'Favorite'}>
        ★
      </button>
    </div>
  );
}
