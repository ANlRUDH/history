import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Compass,
  Copy,
  MapPin,
  Maximize2,
  Minimize2,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import type { HistoryEvent } from '../types';
import { assetUrl } from '../utils/assetUrl';
import { MarkerSceneArtwork, RouteSceneArtwork } from './MarkerSceneArtwork';

interface EventReaderDrawerProps {
  event: HistoryEvent | null;
  focusedMarkerId: string | null;
  focusedRouteIndex: number | null;
  focusedSubBattleId: string | null;
  recallMode?: boolean;
  isStudied: boolean;
  onToggleStudied: (id: string) => void;
  onSelectMarker: (markerId: string | null) => void;
  onSelectRoute: (routeIdx: number | null) => void;
  onSelectSubBattle: (subBattleId: string | null) => void;
  onPrevEvent: () => void;
  onNextEvent: () => void;
  hasPrevEvent: boolean;
  hasNextEvent: boolean;
  eventPositionLabel?: string;
  drawerHalf?: boolean;
  onToggleDrawerHalf?: () => void;
  isPromptCopied?: boolean;
  onCopyPrompt?: () => void;
  isMobile?: boolean;
  onClose: () => void;
}

const KIND_LABELS: Record<HistoryEvent['kind'], string> = {
  battle: '⚔️ Battle / Conflict',
  empire: '👑 Empire & Reign',
  site: '🏛️ Sites & Culture',
  movement: '🔥 Mass Movement',
  route: '🧭 Expedition / Route',
  act: '📜 Decree / Act',
};

