import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
  Download,
  Eye,
  EyeOff,
  Filter,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { ALL_EVENTS, ERA_META, TIME_SLICES } from './data/timelineData';
import { StoryMap } from './components/StoryMap';
import { EventReaderDrawer } from './components/EventReaderDrawer';
import { TimelineBar } from './components/TimelineBar';
import { MobileMenuDrawer } from './components/MobileMenuDrawer';
import { MobilePlaceSheet } from './components/MobilePlaceSheet';
import { useIsMobile } from './hooks/useIsMobile';
import { assetUrl } from './utils/assetUrl';
import { buildEventStudyPrompt, copyTextToClipboard } from './utils/studyPrompt';
import type { EventKind, ExamTag, HistoryEvent } from './types';

const STORAGE_KEY = 'itihasa_atlas_studied_v1';
const THEME_STORAGE_KEY = 'itihasa_atlas_theme_v1';
const DRAWER_HALF_STORAGE_KEY = 'itihasa_atlas_drawer_half_v1';

type ThemeMode = 'light' | 'dark';

function loadTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark' || raw === 'light') return raw;
    return 'light';
  } catch {
    return 'light';
  }
}

function loadDrawerHalf(): boolean {
  try {
    return localStorage.getItem(DRAWER_HALF_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

const SEARCH_ALIASES: Record<string, string> = {
  brihadeswara: 'brihadeeswarar',
  brihadisvara: 'brihadeeswarar',
  asoka: 'ashoka',
  chanakya: 'kautilya',
  netaji: 'subhas chandra bose',
  babasaheb: 'ambedkar',
  shershah: 'sher shah',
  zamindari: 'permanent settlement',
  bifurcation: 'reorganisation',
  '371d': 'article 371d',
  mohenjodaro: 'mohenjo-daro',
  harappan: 'indus valley',
  pitts: "pitt's",
  nataraja: 'chola bronzes',
  'abdul razzaq': 'abdur',
  vikramasila: 'vikramashila',
  bahlol: 'bahlul',
  'madam cama': 'bhikaji cama',
  krishnavarma: 'krishna varma',
  visakhadatta: 'vishakhadatta',
  firuz: 'firoz',
  ghagra: 'ghaghra',
};

type ExamFilter = 'ALL' | ExamTag;
type KindFilter = 'ALL' | 'BATTLES' | 'EMPIRES' | 'ACTS_REFORMS';

function loadStudied(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

export function App() {
  const [sliceIndex, setSliceIndex] = useState(0);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(
    TIME_SLICES[0]?.events[0]?.id ?? null
  );
  const [focusedMarkerId, setFocusedMarkerId] = useState<string | null>(null);
  const [focusedRouteIndex, setFocusedRouteIndex] = useState<number | null>(null);
  const [focusedSubBattleId, setFocusedSubBattleId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerHalf, setDrawerHalf] = useState<boolean>(() => loadDrawerHalf());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [openMenu, setOpenMenu] = useState<'filters' | 'progress' | null>(null);
  const [examFilter, setExamFilter] = useState<ExamFilter>('ALL');
  const [kindFilter, setKindFilter] = useState<KindFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [recallMode, setRecallMode] = useState(false);
  const [onlyUnstudied, setOnlyUnstudied] = useState(false);
  const [studiedIds, setStudiedIds] = useState<Set<string>>(() => loadStudied());
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCardCollapsed, setMobileCardCollapsed] = useState(false);
  const [mobileAutoFollow, setMobileAutoFollow] = useState(true);
  const [mobileShowGeoExtras, setMobileShowGeoExtras] = useState(true);
  const [mobileAncientNamesOverride, setMobileAncientNamesOverride] = useState<boolean | null>(null);
  const [mobileShowStateBorders, setMobileShowStateBorders] = useState(true);
  const [mobileShowAllPins, setMobileShowAllPins] = useState(false);
  const [mobileSheet, setMobileSheet] = useState<'none' | 'overview' | 'marker' | 'route' | 'battle'>('none');
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const hudControlsRef = useRef<HTMLDivElement | null>(null);
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAWER_HALF_STORAGE_KEY, String(drawerHalf));
    } catch {
      // ignore storage errors
    }
  }, [drawerHalf]);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (hudControlsRef.current && !hudControlsRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onEscape);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onEscape);
    };
  }, [openMenu]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...studiedIds]));
    } catch {
      // ignore storage errors
    }
  }, [studiedIds]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setStudiedIds(loadStudied());
      } else if (e.key === THEME_STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const matchesFilters = useCallback(
    (ev: HistoryEvent): boolean => {
      if (examFilter !== 'ALL' && !ev.exams.includes(examFilter)) return false;
      if (kindFilter === 'BATTLES' && ev.kind !== 'battle') return false;
      if (kindFilter === 'EMPIRES' && ev.kind !== 'empire' && ev.kind !== 'route')
        return false;
      if (
        kindFilter === 'ACTS_REFORMS' &&
        ev.kind !== 'act' &&
        ev.kind !== 'site' &&
        ev.kind !== 'movement'
      )
        return false;

      if (onlyUnstudied && studiedIds.has(ev.id)) return false;

      const rawQ = searchQuery.trim().toLowerCase().replace(/[’']/g, "'");
      if (rawQ) {
        const hay = [
          ev.title,
          ev.yearLabel,
          ev.teaser,
          ...ev.personalities,
          ...ev.keyFacts.map((f) => `${f.label} ${f.value}`),
          ...(ev.markers ?? []).map(
            (m) => `${m.label} ${m.sublabel ?? ''} ${m.detail ?? ''} ${(m.facts ?? []).join(' ')}`
          ),
          ...(ev.routes ?? []).map(
            (r) => `${r.label} ${r.detail ?? ''} ${(r.facts ?? []).join(' ')}`
          ),
          ...(ev.subBattles ?? []).map(
            (sb) =>
              `${sb.title} ${sb.year} ${sb.outcomeTag} ${sb.summary ?? ''} ${sb.attacker.name} ${sb.attacker.leader} ${sb.defender.name} ${sb.defender.leader}`
          ),
          ev.story.backdrop,
          ev.story.whatHappened,
          ev.story.whyItMatters,
          ev.story.andhraAngle ?? '',
          ev.story.mainsAngle ?? '',
          ...(ev.visualBreakdown?.items ?? []).map((it) => `${it.heading} ${it.detail}`),
        ]
          .join(' ')
          .toLowerCase()
          .replace(/[’']/g, "'");
        const candidates = [rawQ];
        const compact = rawQ.replace(/[^a-z0-9]/g, '');
        if (SEARCH_ALIASES[rawQ]) candidates.push(SEARCH_ALIASES[rawQ]);
        if (SEARCH_ALIASES[compact]) candidates.push(SEARCH_ALIASES[compact]);
        const tokens = rawQ.split(/\s+/).filter(Boolean);
        const tokenMatch =
          tokens.length > 1 &&
          tokens.every((t) => hay.includes(t) || (SEARCH_ALIASES[t] ? hay.includes(SEARCH_ALIASES[t]) : false));
        if (!candidates.some((term) => hay.includes(term)) && !tokenMatch) return false;
      }
      return true;
    },
    [examFilter, kindFilter, onlyUnstudied, studiedIds, searchQuery]
  );

  const filteredSlices = useMemo(() => {
    return TIME_SLICES.map((s) => ({
      ...s,
      events: s.events.filter(matchesFilters),
    })).filter((s) => s.events.length > 0);
  }, [matchesFilters]);

  const safeSliceIndex = Math.min(sliceIndex, Math.max(0, filteredSlices.length - 1));
  const hasMatches = filteredSlices.length > 0;
  const currentSlice = hasMatches ? filteredSlices[safeSliceIndex] : TIME_SLICES[0];

  const flatFilteredEvents = useMemo(
    () => filteredSlices.flatMap((s) => s.events),
    [filteredSlices]
  );

  const selectedEvent = useMemo(() => {
    if (!hasMatches) return null;
    if (!selectedEventId) return currentSlice.events[0] ?? null;
    return (
      flatFilteredEvents.find((e) => e.id === selectedEventId) ??
      currentSlice.events[0] ??
      null
    );
  }, [hasMatches, selectedEventId, flatFilteredEvents, currentSlice]);

  const currentFlatIdx = selectedEvent
    ? flatFilteredEvents.findIndex((e) => e.id === selectedEvent.id)
    : -1;

  const handleSelectSlice = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, filteredSlices.length - 1));
      setSliceIndex(clamped);
      const firstEv = filteredSlices[clamped]?.events[0];
      if (firstEv) setSelectedEventId(firstEv.id);
      setFocusedMarkerId(null);
      setFocusedRouteIndex(null);
      setFocusedSubBattleId(null);
      setMobileSheet('none');
    },
    [filteredSlices]
  );

  const handleSelectEvent = useCallback(
    (ev: HistoryEvent) => {
      const sIdx = filteredSlices.findIndex((s) => s.id === ev.sliceId);
      if (sIdx !== -1) setSliceIndex(sIdx);
      setSelectedEventId(ev.id);
      setFocusedMarkerId(null);
      setFocusedRouteIndex(null);
      setFocusedSubBattleId(null);
      if (!isMobile) {
        setDrawerOpen(true);
      }
    },
    [filteredSlices, isMobile]
  );

  const handleSelectMarker = useCallback(
    (ev: HistoryEvent, markerId: string) => {
      const sIdx = filteredSlices.findIndex((s) => s.id === ev.sliceId);
      if (sIdx !== -1) setSliceIndex(sIdx);
      setSelectedEventId(ev.id);
      setFocusedMarkerId(markerId);
      setFocusedRouteIndex(null);
      setFocusedSubBattleId(null);
      if (isMobile) {
        const hasRealMarker = ev.markers?.some((m) => m.id === markerId);
        setMobileSheet(hasRealMarker ? 'marker' : 'overview');
      } else {
        setDrawerOpen(true);
      }
    },
    [filteredSlices, isMobile]
  );

  const handleSelectRoute = useCallback(
    (ev: HistoryEvent, routeIndex: number) => {
      const sIdx = filteredSlices.findIndex((s) => s.id === ev.sliceId);
      if (sIdx !== -1) setSliceIndex(sIdx);
      setSelectedEventId(ev.id);
      setFocusedRouteIndex(routeIndex);
      setFocusedMarkerId(null);
      setFocusedSubBattleId(null);
      if (isMobile) {
        setMobileSheet('route');
      } else {
        setDrawerOpen(true);
      }
    },
    [filteredSlices, isMobile]
  );

  const handleSelectSubBattle = useCallback(
    (ev: HistoryEvent, subBattleId: string) => {
      const sIdx = filteredSlices.findIndex((s) => s.id === ev.sliceId);
      if (sIdx !== -1) setSliceIndex(sIdx);
      setSelectedEventId(ev.id);
      setFocusedSubBattleId(subBattleId);
      setFocusedMarkerId(null);
      setFocusedRouteIndex(null);
      if (isMobile) {
        setMobileSheet('battle');
      } else {
        setDrawerOpen(true);
      }
    },
    [filteredSlices, isMobile]
  );

  const handleSelectBattle = useCallback(
    (ev: HistoryEvent) => {
      const sIdx = filteredSlices.findIndex((s) => s.id === ev.sliceId);
      if (sIdx !== -1) setSliceIndex(sIdx);
      setSelectedEventId(ev.id);
      setFocusedMarkerId(null);
      setFocusedRouteIndex(null);
      setFocusedSubBattleId(null);
      if (isMobile) {
        setMobileSheet('battle');
      } else {
        setDrawerOpen(true);
      }
    },
    [filteredSlices, isMobile]
  );

  const handleFilterChangeReset = useCallback(() => {
    setSliceIndex(0);
    setSelectedEventId(null);
    setFocusedMarkerId(null);
    setFocusedRouteIndex(null);
    setFocusedSubBattleId(null);
    setMobileSheet('none');
  }, []);

  const stepEvent = useCallback(
    (delta: number, keepMobileOverview = false) => {
      if (flatFilteredEvents.length === 0) return;
      const nextIdx =
        currentFlatIdx === -1
          ? 0
          : Math.max(0, Math.min(flatFilteredEvents.length - 1, currentFlatIdx + delta));
      const target = flatFilteredEvents[nextIdx];
      if (target) {
        handleSelectEvent(target);
        if (isMobile && !keepMobileOverview) {
          setMobileSheet('none');
        }
      }
    },
    [flatFilteredEvents, currentFlatIdx, handleSelectEvent, isMobile]
  );

  const toggleStudied = useCallback((id: string) => {
    setStudiedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const handleCopyPrompt = useCallback(
    async (ev: HistoryEvent) => {
      const prompt = buildEventStudyPrompt(ev, currentSlice);
      const ok = await copyTextToClipboard(prompt);
      if (!ok) return;
      if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
      setCopiedPromptId(ev.id);
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopiedPromptId((curr) => (curr === ev.id ? null : curr));
      }, 1800);
    },
    [currentSlice]
  );

  const exportProgress = useCallback(() => {
    const payload = JSON.stringify({ version: 1, studied: [...studiedIds] }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'itihasa_atlas_progress.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [studiedIds]);

  const handleImportProgress = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.studied) ? parsed.studied : null;
        if (list) setStudiedIds(new Set(list.filter((x: unknown): x is string => typeof x === 'string')));
      } catch {
        // ignore invalid backup JSON
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }, []);

  // Auto-play tour timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSliceIndex((prev) => {
        if (prev >= filteredSlices.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        const next = prev + 1;
        const firstEv = filteredSlices[next]?.events[0];
        if (firstEv) setSelectedEventId(firstEv.id);
        setFocusedMarkerId(null);
        setFocusedRouteIndex(null);
        setFocusedSubBattleId(null);
        return next;
      });
    }, 3600);
    return () => window.clearInterval(timer);
  }, [isPlaying, filteredSlices]);

  // Keyboard navigation (Left / Right arrows + '/' to search)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'ArrowRight') stepEvent(1);
      else if (e.key === 'ArrowLeft') stepEvent(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepEvent]);

  const kindBadge = (k: EventKind) => {
    if (k === 'battle') return '⚔️';
    if (k === 'empire') return '👑';
    if (k === 'route') return '🧭';
    if (k === 'act') return '📜';
    if (k === 'movement') return '🔥';
    return '🏛️';
  };

  const eraStyle = ERA_META[currentSlice.era];
  const activeFilterCount =
    (examFilter !== 'ALL' ? 1 : 0) +
    (kindFilter !== 'ALL' ? 1 : 0) +
    (onlyUnstudied ? 1 : 0);
  const progressPct = ALL_EVENTS.length
    ? Math.round((studiedIds.size / ALL_EVENTS.length) * 100)
    : 0;

  const focusedMarkerObj =
    selectedEvent && focusedMarkerId
      ? selectedEvent.markers?.find((m) => m.id === focusedMarkerId) ?? null
      : null;
  const focusedRouteObj =
    selectedEvent && focusedRouteIndex !== null && selectedEvent.routes?.[focusedRouteIndex]
      ? selectedEvent.routes[focusedRouteIndex]
      : null;

  const mobileShowAncientNames = mobileAncientNamesOverride ?? currentSlice.era === 'ancient';

  return (
    <div className={`atlas-shell ${isMobile ? 'is-mobile' : ''}`} data-theme={theme}>
      {/* Slim Top Navigation & Filter Bar (Mobile shows ONLY Hamburger + clean Event Title; Desktop unchanged) */}
      <header className="top-hud">
        {isMobile ? (
          <div className="mobile-top-bar">
            <button
              type="button"
              className={`mobile-menu-trigger ${activeFilterCount > 0 ? 'has-filters' : ''}`}
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open timeline selector and menu"
              title="Timeline, Filters & Controls"
            >
              <Menu size={20} />
              {activeFilterCount > 0 && <span className="mobile-filter-dot" />}
            </button>
            <div className="mobile-top-title">
              {selectedEvent
                ? recallMode
                  ? 'Recall Mode'
                  : selectedEvent.title
                : 'History'}
            </div>
            {selectedEvent && (
              <button
                type="button"
                className={`mobile-top-studied-btn ${
                  studiedIds.has(selectedEvent.id) ? 'done' : ''
                }`}
                onClick={() => toggleStudied(selectedEvent.id)}
                aria-label={
                  studiedIds.has(selectedEvent.id) ? 'Marked as studied' : 'Mark as studied'
                }
                aria-pressed={studiedIds.has(selectedEvent.id)}
              >
                {studiedIds.has(selectedEvent.id) ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <Circle size={14} />
                )}
                <span>{studiedIds.has(selectedEvent.id) ? 'Studied' : 'Study'}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="brand-block">
            <div className="brand-emblem">
              <img
                src={assetUrl('/gandhi-laser.jpg')}
                alt="History"
                className="brand-emblem-img"
              />
            </div>
            <div className="brand-text">
              <h1>History</h1>
              <span className="brand-sub">APPSC G1 • G2 • SSC CGL</span>
            </div>
          </div>
        )}

        {!isMobile && (
          <div className="hud-controls" ref={hudControlsRef}>
          <div className="search-box">
            <Search size={14} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search battle, ruler, site (/)"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                handleFilterChangeReset();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  if (searchQuery) {
                    setSearchQuery('');
                    handleFilterChangeReset();
                  } else {
                    searchInputRef.current?.blur();
                  }
                }
              }}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => {
                  setSearchQuery('');
                  handleFilterChangeReset();
                  searchInputRef.current?.focus();
                }}
                title="Clear search (Esc)"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Filters Popover Trigger */}
          <div className="hud-popover-wrap">
            <button
              type="button"
              className={`hud-pill-btn ${activeFilterCount > 0 ? 'active' : ''} ${
                openMenu === 'filters' ? 'menu-open' : ''
              }`}
              onClick={() => setOpenMenu((m) => (m === 'filters' ? null : 'filters'))}
              title="Filter by exam, event type, or study status"
              aria-expanded={openMenu === 'filters'}
            >
              <Filter size={14} />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="hud-count-badge">{activeFilterCount}</span>
              )}
            </button>

            {openMenu === 'filters' && (
              <div className="hud-popover filters-popover" role="dialog" aria-label="Atlas Filters">
                <div className="popover-head">
                  <span>Filter Events</span>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      className="popover-reset-btn"
                      onClick={() => {
                        setExamFilter('ALL');
                        setKindFilter('ALL');
                        setOnlyUnstudied(false);
                        handleFilterChangeReset();
                      }}
                    >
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
                        onClick={() => {
                          setExamFilter(f);
                          handleFilterChangeReset();
                        }}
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
                        onClick={() => {
                          setKindFilter(val);
                          handleFilterChangeReset();
                        }}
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
                      onClick={() => {
                        setOnlyUnstudied(false);
                        handleFilterChangeReset();
                      }}
                    >
                      All Progress
                    </button>
                    <button
                      type="button"
                      className={`pop-chip ${onlyUnstudied ? 'active' : ''}`}
                      onClick={() => {
                        setOnlyUnstudied(true);
                        handleFilterChangeReset();
                      }}
                    >
                      Unstudied Only
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`hud-pill-btn ${recallMode ? 'active' : ''}`}
            onClick={() => setRecallMode((v) => !v)}
            title="Hide map labels & teasers so you can recall places & battles before clicking"
          >
            {recallMode ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{recallMode ? 'Recall: ON' : 'Recall'}</span>
          </button>

          {/* Progress & Backup Popover Trigger */}
          <div className="hud-popover-wrap">
            <button
              type="button"
              className={`progress-pill ${openMenu === 'progress' ? 'menu-open' : ''}`}
              onClick={() => setOpenMenu((m) => (m === 'progress' ? null : 'progress'))}
              title="Study progress & JSON backup"
              aria-expanded={openMenu === 'progress'}
            >
              <BookMarked size={14} />
              <span>
                {studiedIds.size} / {ALL_EVENTS.length}
              </span>
            </button>

            {openMenu === 'progress' && (
              <div className="hud-popover progress-popover" role="dialog" aria-label="Study Progress">
                <div className="popover-head">
                  <span>Study Progress</span>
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
                    className={`pop-action-btn ${onlyUnstudied ? 'active' : ''}`}
                    onClick={() => {
                      setOnlyUnstudied((v) => !v);
                      handleFilterChangeReset();
                    }}
                  >
                    <CheckCircle2 size={14} />
                    <span>{onlyUnstudied ? 'Showing Unstudied Only' : 'Filter: Unstudied Only'}</span>
                  </button>
                  <button
                    type="button"
                    className="pop-action-btn"
                    onClick={() => {
                      exportProgress();
                      setOpenMenu(null);
                    }}
                  >
                    <Download size={14} />
                    <span>Export Backup (.json)</span>
                  </button>
                  <button
                    type="button"
                    className="pop-action-btn"
                    onClick={() => {
                      importInputRef.current?.click();
                      setOpenMenu(null);
                    }}
                  >
                    <Upload size={14} />
                    <span>Import Backup (.json)</span>
                  </button>
                </div>
              </div>
            )}

            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleImportProgress}
            />
          </div>

            <button
              type="button"
              className="hud-pill-btn theme-toggle-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        )}
      </header>

      {/* Mobile Hidden Input for JSON Backup Import */}
      {isMobile && (
        <input
          ref={importInputRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={handleImportProgress}
        />
      )}

      {/* Main Split Workspace: Interactive Map + Simultaneous Events Overlay + Reader Drawer */}
      <main
        className={`workspace ${
          !isMobile && drawerOpen ? (drawerHalf ? 'with-drawer drawer-half' : 'with-drawer') : 'map-only'
        }`}
      >
        <div className="map-pane">
          {/* Mobile collapsible Era & Events card (shown on every event page; collapsible on tap) */}
          {isMobile ? (
            !hasMatches ? (
              <div className="mobile-empty-overlay">
                <div className="empty-filter-state">
                  <h2 className="era-hud-title">No matching events</h2>
                  <p className="era-hud-summary">
                    No battles, sites, or rulers matched your current search or filters.
                  </p>
                  <button
                    type="button"
                    className="tl-btn"
                    onClick={() => {
                      setSearchQuery('');
                      setExamFilter('ALL');
                      setKindFilter('ALL');
                      setOnlyUnstudied(false);
                      handleFilterChangeReset();
                    }}
                  >
                    Reset Filters & Search
                  </button>
                </div>
              </div>
            ) : (
              <div className={`mobile-era-card ${mobileCardCollapsed ? 'is-collapsed' : ''}`}>
                {mobileCardCollapsed ? (
                  <div className="mobile-era-collapsed-bar">
                    <button
                      type="button"
                      className="mobile-era-collapsed-main"
                      onClick={() => setMobileCardCollapsed(false)}
                      aria-expanded={false}
                      aria-label="Expand period overview card"
                    >
                      <span
                        className="mobile-era-dot"
                        style={{ backgroundColor: eraStyle.color }}
                      />
                      <span className="mobile-era-collapsed-title">
                        {currentSlice.headline}
                      </span>
                      <span className="slice-counter">
                        {safeSliceIndex + 1}/{filteredSlices.length}
                      </span>
                    </button>
                    {selectedEvent && (
                      <button
                        type="button"
                        className={`sim-copy-btn mobile-collapsed-copy ${
                          copiedPromptId === selectedEvent.id ? 'copied' : ''
                        }`}
                        onClick={() => void handleCopyPrompt(selectedEvent)}
                        aria-label={`Copy AI summary prompt for ${selectedEvent.title}`}
                        title="Copy AI summary prompt"
                      >
                        {copiedPromptId === selectedEvent.id ? (
                          <Check size={14} />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      className="mobile-collapse-btn"
                      onClick={() => setMobileCardCollapsed(false)}
                      aria-label="Expand period overview card"
                    >
                      <ChevronDown size={16} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div
                      className="mobile-era-card-head"
                      onClick={() => setMobileCardCollapsed(true)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setMobileCardCollapsed(true);
                        }
                      }}
                      aria-expanded={true}
                      aria-label="Collapse period overview card"
                    >
                      <span className="era-tag" data-era={currentSlice.era}>
                        {eraStyle.label} • {currentSlice.periodLabel}
                      </span>
                      <div className="mobile-era-head-right">
                        <span className="slice-counter">
                          Slice {safeSliceIndex + 1}/{filteredSlices.length}
                        </span>
                        <span className="mobile-collapse-btn" aria-hidden="true">
                          <ChevronUp size={15} />
                        </span>
                      </div>
                    </div>

                    <div className="mobile-era-card-body">
                      <h2 className="mobile-era-headline">{currentSlice.headline}</h2>
                      <p className="mobile-era-summary">{currentSlice.summary}</p>

                      {currentSlice.ambientTerritories &&
                        currentSlice.ambientTerritories.length > 0 && (
                          <div className="territory-legend">
                            {currentSlice.ambientTerritories.map((t) => (
                              <span key={t.id} className="terr-chip">
                                <span
                                  className="terr-swatch"
                                  style={{ backgroundColor: t.color }}
                                />
                                <span>{t.name}</span>
                              </span>
                            ))}
                          </div>
                        )}

                      <div className="simultaneous-list mobile-sim-list">
                        <div className="sim-label">
                          Events in this period ({currentSlice.events.length}) — tap to inspect:
                        </div>
                        {currentSlice.events.map((ev, idx) => {
                          const isSel = selectedEvent?.id === ev.id;
                          const done = studiedIds.has(ev.id);
                          const isCopied = copiedPromptId === ev.id;
                          return (
                            <div key={ev.id} className="sim-row">
                              <button
                                type="button"
                                className={`sim-item ${isSel ? 'selected' : ''}`}
                                onClick={() => handleSelectEvent(ev)}
                              >
                                <span className="sim-num">{idx + 1}</span>
                                <span className="sim-emoji">{kindBadge(ev.kind)}</span>
                                <span className="sim-title">
                                  {recallMode ? `Event ${idx + 1}` : ev.title}
                                </span>
                                {done && <CheckCircle2 size={14} className="sim-done-icon" />}
                              </button>
                              <button
                                type="button"
                                className={`sim-copy-btn ${isCopied ? 'copied' : ''}`}
                                onClick={() => void handleCopyPrompt(ev)}
                                aria-label={`Copy AI summary prompt for ${ev.title}`}
                                title={
                                  isCopied
                                    ? 'Prompt copied!'
                                    : 'Copy AI summary prompt (ChatGPT / Gemini / Claude)'
                                }
                              >
                                {isCopied ? <Check size={14} /> : <Copy size={14} />}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )
          ) : (
            /* Active Era + Simultaneous Events Floating Card (Desktop) */
            <div className="era-hud-card">
            {!hasMatches ? (
              <div className="empty-filter-state">
                <div className="era-hud-head">
                  <span className="era-tag">No Matches</span>
                  <span className="slice-counter">0 / 0</span>
                </div>
                <h2 className="era-hud-title">No matching events</h2>
                <p className="era-hud-summary">
                  No battles, sites, or rulers matched your current search or exam/kind filters.
                </p>
                <button
                  type="button"
                  className="tl-btn"
                  onClick={() => {
                    setSearchQuery('');
                    setExamFilter('ALL');
                    setKindFilter('ALL');
                    setOnlyUnstudied(false);
                    handleFilterChangeReset();
                  }}
                >
                  Reset Filters & Search
                </button>
              </div>
            ) : (
              <>
                <div className="era-hud-head">
                  <span
                    className="era-tag"
                    data-era={currentSlice.era}
                  >
                    {eraStyle.label} • {currentSlice.periodLabel}
                  </span>
                  <span className="slice-counter">
                    Slice {safeSliceIndex + 1}/{filteredSlices.length}
                    {(searchQuery.trim() || examFilter !== 'ALL' || kindFilter !== 'ALL' || onlyUnstudied)
                      ? ` • ${flatFilteredEvents.length} match${flatFilteredEvents.length === 1 ? '' : 'es'}`
                      : ''}
                  </span>
                </div>
                <h2 className="era-hud-title">{currentSlice.headline}</h2>
                <p className="era-hud-summary">{currentSlice.summary}</p>

                {currentSlice.ambientTerritories && currentSlice.ambientTerritories.length > 0 && (
                  <div className="territory-legend">
                    {currentSlice.ambientTerritories.map((t) => (
                      <span key={t.id} className="terr-chip">
                        <span className="terr-swatch" style={{ backgroundColor: t.color }} />
                        <span>{t.name}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Simultaneous Events Tray for Current Time Period */}
                <div className="simultaneous-list">
                  <div className="sim-label">
                    Events in this period ({currentSlice.events.length}) — click to inspect:
                  </div>
                  {currentSlice.events.map((ev, idx) => {
                    const isSel = selectedEvent?.id === ev.id;
                    const done = studiedIds.has(ev.id);
                    const isCopied = copiedPromptId === ev.id;
                    return (
                      <div key={ev.id} className="sim-row">
                        <button
                          type="button"
                          className={`sim-item ${isSel ? 'selected' : ''}`}
                          onClick={() => handleSelectEvent(ev)}
                        >
                          <span className="sim-num">{idx + 1}</span>
                          <span className="sim-emoji">{kindBadge(ev.kind)}</span>
                          <span className="sim-title">{ev.title}</span>
                          {done && <CheckCircle2 size={14} className="sim-done-icon" />}
                        </button>
                        <button
                          type="button"
                          className={`sim-copy-btn ${isCopied ? 'copied' : ''}`}
                          onClick={() => void handleCopyPrompt(ev)}
                          aria-label={`Copy AI summary prompt for ${ev.title}`}
                          title={
                            isCopied
                              ? 'Prompt copied!'
                              : 'Copy short illustrated summary prompt (ChatGPT / Gemini / Claude)'
                          }
                        >
                          {isCopied ? <Check size={13} /> : <Copy size={13} />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
          )}

          <StoryMap
            slice={currentSlice}
            visibleEvents={hasMatches ? currentSlice.events : []}
            selectedEventId={selectedEvent?.id ?? null}
            focusedMarkerId={focusedMarkerId}
            focusedRouteIndex={focusedRouteIndex}
            focusedSubBattleId={focusedSubBattleId}
            studiedIds={studiedIds}
            recallMode={recallMode}
            theme={theme}
            isMobile={isMobile}
            mobileAutoFollow={mobileAutoFollow}
            mobileShowGeoExtras={mobileShowGeoExtras}
            mobileShowAncientNames={mobileShowAncientNames}
            mobileShowStateBorders={mobileShowStateBorders}
            mobileShowAllPins={mobileShowAllPins}
            onSelectEvent={handleSelectEvent}
            onSelectMarker={handleSelectMarker}
            onSelectRoute={handleSelectRoute}
            onSelectSubBattle={handleSelectSubBattle}
            onSelectBattle={handleSelectBattle}
          />

          {!isMobile && !drawerOpen && selectedEvent && (
            <button
              type="button"
              className="reopen-drawer-btn"
              onClick={() => setDrawerOpen(true)}
            >
              Open Study Card: {selectedEvent.title.slice(0, 32)}…
            </button>
          )}

          {isMobile && copiedPromptId && (
            <div className="mobile-copy-toast" role="status" aria-live="polite">
              <Check size={14} />
              <span>Study prompt copied to clipboard</span>
            </div>
          )}
        </div>

        {!isMobile && drawerOpen && (
          <EventReaderDrawer
            event={selectedEvent}
            focusedMarkerId={focusedMarkerId}
            focusedRouteIndex={focusedRouteIndex}
            focusedSubBattleId={focusedSubBattleId}
            recallMode={recallMode}
            isStudied={selectedEvent ? studiedIds.has(selectedEvent.id) : false}
            onToggleStudied={toggleStudied}
            onSelectMarker={(mId) => {
              setFocusedMarkerId(mId);
              setFocusedRouteIndex(null);
              setFocusedSubBattleId(null);
            }}
            onSelectRoute={(rIdx) => {
              setFocusedRouteIndex(rIdx);
              setFocusedMarkerId(null);
              setFocusedSubBattleId(null);
            }}
            onSelectSubBattle={(sbId) => {
              setFocusedSubBattleId(sbId);
              setFocusedMarkerId(null);
              setFocusedRouteIndex(null);
            }}
            onPrevEvent={() => stepEvent(-1)}
            onNextEvent={() => stepEvent(1)}
            hasPrevEvent={currentFlatIdx > 0}
            hasNextEvent={
              currentFlatIdx !== -1 && currentFlatIdx < flatFilteredEvents.length - 1
            }
            eventPositionLabel={
              currentFlatIdx !== -1 ? `${currentFlatIdx + 1} / ${flatFilteredEvents.length}` : undefined
            }
            drawerHalf={drawerHalf}
            onToggleDrawerHalf={() => setDrawerHalf((v) => !v)}
            isPromptCopied={selectedEvent ? copiedPromptId === selectedEvent.id : false}
            onCopyPrompt={selectedEvent ? () => void handleCopyPrompt(selectedEvent) : undefined}
            onClose={() => setDrawerOpen(false)}
          />
        )}
      </main>

      {/* Mobile Bottom Action Bar (Full Era Overview + Next Event right on the map page) */}
      {isMobile ? (
        <nav className="mobile-bottom-bar" aria-label="Event navigation">
          <button
            type="button"
            className="mobile-nav-icon-btn"
            disabled={currentFlatIdx <= 0}
            onClick={() => stepEvent(-1)}
            aria-label="Previous Event"
            title="Previous Event"
          >
            <ArrowLeft size={18} />
          </button>

          <button
            type="button"
            className="mobile-overview-btn"
            disabled={!selectedEvent}
            onClick={() => setMobileSheet('overview')}
          >
            <BookOpen size={16} />
            <span>Show Full Era Overview</span>
          </button>

          <button
            type="button"
            className="mobile-next-btn"
            disabled={currentFlatIdx === -1 || currentFlatIdx >= flatFilteredEvents.length - 1}
            onClick={() => stepEvent(1)}
          >
            <span>Next Event</span>
            <ArrowRight size={16} />
          </button>
        </nav>
      ) : (
        /* Bottom Chronological Timeline (Desktop) */
        <TimelineBar
          slices={filteredSlices}
          currentIndex={safeSliceIndex}
          studiedIds={studiedIds}
          isPlaying={isPlaying}
          onSelectSlice={handleSelectSlice}
          onTogglePlay={() => setIsPlaying((p) => !p)}
        />
      )}

      {/* Mobile Focused Place / Route / Battle Sheet */}
      {isMobile &&
        selectedEvent &&
        (mobileSheet === 'marker' || mobileSheet === 'route' || mobileSheet === 'battle') && (
          <MobilePlaceSheet
            event={selectedEvent}
            mode={mobileSheet}
            marker={focusedMarkerObj}
            route={focusedRouteObj}
            focusedSubBattleId={focusedSubBattleId}
            onSelectSubBattle={(sbId) => {
              setFocusedSubBattleId(sbId);
            }}
            onClose={() => {
              setMobileSheet('none');
            }}
          />
        )}

      {/* Mobile Full Era Overview Reader Overlay */}
      {isMobile && mobileSheet === 'overview' && (
        <div className="mobile-reader-modal" role="dialog" aria-modal="true" aria-label="Full Era Overview">
          <EventReaderDrawer
            event={selectedEvent}
            focusedMarkerId={focusedMarkerId}
            focusedRouteIndex={focusedRouteIndex}
            focusedSubBattleId={focusedSubBattleId}
            recallMode={recallMode}
            isStudied={selectedEvent ? studiedIds.has(selectedEvent.id) : false}
            onToggleStudied={toggleStudied}
            onSelectMarker={(mId) => {
              setFocusedMarkerId(mId);
              setFocusedRouteIndex(null);
              setFocusedSubBattleId(null);
            }}
            onSelectRoute={(rIdx) => {
              setFocusedRouteIndex(rIdx);
              setFocusedMarkerId(null);
              setFocusedSubBattleId(null);
            }}
            onSelectSubBattle={(sbId) => {
              setFocusedSubBattleId(sbId);
              setFocusedMarkerId(null);
              setFocusedRouteIndex(null);
            }}
            onPrevEvent={() => stepEvent(-1, true)}
            onNextEvent={() => stepEvent(1, true)}
            hasPrevEvent={currentFlatIdx > 0}
            hasNextEvent={
              currentFlatIdx !== -1 && currentFlatIdx < flatFilteredEvents.length - 1
            }
            eventPositionLabel={
              currentFlatIdx !== -1 ? `${currentFlatIdx + 1} / ${flatFilteredEvents.length}` : undefined
            }
            isPromptCopied={selectedEvent ? copiedPromptId === selectedEvent.id : false}
            onCopyPrompt={selectedEvent ? () => void handleCopyPrompt(selectedEvent) : undefined}
            isMobile
            onClose={() => setMobileSheet('none')}
          />
        </div>
      )}

      {/* Mobile Hamburger Menu (Timeline Selector + Search + Filters + Map/Study Options) */}
      {isMobile && (
        <MobileMenuDrawer
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          slices={filteredSlices}
          currentSliceIndex={safeSliceIndex}
          selectedEvent={selectedEvent}
          isCurrentStudied={selectedEvent ? studiedIds.has(selectedEvent.id) : false}
          onToggleCurrentStudied={() => {
            if (selectedEvent) toggleStudied(selectedEvent.id);
          }}
          onSelectEvent={handleSelectEvent}
          studiedIds={studiedIds}
          isPlaying={isPlaying}
          onSelectSlice={handleSelectSlice}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          searchQuery={searchQuery}
          onChangeSearch={(q) => {
            setSearchQuery(q);
            handleFilterChangeReset();
          }}
          examFilter={examFilter}
          kindFilter={kindFilter}
          onlyUnstudied={onlyUnstudied}
          onChangeExamFilter={(f) => {
            setExamFilter(f);
            handleFilterChangeReset();
          }}
          onChangeKindFilter={(k) => {
            setKindFilter(k);
            handleFilterChangeReset();
          }}
          onChangeOnlyUnstudied={(v) => {
            setOnlyUnstudied(v);
            handleFilterChangeReset();
          }}
          onResetFilters={() => {
            setSearchQuery('');
            setExamFilter('ALL');
            setKindFilter('ALL');
            setOnlyUnstudied(false);
            handleFilterChangeReset();
          }}
          recallMode={recallMode}
          onToggleRecall={() => setRecallMode((v) => !v)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          autoFollow={mobileAutoFollow}
          onToggleAutoFollow={() => setMobileAutoFollow((v) => !v)}
          showGeoExtras={mobileShowGeoExtras}
          onToggleGeoExtras={() => setMobileShowGeoExtras((v) => !v)}
          showAncientNames={mobileShowAncientNames}
          onToggleAncientNames={() => setMobileAncientNamesOverride(!mobileShowAncientNames)}
          showStateBorders={mobileShowStateBorders}
          onToggleStateBorders={() => setMobileShowStateBorders((v) => !v)}
          showAllPins={mobileShowAllPins}
          onToggleShowAllPins={() => setMobileShowAllPins((v) => !v)}
          onExportProgress={exportProgress}
          onTriggerImport={() => importInputRef.current?.click()}
        />
      )}
    </div>
  );
}

export default App;
