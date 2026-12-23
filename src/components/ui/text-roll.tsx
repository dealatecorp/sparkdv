import React from 'react';
import { cn } from '@/lib/utils';
import './text-roll.css';

export default function TextRoll({ children, className, center = false }: {
  children: string;
  className?: string;
  center?: boolean;
}) {
  return <span className={cn('text-roll', className)}>
    <span className="sr-only">{children}</span>
    {[false, true].map(bottom => (
      <span key={String(bottom)} aria-hidden="true" className={bottom ? 'text-roll-layer text-roll-bottom' : 'text-roll-layer'}>
        {Array.from(children, (letter, index) => {
          const position = center ? Math.abs(index - (children.length - 1) / 2) : index;
          return <span key={index} style={{ transitionDelay: position * 35 + 'ms' }}>{letter}</span>;
        })}
      </span>
    ))}
  </span>;
}
