export type EraId = 'ancient' | 'medieval' | 'modern' | 'post';

export type EventKind =
  | 'battle'
  | 'empire'
  | 'site'
  | 'movement'
  | 'route'
  | 'act';

export type ExamTag = 'G1' | 'G2' | 'CGL' | 'AP';

export interface GeoPoint {
  lon: number;
  lat: number;
}

export interface BattleSide {
  name: string;
  leader: string;
  color: string;
  badge: string; // emoji or short icon token
  origin: GeoPoint;
}

export interface BattleConflict {
  attacker: BattleSide;
  defender: BattleSide;
  clashPoint: GeoPoint;
  winner: 'attacker' | 'defender' | 'treaty' | 'stalemate';
  outcomeTag: string;
}

export interface SubBattle extends BattleConflict {
  id: string;
  title: string;
  year: string;
  summary?: string;
}

export type MarkerSceneType =
  | 'dockyard'
  | 'citadel'
  | 'stupa'
  | 'temple'
  | 'fort'
  | 'university'
  | 'edict'
  | 'press'
  | 'congress'
  | 'revolt'
  | 'mahajanapada'
  | 'dig'
  | 'tajmahal'
  | 'qutb'
  | 'chariot'
  | 'vimana';

export interface MapMarker {
  id: string;
  label: string;
  sublabel?: string;
  point: GeoPoint;
  icon: 'fort' | 'temple' | 'scroll' | 'crown' | 'spark' | 'dig' | 'press' | 'congress';
  color?: string;
  sceneType?: MarkerSceneType;
  artImage?: string;
  detail?: string;
  facts?: string[];
}

export interface MapRoute {
  id?: string;
  label: string;
  points: GeoPoint[];
  color: string;
  dashed?: boolean;
  detail?: string;
  facts?: string[];
}

export interface KingdomTerritory {
  id: string;
  name: string;
  capital?: { name: string; point: GeoPoint };
  color: string;
  /** Rough polygon coordinates [lon, lat] outlining the kingdom's historical reach */
  polygon: GeoPoint[];
}

export interface DetailFact {
  label: string;
  value: string;
}

export interface HistoryEvent {
  id: string;
  sliceId: string;
  title: string;
  yearLabel: string;
  kind: EventKind;
  exams: ExamTag[];
  /** Primary focus point on the map for auto-panning / selection */
  focus: GeoPoint;
  /** Optional conflict animation: attacker marching arrow -> defender shield + clash burst */
  battle?: BattleConflict;
  /** Optional multi-battle breakdown for campaigns with 2–4 distinct wars */
  subBattles?: SubBattle[];
  /** Optional route(s) drawn on the map (Dandi March, Hiuen Tsang, INA, Samudragupta, etc.) */
  routes?: MapRoute[];
  /** Optional site/city/hub markers shown on the map */
  markers?: MapMarker[];
  /** Optional territory blob(s) highlighted for this specific event */
  territories?: KingdomTerritory[];
  /** Short 1-line hook shown on map tooltip & active-era tray */
  teaser: string;
  /** Era art image path under /art/ */
  artImage: string;
  artCaption: string;
  /** Rich story & study breakdown shown inside the Detail Reader Drawer */
  story: {
    backdrop: string;
    whatHappened: string;
    whyItMatters: string;
    mainsAngle?: string;
    andhraAngle?: string;
  };
  keyFacts: DetailFact[];
  personalities: string[];
  /** Diagram or quick structured comparison rows rendered inside the card */
  visualBreakdown?: {
    title: string;
    items: { heading: string; detail: string; badge?: string }[];
  };
}

export interface TimeSlice {
  id: string;
  index: number;
  era: EraId;
  periodLabel: string;
  shortYear: string;
  headline: string;
  summary: string;
  /** Background empires active during this entire time slice */
  ambientTerritories?: KingdomTerritory[];
  events: HistoryEvent[];
}
