import type { GeoPoint } from '../types';

export interface RiverPath {
  name: string;
  ancientName?: string;
  isPaleo?: boolean;
  note?: string;
  labelIndex?: number;
  labelOffset?: [number, number];
  points: GeoPoint[];
}

export interface MountainFeature {
  name: string;
  points: GeoPoint[];
}

/** Major historical rivers of the Indian Subcontinent for geographical context */
export const MAJOR_RIVERS: RiverPath[] = [
  {
    name: 'Indus',
    ancientName: 'Sindhu',
    labelIndex: 6,
    labelOffset: [-68, 4],
    note: 'Perennial river flowing through Ladakh, Gilgit-Baltistan, and Pakistan into the Arabian Sea.',
    points: [
      { lon: 81.3, lat: 31.2 },
      { lon: 77.6, lat: 34.1 },
      { lon: 74.8, lat: 35.4 },
      { lon: 72.3, lat: 34.0 },
      { lon: 71.0, lat: 31.8 },
      { lon: 69.8, lat: 28.9 },
      { lon: 68.8, lat: 27.7 },
      { lon: 67.6, lat: 24.1 },
    ],
  },
  {
    name: 'Jhelum',
    ancientName: 'Vitasta / Hydaspes',
    labelIndex: 1,
    labelOffset: [-10, -10],
    note: 'Site of Alexander vs Porus (Battle of the Hydaspes, 326 BCE). Still flows through Kashmir & Punjab (Pakistan).',
    points: [
      { lon: 74.8, lat: 34.1 },
      { lon: 73.6, lat: 34.2 },
      { lon: 73.7, lat: 32.9 },
      { lon: 72.2, lat: 31.2 },
    ],
  },
  {
    name: 'Chenab',
    ancientName: 'Asikni',
    labelIndex: 2,
    labelOffset: [8, -8],
    note: 'Formed by Chandra & Bhaga in Himachal; joins Indus at Mithankot.',
    points: [
      { lon: 77.0, lat: 32.6 },
      { lon: 75.8, lat: 33.3 },
      { lon: 74.7, lat: 32.8 },
      { lon: 73.6, lat: 32.0 },
      { lon: 72.2, lat: 31.2 },
      { lon: 71.0, lat: 29.4 },
      { lon: 69.8, lat: 28.9 },
    ],
  },
  {
    name: 'Ravi',
    ancientName: 'Parushni',
    labelIndex: 2,
    labelOffset: [8, 8],
    note: 'Site of the Rig Vedic Battle of Ten Kings (Dasarajna) and Harappa. Still flows across Punjab.',
    points: [
      { lon: 76.1, lat: 32.5 },
      { lon: 75.5, lat: 32.2 },
      { lon: 74.3, lat: 31.5 },
      { lon: 72.9, lat: 30.6 },
      { lon: 71.9, lat: 30.6 },
    ],
  },
  {
    name: 'Beas',
    ancientName: 'Vipasha / Hyphasis',
    labelIndex: 1,
    labelOffset: [10, -4],
    note: 'Easternmost turnback limit of Alexander’s army (326 BCE mutiny). Meets Sutlej at Harike (Punjab).',
    points: [
      { lon: 77.2, lat: 32.3 },
      { lon: 76.7, lat: 31.9 },
      { lon: 75.8, lat: 31.8 },
      { lon: 74.95, lat: 31.15 },
    ],
  },
  {
    name: 'Sutlej',
    ancientName: 'Shutudri',
    labelIndex: 3,
    labelOffset: [10, 9],
    note: 'Longest of the five Punjab rivers; geologists think it once fed the Ghaggar-Hakra before shifting west.',
    points: [
      { lon: 81.1, lat: 30.8 },
      { lon: 78.7, lat: 31.8 },
      { lon: 76.5, lat: 31.0 },
      { lon: 74.95, lat: 31.15 },
      { lon: 73.3, lat: 30.1 },
      { lon: 71.0, lat: 29.4 },
    ],
  },
  {
    name: 'Ghaggar–Hakra',
    ancientName: 'Saraswati • dry bed',
    isPaleo: true,
    labelIndex: 5,
    labelOffset: [8, 12],
    note: 'Today: seasonal monsoon stream in Haryana/N. Rajasthan (Ghaggar) and dry desert palaeochannel in Cholistan (Hakra). Dried up ~1900 BCE after Sutlej & Yamuna shifted.',
    points: [
      { lon: 77.0, lat: 30.8 },
      { lon: 76.4, lat: 30.1 },
      { lon: 75.2, lat: 29.5 },
      { lon: 74.1, lat: 29.4 },
      { lon: 72.8, lat: 29.0 },
      { lon: 71.2, lat: 28.3 },
      { lon: 69.5, lat: 26.8 },
      { lon: 69.3, lat: 24.7 },
    ],
  },
  {
    name: 'Ganga',
    points: [
      { lon: 78.9, lat: 30.9 },
      { lon: 78.1, lat: 29.9 },
      { lon: 79.9, lat: 27.1 },
      { lon: 81.8, lat: 25.4 },
      { lon: 83.0, lat: 25.3 },
      { lon: 85.1, lat: 25.6 },
      { lon: 87.9, lat: 25.0 },
      { lon: 89.8, lat: 23.6 },
      { lon: 90.6, lat: 22.4 },
    ],
  },
  {
    name: 'Yamuna',
    points: [
      { lon: 78.4, lat: 31.0 },
      { lon: 77.2, lat: 28.6 },
      { lon: 78.0, lat: 27.2 },
      { lon: 80.3, lat: 26.4 },
      { lon: 81.8, lat: 25.4 },
    ],
  },
  {
    name: 'Brahmaputra',
    ancientName: 'Lauhitya',
    points: [
      { lon: 82.0, lat: 30.5 },
      { lon: 88.0, lat: 29.3 },
      { lon: 94.9, lat: 28.1 },
      { lon: 91.7, lat: 26.2 },
      { lon: 89.8, lat: 25.2 },
      { lon: 89.8, lat: 23.6 },
    ],
  },
  {
    name: 'Narmada',
    ancientName: 'Reva',
    labelIndex: 3,
    labelOffset: [-26, 15],
    points: [
      { lon: 81.7, lat: 22.7 },
      { lon: 79.9, lat: 23.1 },
      { lon: 77.1, lat: 22.7 },
      { lon: 74.8, lat: 22.0 },
      { lon: 72.9, lat: 21.7 },
    ],
  },
  {
    name: 'Godavari',
    points: [
      { lon: 73.5, lat: 19.9 },
      { lon: 76.2, lat: 19.2 },
      { lon: 78.9, lat: 18.8 },
      { lon: 80.8, lat: 17.7 },
      { lon: 81.8, lat: 17.0 },
      { lon: 82.3, lat: 16.7 },
    ],
  },
  {
    name: 'Krishna',
    points: [
      { lon: 73.7, lat: 17.9 },
      { lon: 75.8, lat: 16.7 },
      { lon: 77.9, lat: 16.0 },
      { lon: 80.6, lat: 16.5 },
      { lon: 80.9, lat: 15.8 },
    ],
  },
  {
    name: 'Kaveri',
    points: [
      { lon: 75.5, lat: 12.4 },
      { lon: 76.7, lat: 12.3 },
      { lon: 78.1, lat: 11.4 },
      { lon: 79.1, lat: 10.8 },
      { lon: 79.8, lat: 11.1 },
    ],
  },
];

