import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ZoomIn, ZoomOut, X } from "lucide-react";
export default function Zoom({ src, alt, className = "", shop = false }) {
  const dialog = useRef(null),
    viewport = useRef(null);
  const [level, setLevel] = useState(1);
  function zoom(to) {
    const v = viewport.current;
    const x = (v.scrollLeft + v.clientWidth / 2) / level,
      y = (v.scrollTop + v.clientHeight / 2) / level;
    setLevel(to);
    requestAnimationFrame(() =>
      v.scrollTo(x * to - v.clientWidth / 2, y * to - v.clientHeight / 2),
    );
  }
  return (
    <>
      <button
        type="button"
        className={"photo-open " + (shop ? "shop-photo" : "")}
        aria-label={"Enlarge " + alt}
        onClick={() => dialog.current.showModal()}
      >
        <img className={className} src={src} alt={alt} loading="lazy" />
        <span>
          <ZoomIn size={17} />
        </span>
      </button>
      {createPortal(
        <dialog
          ref={dialog}
          className="viewer"
          aria-label={alt}
          onClose={() => setLevel(1)}
        >
          <div ref={viewport} className="viewport">
            <img
              src={src}
              loading="lazy"
              alt={alt}
              style={{ width: level * 100 + "%", height: level * 100 + "%" }}
            />
          </div>
          <div className="zoom-controls">
            <button
              type="button"
              aria-label="Zoom out"
              disabled={level <= 1}
              onClick={() => zoom(level - 0.5)}
            >
              <ZoomOut />
            </button>
            <button
              type="button"
              aria-label="Reset zoom"
              onClick={() => zoom(1)}
            >
              {level * 100}%
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={level >= 4}
              onClick={() => zoom(level + 0.5)}
            >
              <ZoomIn />
            </button>
            <button
              type="button"
              aria-label="Close photo"
              onClick={() => dialog.current.close()}
            >
              <X />
            </button>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