export function EventReaderDrawer({
  event,
  focusedMarkerId,
  focusedRouteIndex,
  focusedSubBattleId,
  recallMode = false,
  isStudied,
  onToggleStudied,
  onSelectMarker,
  onSelectRoute,
  onSelectSubBattle,
  onPrevEvent,
  onNextEvent,
  hasPrevEvent,
  hasNextEvent,
  eventPositionLabel,
  drawerHalf = false,
  onToggleDrawerHalf,
  isPromptCopied = false,
  onCopyPrompt,
  isMobile = false,
  onClose,
}: EventReaderDrawerProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [event?.id, focusedMarkerId, focusedRouteIndex]);

  if (!event) {
    return (
      <aside className="reader-drawer reader-empty">
        <div className="empty-card">
          <Sparkles size={32} className="empty-icon" />
          <h3>Click any Event, Pin, or Route on the Map</h3>
          <p>
            Explore cartoon battle arcs, empire borders, and clickable landmarks across India —
            then read the full exam-ready story here.
          </p>
        </div>
      </aside>
    );
  }

  const focusedMarker = focusedMarkerId
    ? event.markers?.find((m) => m.id === focusedMarkerId) ?? null
    : null;
  const focusedRoute =
    focusedRouteIndex !== null && event.routes?.[focusedRouteIndex]
      ? event.routes[focusedRouteIndex]
      : null;

  const subBattles = event.subBattles ?? [];
  const activeSubBattle =
    subBattles.length > 0
      ? subBattles.find((sb) => sb.id === focusedSubBattleId) ?? subBattles[0]
      : null;
  const activeSubIndex = activeSubBattle ? subBattles.indexOf(activeSubBattle) : -1;
  const displayedBattle = activeSubBattle ?? event.battle;

  const hasMapPoints = (event.markers?.length ?? 0) > 0 || (event.routes?.length ?? 0) > 0;

  return (
    <aside className={`reader-drawer ${isMobile ? 'mobile-reader-overlay' : ''}`}>
      {/* Sticky Drawer Header (Desktop shows badges & actions; Mobile shows clean Close bar only) */}
      {isMobile ? (
        <div className="drawer-topbar mobile-overview-topbar">
          <span className="mobile-overview-head-title">Full Era Overview</span>
          <button
            type="button"
            className="mobile-sheet-close"
            onClick={onClose}
            aria-label="Close Full Era Overview"
          >
            <X size={18} />
            <span>Close</span>
          </button>
        </div>
      ) : (
        <div className="drawer-topbar">
          <div className="drawer-badges">
            <span className="kind-pill">{KIND_LABELS[event.kind]}</span>
            <span className="year-pill">{event.yearLabel}</span>
            {event.exams.map((ex) => (
              <span key={ex} className={`exam-pill exam-${ex.toLowerCase()}`}>
                {ex}
              </span>
            ))}
          </div>
          <div className="drawer-topbar-actions">
            {onCopyPrompt && (
              <button
                type="button"
                className={`drawer-width-btn ${isPromptCopied ? 'copied' : ''}`}
                onClick={onCopyPrompt}
                title={
                  isPromptCopied
                    ? 'AI summary prompt copied!'
                    : 'Copy short illustrated summary prompt (ChatGPT / Gemini / Claude)'
                }
              >
                {isPromptCopied ? <Check size={13} /> : <Copy size={13} />}
                <span>{isPromptCopied ? 'Copied' : 'Prompt'}</span>
              </button>
            )}
            {onToggleDrawerHalf && (
              <button
                type="button"
                className={`drawer-width-btn ${drawerHalf ? 'active' : ''}`}
                onClick={onToggleDrawerHalf}
                title={drawerHalf ? 'Restore normal panel width' : 'Expand panel to half screen (50%)'}
              >
                {drawerHalf ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                <span>{drawerHalf ? 'Standard' : '50% View'}</span>
              </button>
            )}
            <button type="button" className="icon-close" onClick={onClose} title="Close panel">
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Body */}
      <div className="drawer-scroll" ref={scrollRef}>
        {/* Focused Landmark / Site Spotlight (appears when user clicks a map pin like Lothal!) */}
        {focusedMarker && (
          <div className="spotlight-card">
            <div className="spotlight-head">
              <span>📍 Focused Site / Landmark</span>
              <button
                type="button"
                className="spotlight-clear"
                onClick={() => onSelectMarker(null)}
              >
                Show Full Era Overview
              </button>
            </div>
            <MarkerSceneArtwork marker={focusedMarker} />
            <div className="spotlight-body">
              <h4>{focusedMarker.label}</h4>
              {focusedMarker.sublabel && (
                <div className="spotlight-sub">{focusedMarker.sublabel}</div>
              )}
              <p>{focusedMarker.detail || focusedMarker.sublabel}</p>
              {focusedMarker.facts && focusedMarker.facts.length > 0 && (
                <ul className="spotlight-facts">
                  {focusedMarker.facts.map((fct) => (
                    <li key={fct}>{fct}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Focused Route / Arrow Spotlight (appears when user clicks an arrow on the map!) */}
        {focusedRoute && (
          <div className="spotlight-card route-spotlight">
            <div className="spotlight-head">
              <span>🧭 Focused Route / Movement Arrow</span>
              <button
                type="button"
                className="spotlight-clear"
                onClick={() => onSelectRoute(null)}
              >
                Show Full Era Overview
              </button>
            </div>
            <RouteSceneArtwork route={focusedRoute} />
            <div className="spotlight-body">
              <h4>{focusedRoute.label}</h4>
              <p>{focusedRoute.detail || event.story.whatHappened}</p>
              {focusedRoute.facts && focusedRoute.facts.length > 0 && (
                <ul className="spotlight-facts">
                  {focusedRoute.facts.map((fct) => (
                    <li key={fct}>{fct}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Era Storybook Banner Artwork */}
        <div className="art-frame">
          <img src={assetUrl(event.artImage)} alt={event.title} loading="lazy" />
          <div className="art-caption">{event.artCaption}</div>
        </div>

        <h2 className="event-title">{event.title}</h2>
        <p className="event-teaser">
          {recallMode
            ? 'Recall Mode active — try recalling rulers, outcome & dates before turning off Recall Mode.'
            : event.teaser}
        </p>

        {/* Interactive Site & Route Explorer Strip (Desktop) */}
        {!isMobile && hasMapPoints && (
          <div className="explorer-box">
            <div className="explorer-title">
              <Compass size={14} />
              <span>Click any point or arrow to inspect its dedicated details & art:</span>
            </div>
            <div className="explorer-chips">
              {(event.routes ?? []).map((r, rIdx) => (
                <button
                  key={`exp-r-${rIdx}`}
                  type="button"
                  className={`exp-chip route-chip ${
                    focusedRouteIndex === rIdx ? 'active' : ''
                  }`}
                  onClick={() =>
                    onSelectRoute(focusedRouteIndex === rIdx ? null : rIdx)
                  }
                >
                  🧭 {r.label.length > 36 ? `${r.label.slice(0, 34)}…` : r.label}
                </button>
              ))}
              {(event.markers ?? []).map((m) => (
                <button
                  key={`exp-m-${m.id}`}
                  type="button"
                  className={`exp-chip ${focusedMarkerId === m.id ? 'active' : ''}`}
                  onClick={() =>
                    onSelectMarker(focusedMarkerId === m.id ? null : m.id)
                  }
                >
                  📍 {m.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Cartoon Matchup Card for Battles */}
        {displayedBattle && (
          <div className="battle-vs-card">
            <div className="vs-header">
              <Swords size={16} />
              <span>
                {subBattles.length > 0
                  ? `Campaign Clash (${activeSubIndex + 1} of ${subBattles.length}) — Click to Switch on Map`
                  : 'Who Attacked Whom — Tactical Snapshot'}
              </span>
            </div>

            {subBattles.length > 0 && (
              <div className="subbattle-stepper" role="tablist" aria-label="Individual Campaign Clashes">
                {subBattles.map((sb) => {
                  const isAct = sb.id === activeSubBattle?.id;
                  const shortName = sb.title.split('(')[0].trim();
                  return (
                    <button
                      key={sb.id}
                      type="button"
                      role="tab"
                      aria-selected={isAct}
                      className={`subbattle-chip ${isAct ? 'active' : ''}`}
                      onClick={() => onSelectSubBattle(sb.id)}
                      title={`${sb.title} (${sb.year})`}
                    >
                      <span className="sb-year">{sb.year}</span>
                      <span className="sb-name">{shortName}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeSubBattle && (
              <div className="subbattle-active-bar">
                <strong>{activeSubBattle.title}</strong>
                <span>{activeSubBattle.year}</span>
              </div>
            )}

            <div className="vs-grid">
              <div
                className={`side-box ${
                  displayedBattle.winner === 'attacker' ? 'side-winner' : ''
                }`}
                style={{ borderColor: displayedBattle.attacker.color }}
              >
                <div className="side-role">ATTACKER</div>
                <div className="side-emoji">{displayedBattle.attacker.badge}</div>
                <div className="side-name">{displayedBattle.attacker.name}</div>
                <div className="side-leader">{displayedBattle.attacker.leader}</div>
                {displayedBattle.winner === 'attacker' && (
                  <span className="winner-tag">👑 Victor</span>
                )}
              </div>

              <div className="vs-bolt">VS</div>

              <div
                className={`side-box ${
                  displayedBattle.winner === 'defender' ? 'side-winner' : ''
                }`}
                style={{ borderColor: displayedBattle.defender.color }}
              >
                <div className="side-role">DEFENDER</div>
                <div className="side-emoji">{displayedBattle.defender.badge}</div>
                <div className="side-name">{displayedBattle.defender.name}</div>
                <div className="side-leader">{displayedBattle.defender.leader}</div>
                {displayedBattle.winner === 'defender' && (
                  <span className="winner-tag">👑 Victor</span>
                )}
              </div>
            </div>
            <div className="vs-outcome">
              <Shield size={14} />
              <span>{displayedBattle.outcomeTag}</span>
            </div>
            {activeSubBattle?.summary && (
              <p className="subbattle-summary">{activeSubBattle.summary}</p>
            )}
          </div>
        )}

        {/* Narrative Teaching Sections */}
        <section className="story-block">
          <h3>
            <BookOpen size={16} /> Backdrop — How It Started
          </h3>
          <p>{event.story.backdrop}</p>
        </section>

        <section className="story-block">
          <h3>
            <MapPin size={16} /> What Happened
          </h3>
          <p>{event.story.whatHappened}</p>
        </section>

        <section className="story-block highlight-turning">
          <h3>
            <Sparkles size={16} /> Turning Point & Significance
          </h3>
          <p>{event.story.whyItMatters}</p>
        </section>

        {event.story.andhraAngle && (
          <section className="callout-box callout-ap">
            <div className="callout-title">📍 Andhra Pradesh, Telangana & Deccan Angle (APPSC G1 & G2)</div>
            <p>{event.story.andhraAngle}</p>
          </section>
        )}

        {event.story.mainsAngle && (
          <section className="callout-box callout-mains">
            <div className="callout-title">✍️ Analytical Perspective (APPSC G1 Mains)</div>
            <p>{event.story.mainsAngle}</p>
          </section>
        )}

        {/* Visual Breakdown Grid */}
        {event.visualBreakdown && (
          <section className="visual-grid-box">
            <div className="vb-title">{event.visualBreakdown.title}</div>
            <div className="vb-cards">
              {event.visualBreakdown.items.map((item) => (
                <div key={item.heading} className="vb-card">
                  <div className="vb-card-head">
                    <strong>{item.heading}</strong>
                    {item.badge && <span className="vb-badge">{item.badge}</span>}
                  </div>
                  <p>{item.detail}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* High-Yield Exam Facts */}
        <section className="facts-box">
          <div className="facts-title">High-Yield Revision Notes</div>
          <dl>
            {event.keyFacts.map((f) => (
              <div key={f.label} className="fact-row">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Key Personalities */}
        <section className="people-box">
          <div className="people-title">
            <Users size={15} /> Key Personalities
          </div>
          <div className="people-chips">
            {event.personalities.map((p) => (
              <span key={p} className="person-chip">
                {p}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Sticky Drawer Footer: Progress + Prev/Next Event (Desktop only; Mobile keeps view pure) */}
      {!isMobile && (
        <div className="drawer-footer">
          <button
            type="button"
            className={`studied-btn ${isStudied ? 'done' : ''}`}
            onClick={() => onToggleStudied(event.id)}
          >
            {isStudied ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            <span>{isStudied ? 'Studied' : 'Mark Studied'}</span>
          </button>

          {eventPositionLabel && (
            <span className="drawer-pos-pill" title="Current event position in filtered list">
              {eventPositionLabel}
            </span>
          )}

          <div className="nav-pair">
            <button
              type="button"
              className="nav-btn"
              disabled={!hasPrevEvent}
              onClick={onPrevEvent}
            >
              <ArrowLeft size={15} />
              <span>Prev Event</span>
            </button>
            <button
              type="button"
              className="nav-btn primary"
              disabled={!hasNextEvent}
              onClick={onNextEvent}
            >
              <span>Next Event</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
