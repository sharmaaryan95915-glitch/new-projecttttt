import { Component, Suspense, useEffect, useRef, useState, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react';

export type SceneProps = { active?: boolean; reducedMotion?: boolean };

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Hosts a lazily loaded three.js scene: paused when off-screen, still under
 * reduced-motion, and replaced by `fallback` without WebGL or on error.
 */
export function Lazy3D({
  scene: Scene,
  fallback,
  className = '',
  children,
}: {
  scene: LazyExoticComponent<ComponentType<SceneProps>>;
  fallback: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [webgl] = useState(hasWebGL);
  const [reduced] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`relative grid place-items-center ${className}`}>
      {children}
      {webgl ? (
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <div className="absolute inset-0">
              <Scene active={visible} reducedMotion={reduced} />
            </div>
          </Suspense>
        </SceneBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
