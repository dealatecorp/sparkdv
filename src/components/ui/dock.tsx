'use client';

// Lightweight proximity-driven dock magnification without pulling motion/react into the initial bundle.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type DockContextValue = {
  registerItem: (el: HTMLDivElement | null) => () => void;
  reduced: boolean;
};

const DockContext = createContext<DockContextValue | null>(null);
const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export function Dock({ children, className, distance = 150, magnification = 1.16 }: {
  children: ReactNode;
  className?: string;
  distance?: number;
  magnification?: number;
  spring?: unknown;
}) {
  const itemsRef = useRef<Set<HTMLDivElement>>(new Set());
  const rafRef = useRef<number | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const registerItem = useCallback((el: HTMLDivElement | null) => {
    if (!el) return () => {};
    itemsRef.current.add(el);
    return () => {
      itemsRef.current.delete(el);
    };
  }, []);

  const resetAll = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    for (const el of itemsRef.current) {
      el.style.transform = 'translateY(0px) scale(1)';
    }
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reduced) return;
    const clientX = e.clientX;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      for (const el of itemsRef.current) {
        const rect = el.getBoundingClientRect();
        const amount = Math.max(0, 1 - Math.abs(clientX - rect.left - rect.width / 2) / distance);
        const scale = 1 + (magnification - 1) * amount;
        const y = -4 * amount;
        el.style.transform = `translateY(${y.toFixed(2)}px) scale(${scale.toFixed(4)})`;
      }
    });
  }, [distance, magnification, reduced]);

  return (
    <DockContext.Provider value={{ registerItem, reduced }}>
      <div
        className={cx('text-dock', className)}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetAll}
      >
        {children}
      </div>
    </DockContext.Provider>
  );
}

export function DockItem({ children, className, baseWidth = 90 }: { children: ReactNode; className?: string; baseWidth?: number }) {
  const context = useContext(DockContext);
  if (!context) throw new Error('DockItem must be inside Dock');
  const { registerItem, reduced } = context;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => registerItem(ref.current), [registerItem]);

  return (
    <div
      ref={ref}
      className={cx('text-dock-item', className)}
      style={{
        width: baseWidth,
        fontSize: 14,
        transition: reduced ? undefined : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      onFocus={e => {
        if (!reduced && e.target.matches(':focus-visible') && ref.current) {
          ref.current.style.transform = 'translateY(-4px) scale(1.16)';
        }
      }}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget) && ref.current) {
          ref.current.style.transform = 'translateY(0px) scale(1)';
        }
      }}
    >
      {children}
    </div>
  );
}
