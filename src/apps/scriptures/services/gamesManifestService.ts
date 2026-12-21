/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GameManifestItem {
  id: string;
  name: string;
  scene_key: string;
  image_src: string;
  thumbnail_src: string;
  coloring_src?: string;
  difficulty?: string;
  recommended_grid?: string;
  grid_size?: number;
  theme?: string;
}

export interface ManifestPoolCounts {
  sliding_puzzles: number;
  memory_match_pairs: number;
  coloring_studio_pages: number;
  scenes: number;
  coloring_pages: number;
  thumbnails: number;
  recommended_grid?: string;
}

export interface GamesManifestData {
  schema_version: string;
  generated_at: string;
  asset_directory: string;
  counts: {
    kids: ManifestPoolCounts;
    adult: ManifestPoolCounts;
  };
  kids_mode: {
    pool_counts: ManifestPoolCounts;
    recommended_grid: string;
    sliding_puzzles: GameManifestItem[];
    memory_match: GameManifestItem[];
    coloring_studio: GameManifestItem[];
  };
  adult_mode: {
    pool_counts: ManifestPoolCounts;
    recommended_grid: string;
    sliding_puzzles: GameManifestItem[];
    memory_match: GameManifestItem[];
    coloring_studio: GameManifestItem[];
  };
}

export interface ModeAssetItem {
  id: string;
  name: string;
  category: 'creation' | 'noah' | 'maps' | 'characters' | 'general_scenes';
  epoch: number;
  scripture_ref: string;
  theme: string;
  image_src: string;
  coloring_src: string;
  thumbnail_src: string;
  suggested_colors: string[];
  svgXml: string;
}

export interface StoryPlannerItem {
  id: number;
  title: string;
  category: string;
  epoch: number;
  scripture: string;
  objective: string;
  key_verse: string;
  suggested_activity: string;
  discussion_prompt: string;
}

export interface ModeManifestData {
  schema_version: string;
  generated_at: string;
  asset_directory: string;
  mode: 'kids' | 'adult';
  counts: {
    total_assets: number;
    creation: number;
    noah: number;
    maps: number;
    characters: number;
    general_scenes: number;
    story_planners: number;
    scenes: number;
    coloring_pages: number;
    thumbnails: number;
  };
  pools: {
    sliding_puzzles: number;
    memory_match_pairs: number;
    coloring_studio_pages: number;
    recommended_grid: string;
  };
  assets: ModeAssetItem[];
  story_planners: StoryPlannerItem[];
}

let cachedManifest: GamesManifestData | null = null;
let cachedKidsManifest: ModeManifestData | null = null;
let cachedAdultManifest: ModeManifestData | null = null;

export async function fetchKidsModeManifest(): Promise<ModeManifestData | null> {
  if (cachedKidsManifest) return cachedKidsManifest;
  try {
    const res = await fetch('/kids_mode_manifest.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: ModeManifestData = await res.json();
    cachedKidsManifest = data;
    return data;
  } catch (err) {
    console.warn('Failed to fetch /kids_mode_manifest.json:', err);
    return null;
  }
}

export async function fetchAdultModeManifest(): Promise<ModeManifestData | null> {
  if (cachedAdultManifest) return cachedAdultManifest;
  try {
    const res = await fetch('/adult_mode_manifest.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: ModeManifestData = await res.json();
    cachedAdultManifest = data;
    return data;
  } catch (err) {
    console.warn('Failed to fetch /adult_mode_manifest.json:', err);
    return null;
  }
}

export async function fetchGamesManifest(): Promise<GamesManifestData | null> {
  if (cachedManifest) return cachedManifest;
  try {
    const res = await fetch('/games_manifest.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: GamesManifestData = await res.json();
    cachedManifest = data;
    return data;
  } catch (err) {
    console.warn('Failed to fetch /games_manifest.json, using fallback stats:', err);
    return null;
  }
}

/**
 * Returns a reliable inline SVG data URI placeholder for relative scene images
 * when local assets are resolving or pending network download.
 */
export function getFallbackSceneImage(name: string, theme: string = '#8A0303'): string {
  const safeName = (name || 'Canonical Illumination')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1A1F2C"/>
        <stop offset="50%" stop-color="${theme}"/>
        <stop offset="100%" stop-color="#0F172A"/>
      </linearGradient>
    </defs>
    <rect width="600" height="400" fill="url(#g)"/>
    <circle cx="300" cy="180" r="70" fill="none" stroke="#D4AF37" stroke-width="2" stroke-dasharray="6,4"/>
    <circle cx="300" cy="180" r="45" fill="none" stroke="#FFFFFF" stroke-width="1.5"/>
    <path d="M300 130 L300 230 M250 180 L350 180" stroke="#D4AF37" stroke-width="3" stroke-linecap="round"/>
    <text x="300" y="300" font-family="serif" font-size="16" fill="#F8FAFC" font-weight="bold" text-anchor="middle">${safeName}</text>
    <text x="300" y="325" font-family="sans-serif" font-size="11" fill="#D4AF37" text-anchor="middle">SACRED CANON ILLUMINATION</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

/**
 * Pure paginated/sampled slicer for large manifest pools (1,050 / 1,661 / 1,251 items)
 * to avoid rendering thousands of DOM nodes at once.
 */
export function paginateManifestItems<T extends { name?: string; theme?: string }>(
  items: T[],
  page: number,
  pageSize: number = 8,
  searchQuery: string = ''
): PaginatedResult<T> {
  const safePageSize = Math.max(1, pageSize);
  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? items.filter(
        (item) =>
          (item.name || '').toLowerCase().includes(q) ||
          (item.theme || '').toLowerCase().includes(q)
      )
    : items;

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safePageSize;

  return {
    items: filtered.slice(start, start + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages
  };
}

/**
 * Deterministically samples N items evenly spaced across a large manifest pool.
 */
export function sampleManifestItems<T>(items: T[], count: number = 6): T[] {
  if (!items || items.length === 0) return [];
  if (items.length <= count) return [...items];
  const step = Math.floor(items.length / count);
  const sampled: T[] = [];
  for (let i = 0; i < count; i++) {
    sampled.push(items[Math.min(i * step, items.length - 1)]);
  }
  return sampled;
}

