import { useState } from 'react';
import type { VideoSource } from '../../config/portal';

/**
 * Decorative, muted background video with a readability overlay.
 * Falls back to a static navy backdrop (or poster) when no source is
 * configured or the video fails to load — the page stays fully usable.
 */
export function BackgroundVideo({ source, overlay = 'strong' }: { source: VideoSource; overlay?: 'strong' | 'soft' }) {
  const [failed, setFailed] = useState(false);
  const hasVideo = !!source.src && !failed;
  const poster = source.poster || undefined;

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Fallback backdrop — always present underneath */}
      <div className="absolute inset-0 bg-navy-950" />
      {poster && <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      {!poster && (
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(46,198,238,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(46,198,238,0.10) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse at 70% 30%, black 20%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 70% 30%, black 20%, transparent 75%)',
          }}
        />
      )}
      {hasVideo && (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={source.src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          onError={() => setFailed(true)}
        />
      )}
      <div className={`absolute inset-0 ${overlay === 'strong' ? 'bg-navy-950/70' : 'bg-navy-950/50'}`} />
    </div>
  );
}