export const MOUNTAIN_RANGES: MountainFeature[] = [
  {
    name: 'Himalayas',
    points: [
      { lon: 74.5, lat: 35.5 },
      { lon: 77.0, lat: 34.0 },
      { lon: 79.5, lat: 31.2 },
      { lon: 83.0, lat: 29.0 },
      { lon: 86.5, lat: 28.0 },
      { lon: 90.0, lat: 27.9 },
      { lon: 94.5, lat: 28.8 },
    ],
  },
  {
    name: 'Vindhya Range',
    points: [
      { lon: 74.2, lat: 22.5 },
      { lon: 76.5, lat: 22.9 },
      { lon: 79.0, lat: 23.4 },
      { lon: 81.8, lat: 24.1 },
    ],
  },
  {
    name: 'Western Ghats',
    points: [
      { lon: 73.6, lat: 20.5 },
      { lon: 73.5, lat: 18.2 },
      { lon: 74.1, lat: 15.5 },
      { lon: 75.3, lat: 13.0 },
      { lon: 76.9, lat: 10.2 },
    ],
  },
];

export const PASSES_AND_LANDMARKS: { name: string; sub: string; point: GeoPoint }[] = [
  { name: 'Khyber Pass', sub: 'NW Invasion Gateway', point: { lon: 71.1, lat: 34.1 } },
  { name: 'Bolan Pass', sub: 'Sindh / Balochistan', point: { lon: 67.2, lat: 29.8 } },
];
