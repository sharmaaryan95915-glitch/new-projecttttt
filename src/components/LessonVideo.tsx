import type { TrainingLesson } from '../config/portal';
import { Icon } from './ui/Icon';

function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url, window.location.origin);
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v') ?? u.pathname.split('/').pop();
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (u.hostname === 'youtu.be') return `https://www.youtube-nocookie.com/embed${u.pathname}`;
    if (u.hostname.includes('vimeo.com')) {
      const id = u.pathname.split('/').filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

/** Renders a lesson's video (file, direct URL or YouTube/Vimeo embed), or an empty placeholder slot. */
export function LessonVideo({ lesson }: { lesson: TrainingLesson }) {
  const file = lesson.videoFile && !/^(https?:)?\//.test(lesson.videoFile) ? `/${lesson.videoFile.replace(/^\.\//, '')}` : lesson.videoFile;
  const src = file || lesson.videoUrl;
  if (!src) {
    return (
      <div className="relative grid aspect-video place-items-center overflow-hidden rounded-xl bg-ink-deep text-center">
        <div
          className="absolute inset-0 opacity-30"
          style={{ backgroundImage: 'linear-gradient(rgba(46,198,238,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(46,198,238,0.12) 1px, transparent 1px)', backgroundSize: '32px 32px' }}
          aria-hidden="true"
        />
        <div className="relative px-6">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-white/20 text-white/70">
            <Icon name="play" size={18} />
          </span>
          <p className="mt-3 text-sm font-medium text-white/80">Video coming soon</p>
          <p className="mt-1 text-xs text-white/45">Training video will be added by the Pay&Serve team.</p>
        </div>
      </div>
    );
  }
  const embed = toEmbedUrl(src);
  if (embed) {
    return (
      <iframe
        src={embed}
        title={lesson.title}
        className="aspect-video w-full rounded-xl bg-ink-deep"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  }
  return (
    <video className="aspect-video w-full rounded-xl bg-ink-deep" src={src} controls playsInline preload="metadata">
      Your browser does not support embedded video.
    </video>
  );
}
