import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { ERA_META } from '../data/timelineData';
import type { EraId, TimeSlice } from '../types';

interface TimelineBarProps {
  slices: TimeSlice[];
  currentIndex: number;
  studiedIds: Set<string>;
  isPlaying: boolean;
  onSelectSlice: (index: number) => void;
  onTogglePlay: () => void;
}

const ERAS: EraId[] = ['ancient', 'medieval', 'modern', 'post'];

export function TimelineBar({
  slices,
  currentIndex,
  studiedIds,
  isPlaying,
  onSelectSlice,
  onTogglePlay,
}: TimelineBarProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const activeSlice = slices[currentIndex];

  useEffect(() => {
    const el = scrollRef.current?.querySelector(`[data-idx="${currentIndex}"]`);
    if (el instanceof HTMLElement) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [currentIndex]);

  const jumpToEra = (era: EraId) => {
    const idx = slices.findIndex((s) => s.era === era);
    if (idx !== -1) onSelectSlice(idx);
  };

  return (
    <footer className="timeline-bar">
      {/* Era Quick-Jump Row + Period Controls */}
      <div className="timeline-top">
        <div className="era-pills">
          {ERAS.map((era) => {
            const meta = ERA_META[era];
            const isActiveEra = activeSlice?.era === era;
            return (
              <button
                key={era}
                type="button"
                data-era={era}
                className={`era-pill ${isActiveEra ? 'active' : ''}`}
                onClick={() => jumpToEra(era)}
              >
                <span className="era-dot" />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        <div className="period-controls">
          <button
            type="button"
            className="tl-btn"
            disabled={currentIndex <= 0}
            onClick={() => onSelectSlice(currentIndex - 1)}
            title="Previous Time Period"
          >
            <ChevronLeft size={16} />
            <span>Prev Era</span>
          </button>

          <button
            type="button"
            className={`tl-btn play-btn ${isPlaying ? 'playing' : ''}`}
            onClick={onTogglePlay}
            title="Auto-step through history timeline"
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>{isPlaying ? 'Pause Tour' : 'Play Tour'}</span>
          </button>

          <button
            type="button"
            className="tl-btn"
            disabled={currentIndex >= slices.length - 1}
            onClick={() => onSelectSlice(currentIndex + 1)}
            title="Next Time Period"
          >
            <span>Next Era</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Horizontal Time Slice Scrubber */}
      <div className="timeline-strip" ref={scrollRef}>
        {slices.map((s, idx) => {
          const isCurrent = idx === currentIndex;
          const eraColor = ERA_META[s.era].color;
          const allStudied = s.events.every((e) => studiedIds.has(e.id));

          return (
            <button
              key={s.id}
              type="button"
              data-idx={idx}
              data-era={s.era}
              className={`slice-node ${isCurrent ? 'current' : ''} ${
                allStudied ? 'done' : ''
              }`}
              onClick={() => onSelectSlice(idx)}
              title={`${s.periodLabel}: ${s.headline}`}
            >
              <span
                className="slice-bar"
                style={{ backgroundColor: isCurrent ? eraColor : undefined }}
              />
              <span className="slice-year">{s.shortYear}</span>
              <span className="slice-dots">
                {s.events.map((ev) => (
                  <span
                    key={ev.id}
                    className={`ev-dot ${studiedIds.has(ev.id) ? 'studied' : ''}`}
                    style={{
                      backgroundColor: studiedIds.has(ev.id)
                        ? '#059669'
                        : isCurrent
                        ? eraColor
                        : undefined,
                    }}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </footer>
  );
}
