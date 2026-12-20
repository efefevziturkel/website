import { useEffect, type RefObject } from 'react';

/** How long the animation trails the scroll (ms); higher = calmer, also after a fast flick */
const TRAIL = 260;

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/**
 * Calls onChange with an eased 0..1 as the element travels up the screen.
 * Starts when its top reaches `from`, ends when its bottom reaches `to` (shares of the screen height).
 * Never runs with reduced motion: the CSS default must be the finished state.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  { from, to, enabled = true, key }: { from: number; to: number; enabled?: boolean; key: string },
  onChange: (el: HTMLElement, progress: number) => void
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let visible = false;
    let smooth = -1;
    let before = 0;

    const target = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Text near the very end of the page cannot scroll any higher: finish it there
      if (window.scrollY + vh >= document.documentElement.scrollHeight - 4) return 1;
      return clamp01((vh * from - r.top) / (vh * (from - to) + r.height));
    };

    const frame = (now: number) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const t = target();
      const ease = 1 - Math.exp(-Math.min(now - before, 100) / TRAIL);
      before = now;
      if (t === smooth) return;
      smooth = smooth < 0 || Math.abs(t - smooth) < 0.001 ? t : smooth + (t - smooth) * ease;
      onChange(el, smooth);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!raf) raf = requestAnimationFrame(frame);
    });
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // onChange only touches the element and refs, so it needs no re-subscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, from, to, enabled, key]);
}
