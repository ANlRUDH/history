import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { curveCatmullRom, curveCatmullRomClosed, line as d3Line } from 'd3-shape';
import * as topojson from 'topojson-client';
import worldAtlas from 'world-atlas/countries-50m.json';
import { Compass, Layers, LocateFixed, MapPin, Minus, Plus, RotateCcw, ScrollText } from 'lucide-react';
import indiaTopo from '../data/india-topo.json';
import { MAJOR_RIVERS, MOUNTAIN_RANGES, PASSES_AND_LANDMARKS } from '../data/geoData';
import type { GeoPoint, HistoryEvent, KingdomTerritory, MapMarker, TimeSlice } from '../types';

interface StoryMapProps {
  slice: TimeSlice;
  visibleEvents: HistoryEvent[];
  selectedEventId: string | null;
  focusedMarkerId: string | null;
  focusedRouteIndex: number | null;
  focusedSubBattleId: string | null;
  studiedIds: Set<string>;
  recallMode: boolean;
  theme: 'light' | 'dark';
  isMobile?: boolean;
  mobileShowGeoExtras?: boolean;
  mobileShowAncientNames?: boolean;
  mobileShowStateBorders?: boolean;
  mobileAutoFollow?: boolean;
  mobileShowAllPins?: boolean;
  onSelectEvent: (ev: HistoryEvent) => void;
  onSelectMarker: (ev: HistoryEvent, markerId: string) => void;
  onSelectRoute: (ev: HistoryEvent, routeIndex: number) => void;
  onSelectSubBattle: (ev: HistoryEvent, subBattleId: string) => void;
  onSelectBattle?: (ev: HistoryEvent) => void;
}

const VIEW_W = 1000;
const VIEW_H = 820;

const NEIGHBOR_COUNTRIES = new Set([
  'Pakistan',
  'Afghanistan',
  'Nepal',
  'Bhutan',
  'Bangladesh',
  'Sri Lanka',
  'Myanmar',
  'China',
  'Iran',
  'Turkmenistan',
  'Uzbekistan',
  'Tajikistan',
]);

function markerGlyph(icon: MapMarker['icon']): string {
  switch (icon) {
    case 'fort':
      return '🏰';
    case 'temple':
      return '🛕';
    case 'scroll':
      return '📜';
    case 'crown':
      return '👑';
    case 'spark':
      return '🔥';
    case 'dig':
      return '🏺';
    case 'press':
      return '📰';
    case 'congress':
      return '🇮🇳';
  }
}

interface RectBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function boxesOverlap(a: RectBox, b: RectBox): boolean {
  return !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
}

function boxOverlapArea(a: RectBox, b: RectBox): number {
  const ox = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
  const oy = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1);
  return ox > 0 && oy > 0 ? ox * oy : 0;
}

/** Trim redundant secondary parenthetical names on crowded map clusters (>= 8 pins) */
function compactMapLabel(label: string, compact: boolean): string {
  if (compact) {
    const paren = label.match(/^([^(]+)\(([^)]+)\)(.*)$/);
    if (paren) {
      const head = paren[1].trim();
      const innerFirst = paren[2].split('/')[0].trim();
      const rebuilt = `${head} (${innerFirst})`;
      if (rebuilt.length <= 21) return rebuilt;
      if (head.length <= 18) return head;
    }
    return label.length > 20 ? `${label.slice(0, 18)}…` : label;
  }
  return label.length > 28 ? `${label.slice(0, 26)}…` : label;
}

