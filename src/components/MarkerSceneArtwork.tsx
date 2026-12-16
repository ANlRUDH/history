import { useEffect, useState } from 'react';
import type { MapMarker, MapRoute } from '../types';
import { assetUrl } from '../utils/assetUrl';

export function MarkerSceneArtwork({ marker }: { marker: MapMarker }) {
  const src = assetUrl(marker.artImage ?? `/markers/${marker.id}.jpg`);
  const [isPortrait, setIsPortrait] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setIsPortrait(false);
    setFailed(false);
  }, [src]);

  return (
    <div className={`spotlight-media-frame ${isPortrait ? 'is-portrait' : ''}`}>
      {!failed ? (
        <img
          key={src}
          src={src}
          alt={marker.label}
          className="spotlight-photo"
          loading="eager"
          onLoad={(e) => {
            const el = e.currentTarget;
            if (el.naturalWidth > 0 && el.naturalHeight > 0) {
              setIsPortrait(el.naturalHeight > el.naturalWidth * 0.92);
            }
          }}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="spotlight-fallback-plate">
          <span>🏛️</span>
          <strong>{marker.label}</strong>
          {marker.sublabel && <small>{marker.sublabel}</small>}
        </div>
      )}
    </div>
  );
}

export function RouteSceneArtwork({ route }: { route: MapRoute }) {
  const src = assetUrl(`/routes/${route.id}.jpg`);
  const [isPortrait, setIsPortrait] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setIsPortrait(false);
    setFailed(false);
  }, [src]);

  return (
    <div className={`spotlight-media-frame route-media ${isPortrait ? 'is-portrait' : ''}`}>
      {!failed ? (
        <img
          key={src}
          src={src}
          alt={route.label}
          className="spotlight-photo"
          loading="eager"
          onLoad={(e) => {
            const el = e.currentTarget;
            if (el.naturalWidth > 0 && el.naturalHeight > 0) {
              setIsPortrait(el.naturalHeight > el.naturalWidth * 0.92);
            }
          }}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="spotlight-fallback-plate">
          <span>🧭</span>
          <strong>{route.label}</strong>
        </div>
      )}
    </div>
  );
}
