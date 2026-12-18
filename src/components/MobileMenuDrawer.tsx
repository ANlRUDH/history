import { useEffect, useRef } from 'react';
import {
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Compass,
  Download,
  Eye,
  EyeOff,
  Filter,
  Layers,
  LocateFixed,
  MapPin,
  Moon,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Search,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { ALL_EVENTS, ERA_META } from '../data/timelineData';
import type { EraId, ExamTag, HistoryEvent, TimeSlice } from '../types';

export type ExamFilter = 'ALL' | ExamTag;
export type KindFilter = 'ALL' | 'BATTLES' | 'EMPIRES' | 'ACTS_REFORMS';

interface MobileMenuDrawerProps {
  open: boolean;
  onClose: () => void;
  slices: TimeSlice[];
  currentSliceIndex: number;
  selectedEvent: HistoryEvent | null;
  isCurrentStudied: boolean;
  onToggleCurrentStudied: () => void;
  onSelectEvent: (ev: HistoryEvent) => void;
  studiedIds: Set<string>;
  isPlaying: boolean;
  onSelectSlice: (index: number) => void;
  onTogglePlay: () => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  examFilter: ExamFilter;
  kindFilter: KindFilter;
  onlyUnstudied: boolean;
  onChangeExamFilter: (f: ExamFilter) => void;
  onChangeKindFilter: (k: KindFilter) => void;
  onChangeOnlyUnstudied: (v: boolean) => void;
  onResetFilters: () => void;
  recallMode: boolean;
  onToggleRecall: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  autoFollow: boolean;
  onToggleAutoFollow: () => void;
  showGeoExtras: boolean;
  onToggleGeoExtras: () => void;
  showAncientNames: boolean;
  onToggleAncientNames: () => void;
  showStateBorders: boolean;
  onToggleStateBorders: () => void;
  showAllPins: boolean;
  onToggleShowAllPins: () => void;
  onExportProgress: () => void;
  onTriggerImport: () => void;
}

const ERAS: EraId[] = ['ancient', 'medieval', 'modern', 'post'];

export function MobileMenuDrawer({
  open,
  onClose,
  slices,
  currentSliceIndex,
  selectedEvent,
  isCurrentStudied,
  onToggleCurrentStudied,
  onSelectEvent,
  studiedIds,
  isPlaying,
  onSelectSlice,
  onTogglePlay,
  searchQuery,
  onChangeSearch,
  examFilter,
  kindFilter,
  onlyUnstudied,
  onChangeExamFilter,
  onChangeKindFilter,
  onChangeOnlyUnstudied,
  onResetFilters,
  recallMode,
  onToggleRecall,
  theme,
  onToggleTheme,
  autoFollow,
  onToggleAutoFollow,
  showGeoExtras,
  onToggleGeoExtras,
  showAncientNames,
  onToggleAncientNames,
  showStateBorders,
  onToggleStateBorders,
  showAllPins,
  onToggleShowAllPins,
  onExportProgress,
  onTriggerImport,
}: MobileMenuDrawerProps) {
  const activeSliceRef = useRef<HTMLButtonElement | null>(null);
  const activeSlice = slices[currentSliceIndex];
  const activeFilterCount =
    (examFilter !== 'ALL' ? 1 : 0) +
    (kindFilter !== 'ALL' ? 1 : 0) +
    (onlyUnstudied ? 1 : 0);
  const progressPct = ALL_EVENTS.length
    ? Math.round((studiedIds.size / ALL_EVENTS.length) * 100)
    : 0;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => {
      activeSliceRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 80);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  if (!open) return null;

  const jumpToEra = (era: EraId) => {
    const idx = slices.findIndex((s) => s.era === era);
    if (idx !== -1) {
      onSelectSlice(idx);
      onClose();
    }
  };

  return (
    <div className="mobile-menu-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Atlas Navigation Menu">
      <aside className="mobile-menu-panel" onClick={(e) => e.stopPropagation()}>
        <div className="mobile-menu-head">
          <div className="mobile-menu-title-wrap">
            <Clock size={17} />
            <span>Timeline & Controls</span>
          </div>
          <button
            type="button"
            className="mobile-icon-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mobile-menu-scroll">
          {/* Search Section */}
          <section className="mobile-menu-section">
            <div className="mobile-menu-search">
              <Search size={14} />
              <input
                type="text"
                placeholder="Search battle, ruler, site…"
                value={searchQuery}
                onChange={(e) => onChangeSearch(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="mobile-search-clear"
                  onClick={() => onChangeSearch('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>
            {selectedEvent && (
              <button
                type="button"
                className={`pop-action-btn mobile-mark-btn ${isCurrentStudied ? 'active' : ''}`}
                onClick={onToggleCurrentStudied}
              >
                {isCurrentStudied ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                <span>
                  {isCurrentStudied
                    ? `Studied: ${selectedEvent.title}`
                    : `Mark Studied: ${selectedEvent.title}`}
                </span>
              </button>
            )}
          </section>

          {/* Simultaneous Events in Current Period (if > 1) */}
          {activeSlice && activeSlice.events.length > 1 && (
            <section className="mobile-menu-section">
              <div className="mobile-section-head">
                <span>Events in This Period ({activeSlice.events.length})</span>
                <span className="mobile-section-meta">{activeSlice.shortYear}</span>
              </div>
              <div className="mobile-slice-list">
                {activeSlice.events.map((ev, idx) => {
                  const isSel = selectedEvent?.id === ev.id;
                  const done = studiedIds.has(ev.id);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      className={`mobile-slice-row ${isSel ? 'current' : ''}`}
                      onClick={() => {
                        onSelectEvent(ev);
                        onClose();
                      }}
                    >
                      <span className="sim-num">{idx + 1}</span>
                      <div className="mobile-slice-info">
                        <div className="mobile-slice-year">{ev.title}</div>
                      </div>
                      {done && <CheckCircle2 size={14} className="sim-done-icon" />}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Timeline Selector Section */}
          <section className="mobile-menu-section">
            <div className="mobile-section-head">
              <span>Timeline Selector</span>
              <span className="mobile-section-meta">
                {slices.length > 0 ? `${currentSliceIndex + 1} / ${slices.length} periods` : '0 periods'}
              </span>
            </div>

            <div className="mobile-era-grid">
              {ERAS.map((era) => {
                const meta = ERA_META[era];
                const isActive = activeSlice?.era === era;
                const hasEra = slices.some((s) => s.era === era);
                return (
                  <button
                    key={era}
                    type="button"
                    data-era={era}
                    disabled={!hasEra}
                    className={`era-pill mobile-era-btn ${isActive ? 'active' : ''}`}
                    onClick={() => jumpToEra(era)}
                  >
                    <span className="era-dot" />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mobile-period-nav">
              <button
                type="button"
                className="tl-btn"
                disabled={currentSliceIndex <= 0}
                onClick={() => onSelectSlice(currentSliceIndex - 1)}
              >
                <ChevronLeft size={15} />
                <span>Prev Period</span>
              </button>
              <button
                type="button"
                className={`tl-btn play-btn ${isPlaying ? 'playing' : ''}`}
                onClick={() => {
                  onTogglePlay();
                  if (!isPlaying) onClose();
                }}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                <span>{isPlaying ? 'Pause' : 'Play Tour'}</span>
              </button>
              <button
                type="button"
                className="tl-btn"
                disabled={currentSliceIndex >= slices.length - 1}
                onClick={() => onSelectSlice(currentSliceIndex + 1)}
              >
                <span>Next Period</span>
                <ChevronRight size={15} />
              </button>
            </div>

            <div className="mobile-slice-list">
              {slices.length === 0 ? (
                <div className="mobile-slice-empty">
                  <p>No time periods match your current filters.</p>
                  <button type="button" className="tl-btn" onClick={onResetFilters}>
                    Reset Filters
                  </button>
                </div>
              ) : (
                slices.map((s, idx) => {
                  const isCurrent = idx === currentSliceIndex;
                  const eraMeta = ERA_META[s.era];
                  const studiedCount = s.events.filter((ev) => studiedIds.has(ev.id)).length;
                  return (
                    <button
                      key={s.id}
                      ref={isCurrent ? activeSliceRef : null}
                      type="button"
                      className={`mobile-slice-row ${isCurrent ? 'current' : ''}`}
                      onClick={() => {
                        onSelectSlice(idx);
                        onClose();
                      }}
                    >
                      <span
                        className="mobile-slice-swatch"
                        style={{ backgroundColor: eraMeta.color }}
                      />
                      <div className="mobile-slice-info">
                        <div className="mobile-slice-top">
                          <span className="mobile-slice-year">{s.shortYear}</span>
                          <span className="mobile-slice-count">
                            {studiedCount}/{s.events.length} studied
                          </span>
                        </div>
                        <div className="mobile-slice-headline">{s.headline}</div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Filters Section */}
          <section className="mobile-menu-section">
            <div className="mobile-section-head">
              <span className="mobile-head-icon">
                <Filter size={14} /> Filters
              </span>
              {activeFilterCount > 0 && (
                <button type="button" className="popover-reset-btn" onClick={onResetFilters}>
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="popover-section">
              <div className="popover-label">Exam Focus</div>
              <div className="popover-chips">
                {(['ALL', 'G1', 'G2', 'CGL', 'AP'] as ExamFilter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`pop-chip ${examFilter === f ? 'active' : ''}`}
                    onClick={() => onChangeExamFilter(f)}
                  >
                    {f === 'ALL' ? 'All Exams' : f === 'AP' ? 'AP Angle' : f}
                  </button>
                ))}
              </div>
            </div>

            <div className="popover-section">
              <div className="popover-label">Event Type</div>
              <div className="popover-chips">
                {(
                  [
                    ['ALL', 'Everything'],
                    ['BATTLES', 'Battles'],
                    ['EMPIRES', 'Empires & Routes'],
                    ['ACTS_REFORMS', 'Sites & Acts'],
                  ] as [KindFilter, string][]
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    className={`pop-chip ${kindFilter === val ? 'active' : ''}`}
                    onClick={() => onChangeKindFilter(val)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="popover-section">
              <div className="popover-label">Study Status</div>
              <div className="popover-chips">
                <button
                  type="button"
                  className={`pop-chip ${!onlyUnstudied ? 'active' : ''}`}
                  onClick={() => onChangeOnlyUnstudied(false)}
                >
                  All Progress
                </button>
                <button
                  type="button"
                  className={`pop-chip ${onlyUnstudied ? 'active' : ''}`}
                  onClick={() => onChangeOnlyUnstudied(true)}
                >
                  Unstudied Only
                </button>
              </div>
            </div>
          </section>

          {/* Study Tools, Map Layers & Progress Section */}
          <section className="mobile-menu-section">
            <div className="mobile-section-head">
              <span className="mobile-head-icon">
                <BookMarked size={14} /> Study & Map Options
              </span>
              <span className="popover-pct">{progressPct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
            <p className="popover-meta">
              {studiedIds.size} of {ALL_EVENTS.length} events marked as studied.
            </p>

            <div className="popover-actions">
              <button
                type="button"
                className={`pop-action-btn ${recallMode ? 'active' : ''}`}
                onClick={onToggleRecall}
              >
                {recallMode ? <EyeOff size={15} /> : <Eye size={15} />}
                <span>{recallMode ? 'Recall Mode: ON' : 'Recall Mode: OFF'}</span>
              </button>
              <button
                type="button"
                className={`pop-action-btn ${autoFollow ? 'active' : ''}`}
                onClick={onToggleAutoFollow}
              >
                <LocateFixed size={15} />
                <span>{autoFollow ? 'Map Auto-Follow: ON' : 'Map Auto-Follow: OFF'}</span>
              </button>
              <button
                type="button"
                className={`pop-action-btn ${showGeoExtras ? 'active' : ''}`}
                onClick={onToggleGeoExtras}
              >
                <Layers size={15} />
                <span>{showGeoExtras ? 'Rivers & Peaks: ON' : 'Rivers & Peaks: OFF'}</span>
              </button>
              {showGeoExtras && (
                <button
                  type="button"
                  className={`pop-action-btn ${showAncientNames ? 'active' : ''}`}
                  onClick={onToggleAncientNames}
                >
                  <ScrollText size={15} />
                  <span>{showAncientNames ? 'Ancient Names: ON' : 'Ancient Names: OFF'}</span>
                </button>
              )}
              <button
                type="button"
                className={`pop-action-btn ${showStateBorders ? 'active' : ''}`}
                onClick={onToggleStateBorders}
              >
                <Compass size={15} />
                <span>{showStateBorders ? 'State Borders: ON' : 'State Borders: OFF'}</span>
              </button>
              {activeSlice && activeSlice.events.length > 1 && (
                <button
                  type="button"
                  className={`pop-action-btn ${showAllPins ? 'active' : ''}`}
                  onClick={onToggleShowAllPins}
                >
                  <MapPin size={15} />
                  <span>{showAllPins ? 'All Period Pins: ON' : 'All Period Pins: OFF'}</span>
                </button>
              )}
              <button
                type="button"
                className="pop-action-btn"
                onClick={onToggleTheme}
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
              </button>
              <button
                type="button"
                className="pop-action-btn"
                onClick={onExportProgress}
              >
                <Download size={15} />
                <span>Export Backup (.json)</span>
              </button>
              <button
                type="button"
                className="pop-action-btn"
                onClick={() => {
                  onTriggerImport();
                  onClose();
                }}
              >
                <Upload size={15} />
                <span>Import Backup (.json)</span>
              </button>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
