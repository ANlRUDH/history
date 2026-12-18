import { useEffect } from 'react';
import { Shield, Swords, X } from 'lucide-react';
import type { HistoryEvent, MapMarker, MapRoute } from '../types';
import { MarkerSceneArtwork, RouteSceneArtwork } from './MarkerSceneArtwork';

interface MobilePlaceSheetProps {
  event: HistoryEvent;
  mode: 'marker' | 'route' | 'battle';
  marker?: MapMarker | null;
  route?: MapRoute | null;
  focusedSubBattleId: string | null;
  onSelectSubBattle: (subBattleId: string) => void;
  onClose: () => void;
}

export function MobilePlaceSheet({
  event,
  mode,
  marker,
  route,
  focusedSubBattleId,
  onSelectSubBattle,
  onClose,
}: MobilePlaceSheetProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const subBattles = event.subBattles ?? [];
  const activeSubBattle =
    subBattles.length > 0
      ? subBattles.find((sb) => sb.id === focusedSubBattleId) ?? subBattles[0]
      : null;
  const activeSubIndex = activeSubBattle ? subBattles.indexOf(activeSubBattle) : -1;
  const displayedBattle = activeSubBattle ?? event.battle;

  const headerTitle =
    mode === 'marker'
      ? '📍 Marked Site / Landmark'
      : mode === 'route'
      ? '🧭 Expedition / Route'
      : '⚔️ Battle Clash';

  return (
    <div
      className="mobile-sheet-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={headerTitle}
    >
      <section className="mobile-place-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="mobile-sheet-handle" aria-hidden="true" />
        <div className={`mobile-sheet-head ${mode === 'route' ? 'is-route' : ''}`}>
          <span className="mobile-sheet-badge">{headerTitle}</span>
          <button
            type="button"
            className="mobile-sheet-close"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={18} />
            <span>Close</span>
          </button>
        </div>

        <div className="mobile-sheet-body">
          {mode === 'marker' && marker && (
            <>
              <MarkerSceneArtwork marker={marker} />
              <div className="spotlight-body">
                <h4>{marker.label}</h4>
                {marker.sublabel && <div className="spotlight-sub">{marker.sublabel}</div>}
                <p>{marker.detail || marker.sublabel || event.story.whatHappened}</p>
                {marker.facts && marker.facts.length > 0 && (
                  <ul className="spotlight-facts">
                    {marker.facts.map((fct) => (
                      <li key={fct}>{fct}</li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          {mode === 'route' && route && (
            <>
              <RouteSceneArtwork route={route} />
              <div className="spotlight-body">
                <h4>{route.label}</h4>
                <p>{route.detail || event.story.whatHappened}</p>
                {route.facts && route.facts.length > 0 && (
                  <ul className="spotlight-facts">
                    {route.facts.map((fct) => (
                      <li key={fct}>{fct}</li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          {mode === 'battle' && displayedBattle && (
            <div className="mobile-battle-wrap">
              <div className="battle-vs-card">
                <div className="vs-header">
                  <Swords size={16} />
                  <span>
                    {subBattles.length > 0
                      ? `Campaign Clash (${activeSubIndex + 1} of ${subBattles.length})`
                      : event.title}
                  </span>
                </div>

                {subBattles.length > 0 && (
                  <div className="subbattle-stepper" role="tablist" aria-label="Campaign Clashes">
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
              {!activeSubBattle && <p className="mobile-battle-teaser">{event.teaser}</p>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
