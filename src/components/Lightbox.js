import React, { useEffect, useRef, useState } from "react";
import "./gallery.css";

export default function Lightbox({
  image,
  onClose,
  onNext,
  onPrev,
  hasNext,
  hasPrev,
  onToggleFavorite, // ✅ added to props
}) {
  const overlayRef = useRef(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  // ✅ all hooks declared at the top level
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgErrored, setImgErrored] = useState(false);

  useEffect(() => {
    // focus the close button when opened
    closeRef.current?.focus();

    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (hasNext) onNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (hasPrev) onPrev();
      } else if (e.key === "Tab") {
        // basic focus trap: keep focus within the dialog
        const focusable = dialogRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, onNext, onPrev, hasNext, hasPrev]);

  useEffect(() => {
    function onFullChange() {
      const fs = !!document.fullscreenElement;
      setIsFullscreen(fs);
    }
    document.addEventListener("fullscreenchange", onFullChange);
    return () => document.removeEventListener("fullscreenchange", onFullChange);
  }, []);

  if (!image) return null;

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await overlayRef.current.requestFullscreen?.();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen?.();
        setIsFullscreen(false);
      }
    } catch (err) {
      console.warn("Fullscreen error", err);
    }
  };

  return (
    <div
      className="lightbox-overlay"
      onClick={onClose}
      ref={overlayRef}
      role="presentation"
    >
      <div
        className={`lightbox ${isFullscreen ? "fullscreen" : ""}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Photo viewer: ${image.name}`}
        ref={dialogRef}
      >
        <div className="lb-top">
          <button
            className="lb-close"
            onClick={onClose}
            aria-label="Close"
            ref={closeRef}
          >
            ✕
          </button>
          <div className="lb-actions">
            <button
              onClick={toggleFullscreen}
              aria-pressed={isFullscreen}
              title="Toggle fullscreen"
            >
              {isFullscreen ? "Exit Full" : "Full"}
            </button>
            <a
              className="lb-download"
              href={`${image.url}&dl=1`}
              target="_blank"
              rel="noreferrer"
              title="Open image in new tab"
            >
              Open
            </a>
            <button
              className={`fav ${image.isFavorite ? "on" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite?.(image.id);
              }}
              aria-pressed={image.isFavorite}
              aria-label={image.isFavorite ? "Unfavorite" : "Favorite"}
            >
              ★
            </button>
          </div>
        </div>

        <div className="lb-media">
          {!imgLoaded && !imgErrored && <div className="thumb-spinner large" />}
          {!imgErrored ? (
            <img
              src={image.url}
              alt={image.name}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgErrored(true)}
            />
          ) : (
            <div className="lb-placeholder">Image not available</div>
          )}
        </div>

        <div className="lb-info">
          <h2>{image.name}</h2>
          <div className="lb-meta">
            <div>
              {image.sizeFormatted} • {image.width}×{image.height}
            </div>
            <div>{new Date(image.date).toLocaleString()}</div>
            <div>Tags: {image.tags.join(", ")}</div>
          </div>
        </div>

        <div className="lb-nav">
          <button onClick={onPrev} disabled={!hasPrev} aria-label="Previous">
            ◀
          </button>
          <button onClick={onNext} disabled={!hasNext} aria-label="Next">
            ▶
          </button>
        </div>
      </div>
    </div>
  );
}