export function StoryMap({
  slice,
  visibleEvents,
  selectedEventId,
  focusedMarkerId,
  focusedRouteIndex,
  focusedSubBattleId,
  studiedIds,
  recallMode,
  theme,
  isMobile = false,
  mobileShowGeoExtras,
  mobileShowAncientNames,
  mobileShowStateBorders,
  mobileAutoFollow,
  mobileShowAllPins,
  onSelectEvent,
  onSelectMarker,
  onSelectRoute,
  onSelectSubBattle,
  onSelectBattle,
}: StoryMapProps) {
  const isDark = theme === 'dark';
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [autoFollowState, setAutoFollow] = useState(true);
  const [showGeoExtrasState, setShowGeoExtras] = useState(true);
  const [ancientNamesOverride, setAncientNamesOverride] = useState<boolean | null>(null);
  const [showStateBordersState, setShowStateBorders] = useState(true);
  const [showAllSimultaneousState, setShowAllSimultaneous] = useState(false);

  const autoFollow = isMobile && mobileAutoFollow !== undefined ? mobileAutoFollow : autoFollowState;
  const showGeoExtras =
    isMobile && mobileShowGeoExtras !== undefined ? mobileShowGeoExtras : showGeoExtrasState;
  const showAncientNames =
    isMobile && mobileShowAncientNames !== undefined
      ? mobileShowAncientNames
      : ancientNamesOverride ?? slice.era === 'ancient';
  const showStateBorders =
    isMobile && mobileShowStateBorders !== undefined
      ? mobileShowStateBorders
      : showStateBordersState;
  const showAllSimultaneous =
    isMobile && mobileShowAllPins !== undefined
      ? mobileShowAllPins
      : showAllSimultaneousState;

  const [hoveredMarkerKey, setHoveredMarkerKey] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const touchRef = useRef<
    | { mode: 'pan'; x: number; y: number; panX: number; panY: number }
    | { mode: 'pinch'; dist: number; startZoom: number }
    | null
  >(null);
  const panRef = useRef(pan);
  panRef.current = pan;
  const animFrameRef = useRef<number | null>(null);

  const cancelCameraAnim = useCallback(() => {
    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  const centerShiftRatio = isMobile ? 0.5 : 0.62;
  const centerYOffset = isMobile ? -6 : 12;

  const projection = useMemo(
    () =>
      geoMercator()
        .center([79.2, 22.6])
        .scale(1160)
        .translate([VIEW_W * centerShiftRatio, VIEW_H / 2 + centerYOffset]),
    [centerShiftRatio, centerYOffset]
  );

  const pathGen = useMemo(() => geoPath().projection(projection), [projection]);

  const { neighborFeatures, stateFeatures } = useMemo(() => {
    const wTopo = worldAtlas as unknown as Parameters<typeof topojson.feature>[0];
    const wObj = (
      worldAtlas as unknown as {
        objects: { countries: Parameters<typeof topojson.feature>[1] };
      }
    ).objects.countries;
    const allWorld = (
      topojson.feature(wTopo, wObj) as unknown as GeoJSON.FeatureCollection
    ).features;
    const neighbors = allWorld.filter((f) => {
      const n = String((f.properties as { name?: string } | null)?.name ?? '');
      return NEIGHBOR_COUNTRIES.has(n);
    });

    const iTopo = indiaTopo as unknown as Parameters<typeof topojson.feature>[0];
    const sObj = (
      indiaTopo as unknown as {
        objects: { states: Parameters<typeof topojson.feature>[1] };
      }
    ).objects.states;
    const states = (
      topojson.feature(iTopo, sObj) as unknown as GeoJSON.FeatureCollection
    ).features;

    return { neighborFeatures: neighbors, stateFeatures: states };
  }, []);

  const projectPoint = (pt: GeoPoint): [number, number] => {
    const p = projection([pt.lon, pt.lat]);
    return p ? [p[0], p[1]] : [VIEW_W / 2, VIEW_H / 2];
  };

  const smoothBlobPath = (poly: GeoPoint[]): string => {
    const pts = poly.map(projectPoint);
    const generator = d3Line<[number, number]>()
      .x((d) => d[0])
      .y((d) => d[1])
      .curve(curveCatmullRomClosed.alpha(0.6));
    return generator(pts) || '';
  };

  const smoothOpenPath = (ptsIn: GeoPoint[]): string => {
    const pts = ptsIn.map(projectPoint);
    const generator = d3Line<[number, number]>()
      .x((d) => d[0])
      .y((d) => d[1])
      .curve(curveCatmullRom.alpha(0.5));
    return generator(pts) || '';
  };

  const curvedAttackPath = (from: GeoPoint, to: GeoPoint, stopShort = 15): string => {
    const [x1, y1] = projectPoint(from);
    const [x2, y2] = projectPoint(to);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const offset = Math.min(72, Math.max(24, len * 0.24));
    const cx = mx - (dy / len) * offset;
    const cy = my + (dx / len) * offset;
    // Stop cleanly at the edge of the clash starburst instead of burying the arrowhead inside it
    const tx = x2 - cx;
    const ty = y2 - cy;
    const tLen = Math.hypot(tx, ty) || 1;
    const trim = Math.min(stopShort, tLen * 0.35);
    const ex = x2 - (tx / tLen) * trim;
    const ey = y2 - (ty / tLen) * trim;
    return `M ${x1} ${y1} Q ${cx} ${cy} ${ex} ${ey}`;
  };

  const territoryCentroid = (poly: GeoPoint[]): [number, number] => {
    const pts = poly.map(projectPoint);
    const avgX = pts.reduce((s, p) => s + p[0], 0) / (pts.length || 1);
    const avgY = pts.reduce((s, p) => s + p[1], 0) / (pts.length || 1);
    return [avgX, avgY];
  };

  const activeTerritories: KingdomTerritory[] = useMemo(() => {
    const list: KingdomTerritory[] = [...(slice.ambientTerritories ?? [])];
    for (const ev of visibleEvents) {
      if (ev.territories) {
        list.push(...ev.territories);
      }
    }
    return list;
  }, [slice, visibleEvents]);

  // Separate selected event from background simultaneous events
  const selectedEv =
    visibleEvents.find((e) => e.id === selectedEventId) ?? visibleEvents[0] ?? null;

  const arrowColors = useMemo(() => {
    const set = new Set<string>(['#dc2626', '#f87171', '#0f766e', '#2dd4bf']);
    for (const ev of visibleEvents) {
      if (ev.battle) set.add(ev.battle.attacker.color);
      for (const sb of ev.subBattles ?? []) set.add(sb.attacker.color);
      for (const r of ev.routes ?? []) set.add(r.color);
    }
    return [...set];
  }, [visibleEvents]);

  const arrowId = (color: string) => `arrow-${color.replace(/[^a-zA-Z0-9]/g, '')}`;

  const effectiveZoom = zoom * (isMobile ? 1.35 : 1);
  const vbW = VIEW_W / effectiveZoom;
  const vbH = VIEW_H / effectiveZoom;
  const vbX = (VIEW_W - vbW) / 2 - pan.x;
  const vbY = (VIEW_H - vbH) / 2 - pan.y;

  const invScale = Math.max(0.55, Math.min(1.05, 1 / Math.pow(effectiveZoom, 0.45)));

  // Compute non-overlapping label positions for route pills and markers using outward radial fanning
  const { placedMarkers, routeLabelPos } = useMemo(() => {
    const eventsToShow = showAllSimultaneous
      ? visibleEvents
      : selectedEv
      ? [selectedEv]
      : [];

    const occupied: RectBox[] = [];
    const routeLabelPos = new Map<string, [number, number]>();

    // Reserve space around background event pips
    if (!showAllSimultaneous && visibleEvents.length > 1) {
      for (const ev of visibleEvents) {
        if (ev.id !== selectedEv?.id) {
          const [fx, fy] = projectPoint(ev.focus);
          const r = 13 * invScale;
          occupied.push({ x1: fx - r, y1: fy - r, x2: fx + r, y2: fy + r });
        }
      }
    }

    // Reserve exact battle clash starburst + title pill + attacker/defender crest boxes
    for (const ev of eventsToShow) {
      const evActiveSb =
        ev.subBattles && ev.subBattles.length > 0
          ? ev.id === selectedEv?.id
            ? ev.subBattles.find((s) => s.id === focusedSubBattleId) ?? ev.subBattles[0]
            : ev.subBattles[0]
          : null;
      const evActiveBattle = evActiveSb ?? ev.battle;
      if (evActiveBattle) {
        const [cx, cy] = projectPoint(evActiveBattle.clashPoint);
        const clashText = evActiveSb ? `${evActiveSb.title} (${evActiveSb.year})` : ev.title;
        const clashHalfW = (Math.min(108, clashText.length * 3 + 12) + 3) * invScale;
        occupied.push({
          x1: cx - 19 * invScale,
          y1: cy - 19 * invScale,
          x2: cx + 19 * invScale,
          y2: cy + 19 * invScale,
        });
        occupied.push({
          x1: cx - clashHalfW,
          y1: cy - 36 * invScale,
          x2: cx + clashHalfW,
          y2: cy - 18 * invScale,
        });
        const [ax, ay] = projectPoint(evActiveBattle.attacker.origin);
        occupied.push({
          x1: ax - 55 * invScale,
          y1: ay - 15 * invScale,
          x2: ax + 55 * invScale,
          y2: ay + 31 * invScale,
        });
        const [dx, dy] = projectPoint(evActiveBattle.defender.origin);
        occupied.push({
          x1: dx - 55 * invScale,
          y1: dy - 15 * invScale,
          x2: dx + 55 * invScale,
          y2: dy + 31 * invScale,
        });
      }
    }

    // Reserve marker pin circles first so route pills don't sit on site pins either
    const rawEntries: {
      ev: HistoryEvent;
      marker: MapMarker;
      mx: number;
      my: number;
      isFocused: boolean;
    }[] = [];

    for (const ev of eventsToShow) {
      const list =
        (ev.markers ?? []).length > 0
          ? ev.markers!
          : !ev.battle
          ? [
              {
                id: `${ev.id}-main`,
                label: ev.title.split(':')[0],
                point: ev.focus,
                icon:
                  ev.kind === 'act'
                    ? ('scroll' as const)
                    : ev.kind === 'empire'
                    ? ('crown' as const)
                    : ('spark' as const),
                color: '#1d4ed8',
              },
            ]
          : [];

      for (const m of list) {
        const [rawMx, rawMy] = projectPoint(m.point);
        const coLocated = rawEntries.filter(
          (prev) => Math.hypot(prev.mx - rawMx, prev.my - rawMy) < 15 * invScale
        ).length;
        const angle = coLocated * 2.2;
        const mx = coLocated === 0 ? rawMx : rawMx + Math.cos(angle) * 14 * invScale;
        const my = coLocated === 0 ? rawMy : rawMy + Math.sin(angle) * 14 * invScale;
        const r = 11.5 * invScale;
        occupied.push({ x1: mx - r, y1: my - r, x2: mx + r, y2: my + r });
        rawEntries.push({
          ev,
          marker: m,
          mx,
          my,
          isFocused: ev.id === selectedEv?.id && focusedMarkerId === m.id,
        });
      }
    }

    // Place route labels cleanly avoiding attacker/defender/clash pills and site pins
    for (const ev of eventsToShow) {
      (ev.routes ?? []).forEach((route, rIdx) => {
        const pts = route.points.map(projectPoint);
        const mid = pts[Math.floor(pts.length / 2)] || [VIEW_W / 2, VIEW_H / 2];
        const shortRouteLbl =
          route.label.length > 32 ? `${route.label.slice(0, 30)}…` : route.label;
        const routeHalfW = (Math.min(102, shortRouteLbl.length * 3 + 12) + 3) * invScale;
        const routeHalfH = 9 * invScale;
        const routeOffsets: [number, number][] = [
          [0, ev.battle ? 18 : -12],
          [0, ev.battle ? -20 : 18],
          [-64, -22],
          [64, 22],
          [-84, 22],
          [84, -22],
          [0, -42],
          [0, 42],
          [-115, 0],
          [115, 0],
        ];
        let bestPos: [number, number] = [mid[0], mid[1] + (ev.battle ? 18 : -12) * invScale];
        let bestBox: RectBox = {
          x1: bestPos[0] - routeHalfW,
          y1: bestPos[1] - routeHalfH,
          x2: bestPos[0] + routeHalfW,
          y2: bestPos[1] + routeHalfH,
        };
        let bestPen = Infinity;
        for (const [ox, oy] of routeOffsets) {
          const rx = mid[0] + ox * invScale;
          const ry = mid[1] + oy * invScale;
          if (rx - routeHalfW < (isMobile ? 14 : 235) || rx + routeHalfW > VIEW_W - 12 || ry - routeHalfH < (isMobile ? 28 : 48) || ry + routeHalfH > VIEW_H - 18) {
            continue;
          }
          const box: RectBox = {
            x1: rx - routeHalfW,
            y1: ry - routeHalfH,
            x2: rx + routeHalfW,
            y2: ry + routeHalfH,
          };
          let overlap = 0;
          for (const occ of occupied) {
            if (boxesOverlap(box, occ)) overlap += boxOverlapArea(box, occ);
          }
          if (overlap === 0) {
            bestPos = [rx, ry];
            bestBox = box;
            break;
          }
          const pen = overlap * 10 + Math.hypot(ox, oy) * 0.2;
          if (pen < bestPen) {
            bestPen = pen;
            bestPos = [rx, ry];
            bestBox = box;
          }
        }
        occupied.push(bestBox);
        routeLabelPos.set(`${ev.id}-${rIdx}`, bestPos);
      });
    }

    const isCrowded = rawEntries.length >= 8 && effectiveZoom < 1.45;

    // Order placement: focused pin first, then outer-rim pins outward-in from cluster center
    const ordered = rawEntries
      .map((entry) => {
        const nearby = rawEntries.filter(
          (other) => Math.hypot(other.mx - entry.mx, other.my - entry.my) < 130
        );
        const cx = nearby.reduce((s, o) => s + o.mx, 0) / (nearby.length || 1);
        const cy = nearby.reduce((s, o) => s + o.my, 0) / (nearby.length || 1);
        const distFromCluster = Math.hypot(entry.mx - cx, entry.my - cy);
        const outAngle = Math.atan2(entry.my - cy, entry.mx - cx);
        return { ...entry, clusterSize: nearby.length, distFromCluster, outAngle };
      })
      .sort((a, b) => {
        if (a.isFocused !== b.isFocused) return a.isFocused ? -1 : 1;
        return b.distFromCluster - a.distFromCluster;
      });

    const items: {
      ev: HistoryEvent;
      marker: MapMarker;
      mx: number;
      my: number;
      lx: number;
      ly: number;
      w: number;
      shortText: string;
    }[] = [];

    const hPill = 14;
    const pad = 2.5 * invScale;

    for (const entry of ordered) {
      const { ev, marker, mx, my, isFocused, clusterSize, outAngle } = entry;
      const shortText = compactMapLabel(marker.label, isCrowded && !isFocused);
      const w = Math.max(54, Math.min(168, shortText.length * 5.45 + 16));
      const sw = w * invScale;
      const sh = hPill * invScale;

      // Build candidate offsets across 4 concentric tiers, biased outward from cluster center
      const bearings = 16;
      const angleOrder = Array.from({ length: bearings }, (_, idx) => {
        const a = (idx / bearings) * Math.PI * 2 - Math.PI;
        const diff = Math.abs(Math.atan2(Math.sin(a - outAngle), Math.cos(a - outAngle)));
        return { a, diff };
      }).sort((a, b) => a.diff - b.diff);

      const closeBase: [number, number][] = [
        [0, 19 * invScale],
        [0, -19 * invScale],
        [(sw / 2 + 13 * invScale), 0],
        [-(sw / 2 + 13 * invScale), 0],
        [(sw / 2 + 9 * invScale), 15 * invScale],
        [-(sw / 2 + 9 * invScale), 15 * invScale],
        [(sw / 2 + 9 * invScale), -15 * invScale],
        [-(sw / 2 + 9 * invScale), -15 * invScale],
      ];

      // Sort close candidates by alignment with outward vector if inside a cluster
      const closeSorted =
        clusterSize >= 3
          ? [...closeBase].sort((p, q) => {
              const ap = Math.abs(
                Math.atan2(
                  Math.sin(Math.atan2(p[1], p[0]) - outAngle),
                  Math.cos(Math.atan2(p[1], p[0]) - outAngle)
                )
              );
              const aq = Math.abs(
                Math.atan2(
                  Math.sin(Math.atan2(q[1], q[0]) - outAngle),
                  Math.cos(Math.atan2(q[1], q[0]) - outAngle)
                )
              );
              return ap - aq;
            })
          : closeBase;

      const ringRadii = [34, 56, 82, 110, 140];
      const candidates: [number, number][] = [...closeSorted];
      for (const rBase of ringRadii) {
        for (const { a } of angleOrder) {
          const rx = (rBase + sw * 0.34) * invScale * Math.cos(a);
          const ry = rBase * invScale * Math.sin(a);
          candidates.push([rx, ry]);
        }
      }

      let chosen: [number, number] | null = null;
      let chosenBox: RectBox | null = null;
      let bestPenalty = Infinity;

      for (let ci = 0; ci < candidates.length; ci++) {
        const [ox, oy] = candidates[ci];
        const lx = mx + ox;
        const ly = my + oy;
        // Keep pills inside comfortable visible map region (avoid top HUD & outer off-screen clips)
        if (lx - sw / 2 < (isMobile ? 14 : 235) || lx + sw / 2 > VIEW_W - 12 || ly - sh / 2 < (isMobile ? 28 : 48) || ly + sh / 2 > VIEW_H - 18) {
          continue;
        }
        const box: RectBox = {
          x1: lx - sw / 2 - pad,
          y1: ly - sh / 2 - pad,
          x2: lx + sw / 2 + pad,
          y2: ly + sh / 2 + pad,
        };

        let overlap = 0;
        for (const o of occupied) {
          if (boxesOverlap(box, o)) {
            overlap += boxOverlapArea(box, o);
          }
        }
        if (overlap === 0) {
          chosen = [ox, oy];
          chosenBox = box;
          break;
        }
        const penalty = overlap * 10 + Math.hypot(ox, oy) * 0.15;
        if (penalty < bestPenalty) {
          bestPenalty = penalty;
          chosen = [ox, oy];
          chosenBox = box;
        }
      }

      if (!chosen || !chosenBox) {
        const [ox, oy] = candidates[0];
        chosen = [ox, oy];
        chosenBox = {
          x1: mx + ox - sw / 2 - pad,
          y1: my + oy - sh / 2 - pad,
          x2: mx + ox + sw / 2 + pad,
          y2: my + oy + sh / 2 + pad,
        };
      }

      occupied.push(chosenBox);
      items.push({
        ev,
        marker,
        mx,
        my,
        lx: mx + chosen[0],
        ly: my + chosen[1],
        w,
        shortText,
      });
    }

    return { placedMarkers: items, routeLabelPos };
  }, [visibleEvents, selectedEv, showAllSimultaneous, focusedSubBattleId, focusedMarkerId, invScale, effectiveZoom, isMobile, projection]);

  // Smooth Auto-Focus Camera (#1): glide camera to keep focused event/site/route/sub-battle centered cleanly
  useEffect(() => {
    if (!autoFollow || !selectedEv) return;

    let targetGeo: GeoPoint | null = null;
    if (focusedMarkerId) {
      targetGeo = selectedEv.markers?.find((m) => m.id === focusedMarkerId)?.point ?? null;
    } else if (focusedRouteIndex !== null && selectedEv.routes?.[focusedRouteIndex]) {
      const pts = selectedEv.routes[focusedRouteIndex].points;
      if (pts.length > 0) targetGeo = pts[Math.floor(pts.length / 2)];
    } else if (selectedEv.subBattles && selectedEv.subBattles.length > 0) {
      const activeSb =
        selectedEv.subBattles.find((s) => s.id === focusedSubBattleId) ?? selectedEv.subBattles[0];
      targetGeo = activeSb.clashPoint;
    } else if (selectedEv.battle) {
      targetGeo = selectedEv.battle.clashPoint;
    }
    if (!targetGeo) targetGeo = selectedEv.focus;

    const coords = projection([targetGeo.lon, targetGeo.lat]);
    if (!coords) return;
    const [tx, ty] = coords;

    const vbWNow = VIEW_W / effectiveZoom;
    const rawX = VIEW_W / 2 + (centerShiftRatio - 0.5) * vbWNow - tx;
    const rawY = VIEW_H / 2 - ty;
    const maxX = 240 + Math.max(0, effectiveZoom - 1) * 260;
    const maxY = 200 + Math.max(0, effectiveZoom - 1) * 240;
    const destX = Math.max(-maxX, Math.min(maxX, rawX));
    const destY = Math.max(-maxY, Math.min(maxY, rawY));

    const startX = panRef.current.x;
    const startY = panRef.current.y;
    if (Math.hypot(destX - startX, destY - startY) < 1.5) return;

    cancelCameraAnim();
    const duration = 380;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      setPan({
        x: startX + (destX - startX) * ease,
        y: startY + (destY - startY) * ease,
      });
      if (t < 1) {
        animFrameRef.current = window.requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = window.requestAnimationFrame(step);
    return cancelCameraAnim;
  }, [
    autoFollow,
    selectedEv,
    focusedMarkerId,
    focusedRouteIndex,
    focusedSubBattleId,
    effectiveZoom,
    centerShiftRatio,
    projection,
    cancelCameraAnim,
  ]);

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    cancelCameraAnim();
    const factor = e.deltaY < 0 ? 1.14 : 0.88;
    setZoom((z) => Math.min(3.2, Math.max(0.85, Number((z * factor).toFixed(2)))));
  };

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-interactive="true"]')) return;
    cancelCameraAnim();
    dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const dx = (e.clientX - dragRef.current.x) / zoom;
    const dy = (e.clientY - dragRef.current.y) / zoom;
    setPan({ x: dragRef.current.panX + dx, y: dragRef.current.panY + dy });
  };

  const handleMouseUp = () => {
    dragRef.current = null;
  };

  const handleTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length === 2) {
      cancelCameraAnim();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1;
      touchRef.current = { mode: 'pinch', dist, startZoom: zoom };
      return;
    }
    if (e.touches.length === 1) {
      if ((e.target as HTMLElement).closest('[data-interactive="true"]')) return;
      cancelCameraAnim();
      const t = e.touches[0];
      touchRef.current = { mode: 'pan', x: t.clientX, y: t.clientY, panX: pan.x, panY: pan.y };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    if (!touchRef.current) return;
    if (e.touches.length === 2 && touchRef.current.mode === 'pinch') {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1;
      const nextZoom = Math.min(
        3.2,
        Math.max(0.75, Number((touchRef.current.startZoom * (dist / touchRef.current.dist)).toFixed(2)))
      );
      setZoom(nextZoom);
      return;
    }
    if (e.touches.length === 1 && touchRef.current.mode === 'pan') {
      const t = e.touches[0];
      const rect = svgRef.current?.getBoundingClientRect();
      const svgPerPx =
        rect && rect.width > 0 && rect.height > 0
          ? Math.max(vbW / rect.width, vbH / rect.height)
          : 1 / effectiveZoom;
      const dx = (t.clientX - touchRef.current.x) * svgPerPx;
      const dy = (t.clientY - touchRef.current.y) * svgPerPx;
      setPan({ x: touchRef.current.panX + dx, y: touchRef.current.panY + dy });
    }
  };

  const handleTouchEnd = () => {
    touchRef.current = null;
  };

  const resetView = () => {
    cancelCameraAnim();
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="map-stage">
      {/* Top-right Map Controls (Desktop full pills; Mobile ultra-minimal zoom icons only) */}
      {isMobile ? (
        <div className="map-controls mobile-map-controls">
          <div className="zoom-pill mobile-zoom-pill">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3.2, Number((z + 0.25).toFixed(2))))}
              title="Zoom In"
              aria-label="Zoom In"
            >
              <Plus size={15} />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <Minus size={15} />
            </button>
            <button type="button" onClick={resetView} title="Reset Map View" aria-label="Reset Map View">
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div className="map-controls">
          <button
            type="button"
            className={`map-ctrl-btn ${autoFollow ? 'active' : ''}`}
            onClick={() => setAutoFollow((v) => !v)}
            title="Automatically glide camera to focused event, battle, or site"
          >
            <LocateFixed size={15} />
            <span>{autoFollow ? 'Auto-Follow' : 'View Locked'}</span>
          </button>
          {visibleEvents.length > 1 && (
            <button
              type="button"
              className={`map-ctrl-btn ${showAllSimultaneous ? 'active' : ''}`}
              onClick={() => setShowAllSimultaneous((v) => !v)}
              title="Show markers from all simultaneous events in this period at once"
            >
              <MapPin size={15} />
              <span>{showAllSimultaneous ? 'All Pins: ON' : 'Focus Pin'}</span>
            </button>
          )}
          <button
            type="button"
            className={`map-ctrl-btn ${showGeoExtras ? 'active' : ''}`}
            onClick={() => setShowGeoExtras((v) => !v)}
            title="Toggle Rivers, Mountains & Passes"
          >
            <Layers size={15} />
            <span>Rivers & Peaks</span>
          </button>
          {showGeoExtras && (
            <button
              type="button"
              className={`map-ctrl-btn ${showAncientNames ? 'active' : ''}`}
              onClick={() => setAncientNamesOverride(!showAncientNames)}
              title="Show Vedic / Greek ancient river names alongside modern names (auto-ON in Ancient India)"
            >
              <ScrollText size={15} />
              <span>Ancient Names</span>
            </button>
          )}
          <button
            type="button"
            className={`map-ctrl-btn ${showStateBorders ? 'active' : ''}`}
            onClick={() => setShowStateBorders((v) => !v)}
            title="Toggle Modern State Reference Lines"
          >
            <Compass size={15} />
            <span>States</span>
          </button>
          <div className="zoom-pill">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3.2, Number((z + 0.25).toFixed(2))))}
              title="Zoom In"
            >
              <Plus size={15} />
            </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.25).toFixed(2))))}
              title="Zoom Out"
            >
              <Minus size={15} />
            </button>
            <button type="button" onClick={resetView} title="Reset Map View">
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Main SVG Map Canvas */}
      <svg
        ref={svgRef}
        className="storybook-svg"
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <defs>
          <radialGradient id="oceanGrad" cx="50%" cy="55%" r="65%">
            <stop offset="0%" stopColor={isDark ? '#070709' : '#d8eef2'} />
            <stop offset="100%" stopColor={isDark ? '#000000' : '#b2d5df'} />
          </radialGradient>
          <pattern id="parchmentHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="8"
              stroke={isDark ? 'rgba(255, 224, 178, 0.06)' : 'rgba(120, 82, 38, 0.08)'}
              strokeWidth="1.5"
            />
          </pattern>
          {arrowColors.map((col) => (
            <marker
              key={col}
              id={arrowId(col)}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerUnits="userSpaceOnUse"
              markerWidth="10"
              markerHeight="10"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill={col} />
            </marker>
          ))}
          <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="2"
              stdDeviation="2.2"
              floodColor={isDark ? '#000000' : '#1e1b18'}
              floodOpacity={isDark ? 0.55 : 0.22}
            />
          </filter>
        </defs>

        {/* Ocean Background */}
        <rect x={-500} y={-500} width={2000} height={1800} fill="url(#oceanGrad)" />

        {/* Ocean Grid & Labels */}
        <g
          opacity={isDark ? 0.35 : 0.32}
          stroke={isDark ? '#1e1e24' : '#7aaab8'}
          strokeDasharray="4 6"
          strokeWidth={0.8}
        >
          <line x1={0} y1={240} x2={1000} y2={240} />
          <line x1={0} y1={520} x2={1000} y2={520} />
          <line x1={320} y1={0} x2={320} y2={820} />
          <line x1={650} y1={0} x2={650} y2={820} />
        </g>
        <text x={300} y={670} className="sea-label">ARABIAN SEA</text>
        <text x={735} y={645} className="sea-label">BAY OF BENGAL</text>
        <text x={505} y={785} className="sea-label">INDIAN OCEAN</text>

        {/* Neighboring Subcontinent Lands */}
        <g>
          {neighborFeatures.map((feat, idx) => (
            <path
              key={`nb-${idx}`}
              d={pathGen(feat) || ''}
              fill={isDark ? '#101013' : '#e9dec3'}
              stroke={isDark ? '#24242b' : '#b89f76'}
              strokeWidth={0.9}
            />
          ))}
        </g>

        {/* India States Base Map */}
        <g>
          {stateFeatures.map((feat, idx) => (
            <path
              key={`st-${idx}`}
              d={pathGen(feat) || ''}
              fill={isDark ? '#18181c' : '#f8efd9'}
              stroke={
                showStateBorders
                  ? isDark
                    ? '#32323b'
                    : '#c7ae82'
                  : isDark
                  ? '#18181c'
                  : '#f8efd9'
              }
              strokeWidth={showStateBorders ? 0.85 : 0.4}
              strokeDasharray={showStateBorders ? '2 2' : undefined}
            />
          ))}
        </g>

        {/* Historical Kingdom Territory Overlays */}
        <g>
          {activeTerritories.map((t) => {
            const d = smoothBlobPath(t.polygon);
            const center = territoryCentroid(t.polygon);
            return (
              <g key={t.id}>
                <path
                  d={d}
                  fill={t.color}
                  fillOpacity={isDark ? 0.22 : 0.13}
                  stroke={t.color}
                  strokeWidth={2}
                  strokeDasharray="7 4"
                />
                <path d={d} fill="url(#parchmentHatch)" pointerEvents="none" />
                {!recallMode && (
                  <text
                    x={center[0]}
                    y={center[1]}
                    textAnchor="middle"
                    fill={t.color}
                    className="territory-watermark"
                    pointerEvents="none"
                  >
                    {t.name.replace(/\s*\(.*?\)/g, '').toUpperCase()}
                  </text>
                )}
              </g>
            );
          })}
        </g>

        {/* Geographic Extras: Rivers (with Ancient Dual Names & Ghaggar-Hakra Paleochannel), Mountain Peaks, NW Passes */}
        {showGeoExtras && (
          <g>
            {MAJOR_RIVERS.map((r) => {
              const pts = r.points.map(projectPoint);
              const idx = Math.min(pts.length - 1, Math.max(0, r.labelIndex ?? Math.floor(pts.length / 2)));
              const anchor = pts[idx];
              const [ox, oy] = r.labelOffset ?? [5, -4];
              const labelText =
                showAncientNames && !recallMode && r.ancientName
                  ? `${r.name} (${r.ancientName})`
                  : r.isPaleo
                  ? `${r.name} (dry bed)`
                  : r.name;
              const strokeColor = r.isPaleo
                ? isDark
                  ? '#d97706'
                  : '#b45309'
                : isDark
                ? '#38bdf8'
                : '#3b9bb3';

              return (
                <g key={r.name}>
                  {r.note && <title>{`${labelText}: ${r.note}`}</title>}
                  <path
                    d={smoothOpenPath(r.points)}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={r.isPaleo ? 1.8 : 1.9}
                    strokeDasharray={r.isPaleo ? '5 4' : undefined}
                    strokeLinecap="round"
                    opacity={r.isPaleo ? (isDark ? 0.65 : 0.72) : isDark ? 0.45 : 0.62}
                  />
                  {anchor && (
                    <text
                      x={anchor[0] + ox}
                      y={anchor[1] + oy}
                      className={`river-label ${r.isPaleo ? 'paleo' : ''}`}
                      pointerEvents="none"
                    >
                      {labelText}
                    </text>
                  )}
                </g>
              );
            })}

            {MOUNTAIN_RANGES.map((m) => (
              <g key={m.name} pointerEvents="none">
                {m.points.map((pt, i) => {
                  const [x, y] = projectPoint(pt);
                  return (
                      <path
                        key={`${m.name}-${i}`}
                        d={`M ${x - 7} ${y + 4.5} L ${x} ${y - 5.5} L ${x + 7} ${y + 4.5} Z`}
                        fill={isDark ? '#3a3228' : '#b59467'}
                        stroke={isDark ? '#665745' : '#7a5d39'}
                        strokeWidth={0.9}
                        opacity={isDark ? 0.78 : 0.65}
                      />
                  );
                })}
              </g>
            ))}

            {PASSES_AND_LANDMARKS.map((pass) => {
              const [x, y] = projectPoint(pass.point);
              return (
                <g key={pass.name} transform={`translate(${x}, ${y})`} pointerEvents="none">
                  <circle r={3} fill={isDark ? '#fbbf24' : '#78350f'} />
                  <text x={-16} y={-8} textAnchor="end" className="pass-label">
                    {pass.name} ⛰️
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Active Routes (Selected event only so simultaneous events' arrows don't cross-bleed) */}
        <g>
          {(selectedEv ? [selectedEv] : []).map((ev) =>
            (ev.routes ?? []).map((route, rIdx) => {
              const isSelectedRoute =
                ev.id === selectedEventId && focusedRouteIndex === rIdx;
              const pts = route.points.map(projectPoint);
              const mid = pts[Math.floor(pts.length / 2)] || [VIEW_W / 2, VIEW_H / 2];
              const shortRouteLbl =
                route.label.length > 32 ? `${route.label.slice(0, 30)}…` : route.label;

              return (
                <g
                  key={`${ev.id}-route-${rIdx}`}
                  data-interactive="true"
                  className="map-clickable"
                  onClick={() => onSelectRoute(ev, rIdx)}
                >
                  <title>{`Click to read route details: ${route.label}`}</title>
                  {/* Invisible wide hit-target for effortless clicking */}
                  <path
                    d={smoothOpenPath(route.points)}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={14}
                  />
                  <path
                    d={smoothOpenPath(route.points)}
                    fill="none"
                    stroke={route.color}
                    strokeWidth={isSelectedRoute ? 4.8 : 3.3}
                    strokeDasharray={route.dashed ? '6 5' : '10 5'}
                    strokeLinecap="round"
                    markerEnd={`url(#${arrowId(route.color)})`}
                    opacity={0.92}
                    className="animated-dash"
                  />
                  {!recallMode && (() => {
                    const [rlx, rly] =
                      routeLabelPos.get(`${ev.id}-${rIdx}`) ?? [
                        mid[0],
                        ev.battle ? mid[1] + 18 * invScale : mid[1] - 12 * invScale,
                      ];
                    return (
                    <g transform={`translate(${rlx}, ${rly}) scale(${invScale})`}>
                      <rect
                        x={-Math.min(102, shortRouteLbl.length * 3 + 12)}
                        y={-9}
                        width={Math.min(204, shortRouteLbl.length * 6 + 24)}
                        height={16}
                        rx={8}
                        fill={isSelectedRoute ? route.color : isDark ? '#09090b' : '#fffdf8'}
                        stroke={route.color}
                        strokeWidth={1.3}
                        filter="url(#cardShadow)"
                      />
                      <text
                        y={2}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontWeight={800}
                        fill={isSelectedRoute ? '#fff' : isDark ? '#f4f4f5' : '#1e293b'}
                      >
                        🧭 {shortRouteLbl}
                      </text>
                    </g>
                    );
                  })()}
                </g>
              );
            })
          )}
        </g>

        {/* Site / Hub / Act Markers with Collision-Free Labels (hovered/focused rendered on top) */}
        <g>
          {[...placedMarkers]
            .sort((a, b) => {
              const aKey = `${a.ev.id}-${a.marker.id}`;
              const bKey = `${b.ev.id}-${b.marker.id}`;
              const aHot =
                (a.ev.id === selectedEv?.id && focusedMarkerId === a.marker.id) ||
                hoveredMarkerKey === aKey
                  ? 1
                  : 0;
              const bHot =
                (b.ev.id === selectedEv?.id && focusedMarkerId === b.marker.id) ||
                hoveredMarkerKey === bKey
                  ? 1
                  : 0;
              return aHot - bHot;
            })
            .map(({ ev, marker, mx, my, lx, ly, w, shortText }) => {
              const isSelectedEvent = ev.id === selectedEv?.id;
              const isFocusedMarker =
                isSelectedEvent && focusedMarkerId === marker.id;
              const isHot = isFocusedMarker || hoveredMarkerKey === `${ev.id}-${marker.id}`;
              const displayLabel = isHot
                ? marker.label.length > 34
                  ? `${marker.label.slice(0, 32)}…`
                  : marker.label
                : shortText;
              const pillW = isHot ? Math.max(w, Math.min(200, displayLabel.length * 5.6 + 18)) : w;
              const color = marker.color || '#1d4ed8';
              const studied = studiedIds.has(ev.id);
              const markerKey = `${ev.id}-${marker.id}`;
              const showLabel =
                !recallMode &&
                (isFocusedMarker ||
                  hoveredMarkerKey === markerKey ||
                  isSelectedEvent);
              const distFromPin = Math.hypot(lx - mx, ly - my);

              return (
                <g
                  key={markerKey}
                  data-interactive="true"
                  className="map-clickable"
                  onMouseEnter={() => {
                    if (!isMobile) setHoveredMarkerKey(markerKey);
                  }}
                  onMouseLeave={() => {
                    if (!isMobile) setHoveredMarkerKey(null);
                  }}
                  onClick={() => onSelectMarker(ev, marker.id)}
                >
                  <title>
                    {recallMode
                      ? 'Click to reveal site details'
                      : `${marker.label}${marker.sublabel ? ` — ${marker.sublabel}` : ''} (click for detail)`}
                  </title>

                  {/* Thin curved/clean leader line whenever label sits outside immediate pin */}
                  {showLabel && distFromPin > 22 * invScale && (
                    <line
                      x1={mx}
                      y1={my}
                      x2={lx}
                      y2={ly}
                      stroke={color}
                      strokeWidth={1.0 * invScale}
                      strokeDasharray={distFromPin > 42 * invScale ? '2.5 2' : undefined}
                      opacity={isHot ? 0.92 : 0.68}
                    />
                  )}

                  <g transform={`translate(${mx}, ${my}) scale(${invScale})`}>
                    {isMobile && <circle r={20} fill="transparent" />}
                    {isFocusedMarker && (
                      <circle r={19} fill={color} fillOpacity={0.22} className="pulse-ring" />
                    )}
                    <circle
                      r={isFocusedMarker ? 12.5 : 10}
                      fill={
                        isFocusedMarker
                          ? isDark
                            ? '#2e1f08'
                            : '#fef3c7'
                          : isDark
                          ? '#101013'
                          : '#fffaf0'
                      }
                      stroke={isFocusedMarker ? '#f59e0b' : studied ? '#10b981' : color}
                      strokeWidth={isFocusedMarker ? 2.8 : 2}
                      filter="url(#cardShadow)"
                    />
                    <text y={3.8} textAnchor="middle" fontSize={isFocusedMarker ? 11.5 : 9.8}>
                      {markerGlyph(marker.icon)}
                    </text>
                  </g>

                  {showLabel && (
                    <g transform={`translate(${lx}, ${ly}) scale(${invScale})`}>
                      <rect
                        x={-pillW / 2}
                        y={-7.5}
                        width={pillW}
                        height={14}
                        rx={6}
                        fill={isFocusedMarker ? '#b45309' : isDark ? '#09090b' : '#1e293b'}
                        fillOpacity={0.96}
                        stroke={isFocusedMarker ? '#fef08a' : color}
                        strokeWidth={isDark ? 1.2 : 0.9}
                      />
                      <text
                        y={2.5}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontWeight={700}
                        fill="#ffffff"
                      >
                        {displayLabel}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
        </g>

        {/* Background Simultaneous Event Anchor Pips (rendered above markers so always clickable!) */}
        {!showAllSimultaneous && visibleEvents.length > 1 && (
          <g>
            {visibleEvents.map((ev, evIdx) => {
              if (ev.id === selectedEv?.id) return null;
              const [fx, fy] = projectPoint(ev.focus);
              return (
                <g
                  key={`bg-ev-${ev.id}`}
                  transform={`translate(${fx}, ${fy}) scale(${invScale})`}
                  data-interactive="true"
                  className="map-clickable"
                  onClick={() => onSelectEvent(ev)}
                >
                  <title>{`Simultaneous Event ${evIdx + 1}: ${ev.title} (click to focus)`}</title>
                  <circle
                    r={12}
                    fill={isDark ? '#09090b' : '#1e293b'}
                    fillOpacity={0.92}
                    stroke="#fef08a"
                    strokeWidth={1.8}
                    filter="url(#cardShadow)"
                  />
                  <text y={3.5} textAnchor="middle" fontSize={10} fontWeight={800} fill="#fff">
                    {evIdx + 1}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Cartoon Battle Clash Layer (Selected event only so simultaneous battles don't cross-bleed) */}
        <g>
          {(selectedEv ? [selectedEv] : []).map((ev) => {
            const subList = ev.subBattles ?? [];
            const isSelected = ev.id === selectedEv?.id;
            const activeSb =
              subList.length > 0
                ? isSelected
                  ? subList.find((s) => s.id === focusedSubBattleId) ?? subList[0]
                  : subList[0]
                : null;
            const battleToRender = activeSb ?? ev.battle;
            if (!battleToRender) return null;

            const { attacker, defender, clashPoint, winner } = battleToRender;
            const [ax, ay] = projectPoint(attacker.origin);
            const [dx, dy] = projectPoint(defender.origin);
            const [cx, cy] = projectPoint(clashPoint);
            const attackArc = curvedAttackPath(attacker.origin, clashPoint, 15 * invScale);
            const clashLabel = activeSb ? `${activeSb.title} (${activeSb.year})` : ev.title;

            return (
              <g key={`${ev.id}-battle-group`}>
                {/* Secondary Sub-Battle Clashes in Campaign (clickable on map!) */}
                {isSelected &&
                  subList.map((sb, sbIdx) => {
                    if (sb.id === activeSb?.id) return null;
                    const [rawScx, rawScy] = projectPoint(sb.clashPoint);
                    const coLocatedBefore = subList
                      .slice(0, sbIdx)
                      .filter((prevSb) => {
                        if (prevSb.id === activeSb?.id) return false;
                        const [px, py] = projectPoint(prevSb.clashPoint);
                        return Math.hypot(px - rawScx, py - rawScy) < 18;
                      }).length;
                    const scx = rawScx + (coLocatedBefore === 0 ? 0 : coLocatedBefore % 2 === 1 ? -26 : 26);
                    const scy = rawScy + coLocatedBefore * 16;
                    const subArc = curvedAttackPath(sb.attacker.origin, sb.clashPoint);
                    return (
                      <g
                        key={sb.id}
                        data-interactive="true"
                        className="map-clickable"
                        onClick={() => onSelectSubBattle(ev, sb.id)}
                      >
                        <title>{`Switch clash to: ${sb.title} (${sb.year})`}</title>
                        <path
                          d={subArc}
                          fill="none"
                          stroke={sb.attacker.color}
                          strokeWidth={1.9}
                          strokeDasharray="4 4"
                          opacity={0.42}
                        />
                        <g transform={`translate(${scx}, ${scy}) scale(${invScale})`}>
                          <circle r={9} fill="#fff7ed" stroke="#dc2626" strokeWidth={1.6} opacity={0.92} />
                          <text y={3.2} textAnchor="middle" fontSize={9.5}>
                            ⚔️
                          </text>
                          {!recallMode && (
                            <g transform="translate(0, 14)">
                              <rect
                                x={-26}
                                y={-6}
                                width={52}
                                height={11}
                                rx={5.5}
                                fill="#7c2d12"
                                fillOpacity={0.86}
                              />
                              <text y={2} textAnchor="middle" fontSize={7.2} fontWeight={800} fill="#fef3c7">
                                {sb.year.length > 11 ? sb.year.slice(0, 11) : sb.year}
                              </text>
                            </g>
                          )}
                        </g>
                      </g>
                    );
                  })}

                {/* Primary / Active Battle Clash */}
                <g
                  data-interactive="true"
                  className="map-clickable"
                  onClick={() =>
                    activeSb
                      ? onSelectSubBattle(ev, activeSb.id)
                      : onSelectBattle
                      ? onSelectBattle(ev)
                      : onSelectEvent(ev)
                  }
                >
                  <title>{`Battle: ${attacker.name} vs ${defender.name} — ${battleToRender.outcomeTag}`}</title>
                  {Math.hypot(ax - cx, ay - cy) > 22 && (
                    <path
                      d={attackArc}
                      fill="none"
                      stroke={attacker.color}
                      strokeWidth={isSelected ? 4.2 : 3}
                      strokeDasharray="8 4"
                      markerEnd={`url(#${arrowId(attacker.color)})`}
                      className="animated-dash"
                    />
                  )}
                  {Math.hypot(dx - cx, dy - cy) > 22 && (
                    <line
                      x1={dx}
                      y1={dy}
                      x2={cx}
                      y2={cy}
                      stroke={defender.color}
                      strokeWidth={2}
                      strokeDasharray="3 3"
                      opacity={0.75}
                    />
                  )}

                  {/* Attacker Cartoon Crest */}
                  {Math.hypot(ax - cx, ay - cy) > 22 && (
                    <g transform={`translate(${ax}, ${ay}) scale(${invScale})`} filter="url(#cardShadow)">
                      <circle r={13} fill={attacker.color} stroke="#fff8eb" strokeWidth={2.2} />
                      <text y={4.5} textAnchor="middle" fontSize={12}>
                        {attacker.badge}
                      </text>
                      {winner === 'attacker' && (
                        <text x={10} y={-10} fontSize={11}>
                          👑
                        </text>
                      )}
                      {isSelected && !recallMode && (
                        <>
                          <rect
                            x={-52}
                            y={16}
                            width={104}
                            height={13}
                            rx={6.5}
                            fill={isDark ? '#09090b' : '#fffaf0'}
                            stroke={attacker.color}
                            strokeWidth={1}
                          />
                          <text
                            y={25}
                            textAnchor="middle"
                            fontSize={7.8}
                            fontWeight={800}
                            fill={isDark ? '#f4f4f5' : '#1e293b'}
                          >
                            {attacker.name.length > 21 ? `${attacker.name.slice(0, 19)}…` : attacker.name}
                          </text>
                        </>
                      )}
                    </g>
                  )}

                  {/* Defender Cartoon Shield Crest */}
                  {Math.hypot(dx - cx, dy - cy) > 22 && (
                    <g transform={`translate(${dx}, ${dy}) scale(${invScale})`} filter="url(#cardShadow)">
                      <circle r={12.5} fill={defender.color} stroke="#fff8eb" strokeWidth={2.2} />
                      <text y={4.5} textAnchor="middle" fontSize={11.5}>
                        {defender.badge}
                      </text>
                      {winner === 'defender' && (
                        <text x={10} y={-10} fontSize={11}>
                          👑
                        </text>
                      )}
                      {isSelected && !recallMode && (
                        <>
                          <rect
                            x={-52}
                            y={15}
                            width={104}
                            height={13}
                            rx={6.5}
                            fill={isDark ? '#09090b' : '#fffaf0'}
                            stroke={defender.color}
                            strokeWidth={1}
                          />
                          <text
                            y={24}
                            textAnchor="middle"
                            fontSize={7.8}
                            fontWeight={800}
                            fill={isDark ? '#f4f4f5' : '#1e293b'}
                          >
                            {defender.name.length > 21 ? `${defender.name.slice(0, 19)}…` : defender.name}
                          </text>
                        </>
                      )}
                    </g>
                  )}

                  {/* Cartoon Clash Starburst */}
                  <g transform={`translate(${cx}, ${cy}) scale(${invScale})`} filter="url(#cardShadow)">
                    {isMobile && <circle r={24} fill="transparent" />}
                    {isSelected && (
                      <circle r={26} fill="#f59e0b" fillOpacity={0.22} className="pulse-ring" />
                    )}
                    <polygon
                      points="0,-18 5,-7 17,-10 10,0 18,9 6,7 2,18 -4,8 -16,12 -10,1 -18,-8 -6,-7"
                      fill="#fef08a"
                      stroke="#dc2626"
                      strokeWidth={2}
                    />
                    <text y={4.5} textAnchor="middle" fontSize={13}>
                      ⚔️
                    </text>
                    {!recallMode && (
                      <g transform="translate(0, -24)">
                        <rect
                          x={-Math.min(108, clashLabel.length * 3 + 12)}
                          y={-11}
                          width={Math.min(216, clashLabel.length * 6 + 24)}
                          height={16}
                          rx={8}
                          fill="#b91c1c"
                          stroke="#fef08a"
                          strokeWidth={1.2}
                        />
                        <text y={0} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#ffffff">
                          {clashLabel.length > 36 ? `${clashLabel.slice(0, 34)}…` : clashLabel}
                        </text>
                      </g>
                    )}
                  </g>
                </g>
              </g>
            );
          })}
        </g>

        {/* Compass Rose */}
        <g transform={isMobile ? 'translate(86, 742)' : 'translate(360, 745)'} opacity={0.85} pointerEvents="none">
          <circle
            r={26}
            fill={isDark ? '#0b0b0e' : '#fffaf0'}
            fillOpacity={0.86}
            stroke={isDark ? '#4a4033' : '#9a7b4f'}
            strokeWidth={1.5}
          />
          <polygon points="0,-22 5,-5 22,0 5,5 0,22 -5,5 -22,0 -5,-5" fill="#d97706" opacity={0.85} />
          <polygon points="0,-22 5,-5 0,0 -5,-5" fill={isDark ? '#f87171' : '#dc2626'} />
          <text y={-28} textAnchor="middle" fontSize={10} fontWeight={800} fill={isDark ? '#e5c99b' : '#5c4223'}>
            N
          </text>
        </g>
      </svg>
    </div>
  );
}
