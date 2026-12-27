'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { Audience } from '@/src/utils/countryNavigation';

export function TopBarTicker({ mode }: { mode: Audience }) {
  const items = [
    mode === 'all' ? 'STUDY & WORK ABROAD' : mode.toUpperCase() + ' ABROAD',
    ...(mode === 'work' ? [] : ['UNIVERSITY INTAKES', 'SCHOLARSHIPS & FUNDING']),
    ...(mode === 'study' ? [] : ['INTERNATIONAL JOBS']),
    'VISA & IMMIGRATION GUIDES',
  ];
  const containerRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<HTMLDivElement>(null);
  const [repetitions, setRepetitions] = useState(1);

  useEffect(() => {
    const container = containerRef.current;
    const sequence = sequenceRef.current;
    if (!container || !sequence) return;

    // Repeat enough content to fill wide screens without expanding the Figma gaps.
    const measure = () => {
      const sequenceWidth = sequence.getBoundingClientRect().width;
      if (sequenceWidth > 0) {
        setRepetitions(Math.max(1, Math.ceil(container.clientWidth / sequenceWidth)));
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(sequence);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <div className="top-bar-ticker" ref={containerRef}>
      <div className="animate-marquee">
        {[0, 1].map((copy) => (
          <div className="ticker-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {Array.from({ length: repetitions }, (_, repetition) => (
              <div
                className="ticker-sequence"
                key={repetition}
                ref={copy === 0 && repetition === 0 ? sequenceRef : undefined}
                aria-hidden={repetition > 0 ? true : undefined}
              >
                {items.map((item, index) => (
                  <React.Fragment key={index}>
                    <span>{item}</span>
                    <span className="ticker-separator" aria-hidden="true" />
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
