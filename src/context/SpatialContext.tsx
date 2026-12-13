'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';

export const ROOM_IDS = [
  'hero',
  'surec',
  'araclar',
  'fark',
  'projeler',
  'iletisim',
] as const;

export type RoomId = (typeof ROOM_IDS)[number];

export const SPATIAL_BREAKPOINT_PX = 1024;

/**
 * Scroll timeline (raw depth units). Each room i owns [i, i+1):
 *  - [i, i + ROOM_DWELL]       → camera parked, room readable, in-room scrubs play
 *  - [i + ROOM_DWELL, i + 1)   → room exits, free flight through empty tunnel, next room arrives
 * The last room only has its dwell, so raw depth ends at (N - 1) + ROOM_DWELL.
 */
export const ROOM_DWELL = 0.5;
export const RAW_DEPTH_MAX = ROOM_IDS.length - 1 + ROOM_DWELL;

/**
 * The hero has nothing to read through, so leaving it costs less scroll than other rooms:
 * its dwell and its flight to Süreç take these shares of a normal 0.5 + 0.5 unit.
 */
const HERO_DWELL_SCROLL = 0.18;
const HERO_FLIGHT_SCROLL = 0.45;
/** Süreç tells a five-step story inside one room, so its dwell gets far more scroll. */
const PROCESS_DWELL_SCROLL = 2.3;
/** Araçlar steps through 23 tools while parked. */
const TOOLS_DWELL_SCROLL = 0.95;

/** Scroll timeline as [scroll cost, raw depth covered] pieces; the rest of the rooms run 1:1. */
const SCROLL_SEGMENTS: readonly (readonly [number, number])[] = [
  [HERO_DWELL_SCROLL, ROOM_DWELL],
  [HERO_FLIGHT_SCROLL, 1 - ROOM_DWELL],
  [PROCESS_DWELL_SCROLL, ROOM_DWELL],
  [1 - ROOM_DWELL, 1 - ROOM_DWELL],
  [TOOLS_DWELL_SCROLL, ROOM_DWELL],
  [RAW_DEPTH_MAX - 2 - ROOM_DWELL, RAW_DEPTH_MAX - 2 - ROOM_DWELL],
];
const SCROLL_UNITS = SCROLL_SEGMENTS.reduce((sum, [cost]) => sum + cost, 0);

/** Page scroll 0..1 → raw depth. */
export function scrollRatioToRawDepth(ratio: number): number {
  let u = Math.max(0, Math.min(1, ratio)) * SCROLL_UNITS;
  let raw = 0;
  for (const [cost, depth] of SCROLL_SEGMENTS) {
    if (u <= cost) return raw + (u / cost) * depth;
    u -= cost;
    raw += depth;
  }
  return RAW_DEPTH_MAX;
}

/** Raw depth → page scroll 0..1. A whole number is the start of that room. */
export function rawDepthToScrollRatio(rawDepth: number): number {
  let left = Math.max(0, Math.min(RAW_DEPTH_MAX, rawDepth));
  let u = 0;
  for (const [cost, depth] of SCROLL_SEGMENTS) {
    if (left <= depth) return (u + (left / depth) * cost) / SCROLL_UNITS;
    left -= depth;
    u += cost;
  }
  return 1;
}

/** Room-local reading progress 0..1 during the dwell window (for scrub animations). */
export function roomDwellProgress(rawDepth: number, roomIndex: number, span = 0.85): number {
  return Math.max(0, Math.min(1, (rawDepth - roomIndex) / (ROOM_DWELL * span)));
}

interface SpatialContextValue {
  activeRoomIndex: number;
  setActiveRoomIndex: (idx: number) => void;
  /** Continuous smoothed Z-depth (0.0 .. 5.0) readable in 60fps rAF loops without re-renders */
  depthRef: React.MutableRefObject<number>;
  flyToRoom: (idx: number) => void;
  introActive: boolean;
  setIntroActive: (active: boolean) => void;
  introKey: number;
  replayIntro: () => void;
  isFaqOpen: boolean;
  openFaq: () => void;
  closeFaq: () => void;
}

const SpatialContext = createContext<SpatialContextValue | null>(null);

export function SpatialProvider({ children }: { children: React.ReactNode }) {
  const [activeRoomIndex, setActiveRoomIndex] = useState<number>(0);
  const [introActive, setIntroActive] = useState<boolean>(true);
  const [introKey, setIntroKey] = useState<number>(0);
  const [isFaqOpen, setIsFaqOpen] = useState<boolean>(false);
  const depthRef = useRef<number>(0);

  const flyToRoom = useCallback((idx: number) => {
    if (typeof window === 'undefined') return;
    const clamped = Math.max(0, Math.min(ROOM_IDS.length - 1, idx));
    const isDesktopSpatial =
      window.innerWidth > SPATIAL_BREAKPOINT_PX &&
      !window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isDesktopSpatial) {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetY = rawDepthToScrollRatio(clamped) * maxScroll;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    } else {
      const el = document.getElementById(ROOM_IDS[clamped]);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, []);

  const replayIntro = useCallback(() => {
    setIntroKey((k) => k + 1);
    setIntroActive(true);
  }, []);

  const openFaq = useCallback(() => {
    setIsFaqOpen(true);
  }, []);

  const closeFaq = useCallback(() => {
    setIsFaqOpen(false);
  }, []);

  return (
    <SpatialContext.Provider
      value={{
        activeRoomIndex,
        setActiveRoomIndex,
        depthRef,
        flyToRoom,
        introActive,
        setIntroActive,
        introKey,
        replayIntro,
        isFaqOpen,
        openFaq,
        closeFaq,
      }}
    >
      {children}
    </SpatialContext.Provider>
  );
}

export function useSpatial(): SpatialContextValue {
  const ctx = useContext(SpatialContext);
  if (!ctx) {
    throw new Error('useSpatial must be used within SpatialProvider');
  }
  return ctx;
}

export function useOptionalSpatial(): SpatialContextValue | null {
  return useContext(SpatialContext);
}
