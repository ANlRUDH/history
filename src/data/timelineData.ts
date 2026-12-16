import { ANCIENT_SLICES } from './ancientEvents';
import { MEDIEVAL_SLICES } from './medievalEvents';
import { MODERN_SLICES } from './modernEvents';
import { POST_INDEPENDENCE_SLICES } from './postEvents';
import type { EraId, HistoryEvent, TimeSlice } from '../types';

const RAW_SLICES: TimeSlice[] = [
  ...ANCIENT_SLICES,
  ...MEDIEVAL_SLICES,
  ...MODERN_SLICES,
  ...POST_INDEPENDENCE_SLICES,
];

/** All time slices strictly ordered chronologically with normalized sequential indices */
export const TIME_SLICES: TimeSlice[] = RAW_SLICES.map((slice, idx) => ({
  ...slice,
  index: idx,
}));

export const ALL_EVENTS: HistoryEvent[] = TIME_SLICES.flatMap((s) => s.events);

export const ERA_META: Record<
  EraId,
  { label: string; span: string; color: string; bg: string }
> = {
  ancient: {
    label: 'Ancient India',
    span: '500k BCE – 1300 CE',
    color: '#b45309',
    bg: '#fef3c7',
  },
  medieval: {
    label: 'Medieval India',
    span: '712 – 1849 CE',
    color: '#9f1239',
    bg: '#ffe4e6',
  },
  modern: {
    label: 'Modern India',
    span: '1498 – 1947',
    color: '#1d4ed8',
    bg: '#dbeafe',
  },
  post: {
    label: 'Post-Independence',
    span: '1947 – 1960s',
    color: '#0f766e',
    bg: '#ccfbf1',
  },
};
