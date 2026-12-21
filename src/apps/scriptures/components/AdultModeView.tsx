/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo } from 'react';
import {
  Sparkles,
  Search,
  ChevronLeft,
  ChevronRight,
  Palette,
  BookOpen,
  RotateCcw,
  PaintBucket,
  Eye,
  X
} from 'lucide-react';
import {
  fetchAdultModeManifest,
  getFallbackSceneImage,
  ModeManifestData,
  ModeAssetItem
} from '../services/gamesManifestService';

const ADULT_FINE_PALETTE = [
  '#8A0303',
  '#B45309',
  '#D4AF37',
  '#047857',
  '#1D4ED8',
  '#4338CA',
  '#6D28D9',
  '#0F766E',
  '#78350F',
  '#334155',
  '#E7E5E4',
  '#FFFFFF'
];

export const AdultModeView: React.FC = () => {
  const [manifest, setManifest] = useState<ModeManifestData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'plates' | 'coloring' | 'planners'>('plates');
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [offset, setOffset] = useState<number>(0);

  // Interactive fine-line coloring viewer state
  const [selectedColoringId, setSelectedColoringId] = useState<string>('');
  const [activeColor, setActiveColor] = useState<string>('#8A0303');
  const [plateFills, setPlateFills] = useState<Record<string, Record<string, string>>>({});
  const [inspectedPlate, setInspectedPlate] = useState<ModeAssetItem | null>(null);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    fetchAdultModeManifest().then((data) => {
      if (!mounted) return;
      setManifest(data);
      if (data?.assets?.[0]) {
        setSelectedColoringId(data.assets[0].id);
      }
      setIsLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredAssets = useMemo(() => {
    if (!manifest) return [];
    let items = manifest.assets;
    if (category !== 'all') {
      items = items.filter((a) => a.category === category);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.scripture_ref.toLowerCase().includes(q) ||
          a.theme.toLowerCase().includes(q)
      );
    }
    return items;
  }, [manifest, category, search]);

  const activeColoringPlate = useMemo(() => {
    if (!manifest || manifest.assets.length === 0) return null;
    return (
      filteredAssets.find((a) => a.id === selectedColoringId) ||
      filteredAssets[0] ||
      manifest.assets[0]
    );
  }, [manifest, filteredAssets, selectedColoringId]);

  const processedSvg = useMemo(() => {
    if (!activeColoringPlate) return '';
    let xml = activeColoringPlate.svgXml;
    const fills = plateFills[activeColoringPlate.id] || {};
    Object.entries(fills).forEach(([elId, color]) => {
      const reg = new RegExp(
        `(<[^>]+id=["']${elId}["'][^>]*?)(\\s+fill=["'][^"']*["'])?([^>]*>)`,
        'i'
      );
      xml = xml.replace(reg, (match, prefix, fillAttr, suffix) => {
        if (fillAttr) return match.replace(fillAttr, ` fill="${color}"`);
        return `${prefix} fill="${color}"${suffix}`;
      });
    });
    return xml;
  }, [activeColoringPlate, plateFills]);

  const handleSvgClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!activeColoringPlate) return;
    const target = e.target as SVGElement;
    const tag = target?.tagName?.toLowerCase() || '';
    if (['path', 'circle', 'rect', 'ellipse', 'polygon'].includes(tag)) {
      const id =
        target.id ||
        `${tag}-${Array.from(target.parentElement?.children || []).indexOf(target)}`;
      setPlateFills((prev) => ({
        ...prev,
        [activeColoringPlate.id]: {
          ...(prev[activeColoringPlate.id] || {}),
          [id]: activeColor
        }
      }));
    }
  };

  const handleClearColoring = () => {
    if (!activeColoringPlate) return;
    setPlateFills((prev) => ({
      ...prev,
      [activeColoringPlate.id]: {}
    }));
  };

  const handleAutoTonePlate = () => {
    if (!activeColoringPlate) return;
    const ids: string[] = [];
    const idRegex = /id=["']([^"']+)["']/g;
    let m: RegExpExecArray | null;
    while ((m = idRegex.exec(activeColoringPlate.svgXml)) !== null) {
      ids.push(m[1]);
    }
    const palette =
      activeColoringPlate.suggested_colors?.length > 0
        ? activeColoringPlate.suggested_colors
        : ADULT_FINE_PALETTE;
    const fills: Record<string, string> = {};
    ids.forEach((id, idx) => {
      fills[id] = palette[idx % palette.length];
    });
    setPlateFills((prev) => ({
      ...prev,
      [activeColoringPlate.id]: fills
    }));
  };

  const PAGE_SIZE = 8;

  if (isLoading) {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="w-10 h-10 rounded-full border-4 border-amber-700/20 border-t-amber-700 animate-spin mx-auto mb-3" />
        <p className="font-title text-sm font-bold text-amber-900">
          Loading Adult Editorial Plates & Fine-Line Catalog...
        </p>
      </section>
    );
  }

  return (
    <section
      className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6"
      aria-label="Adult Editorial Plates and Fine-Line Coloring Viewer"
    >
      {/* Header */}
      <div className="p-6 bg-gradient-to-r from-amber-50 via-white to-stone-50 rounded-3xl border border-amber-200 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-800 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Adult Study & Fine-Line Gallery</span>
            </div>
            <h1 className="font-title text-2xl sm:text-3xl font-bold text-stone-900">
              Editorial Plates & Fine-Line Coloring Viewer
            </h1>
            <p className="font-ui text-xs text-stone-600 mt-1">
              {manifest ? manifest.counts.total_assets : 495} Canonical Illumination Plates •{' '}
              {manifest ? manifest.pools.coloring_studio_pages.toLocaleString() : '1,251'} Fine-Line Coloring Pool •{' '}
              {manifest ? manifest.counts.story_planners : 30} Study Planners
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setOffset(0);
              }}
              placeholder="Search plates or scripture..."
              aria-label="Search adult plates"
              className="w-full pl-8 pr-3 py-1.5 rounded-full border border-stone-300 bg-white text-xs text-stone-800 focus:outline-hidden focus:border-amber-700"
            />
          </div>
        </div>

        {/* Sub-view switcher & categories */}
        <div className="flex items-center justify-between gap-3 flex-wrap pt-2 border-t border-amber-200/60">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => {
                setViewMode('plates');
                setOffset(0);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'plates'
                  ? 'bg-amber-800 text-white shadow-xs'
                  : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Editorial Plates ({filteredAssets.length})</span>
            </button>
            <button
              onClick={() => {
                setViewMode('coloring');
                setOffset(0);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'coloring'
                  ? 'bg-amber-800 text-white shadow-xs'
                  : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Fine-Line Coloring Viewer</span>
            </button>
            <button
              onClick={() => {
                setViewMode('planners');
                setOffset(0);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'planners'
                  ? 'bg-amber-800 text-white shadow-xs'
                  : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Study Planners ({manifest?.story_planners.length || 30})</span>
            </button>
          </div>

          {viewMode !== 'planners' && (
            <div className="flex items-center gap-1 flex-wrap">
              {[
                { id: 'all', label: 'All' },
                { id: 'creation', label: 'Creation' },
                { id: 'noah', label: 'Noah' },
                { id: 'maps', label: 'Maps' },
                { id: 'characters', label: 'Characters' },
                { id: 'general_scenes', label: 'Scenes' }
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setCategory(cat.id);
                    setOffset(0);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                    category === cat.id
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pagination Bar */}
      {viewMode !== 'planners' && (
        <div className="flex items-center justify-between text-xs text-stone-600 px-1">
          <span>
            Showing {filteredAssets.length === 0 ? 0 : offset + 1}–
            {Math.min(filteredAssets.length, offset + PAGE_SIZE)} of {filteredAssets.length} plates
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={offset <= 0}
              onClick={() => setOffset((p) => Math.max(0, p - PAGE_SIZE))}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-40 font-medium cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <button
              disabled={offset + PAGE_SIZE >= filteredAssets.length}
              onClick={() => setOffset((p) => p + PAGE_SIZE)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-40 font-medium cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* VIEW 1: EDITORIAL PLATES GALLERY */}
      {viewMode === 'plates' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredAssets.slice(offset, offset + PAGE_SIZE).map((plate) => (
            <article
              key={plate.id}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="relative aspect-video bg-stone-900">
                <img
                  src={getFallbackSceneImage(
                    plate.name,
                    plate.suggested_colors?.[0] || '#8A0303'
                  )}
                  alt={plate.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[#D4AF37] text-[10px] font-mono font-bold">
                  Epoch {plate.epoch}
                </span>
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <h2 className="font-title font-bold text-sm text-stone-900 line-clamp-1">
                    {plate.name}
                  </h2>
                  <p className="text-[11px] text-amber-800 font-semibold mt-0.5">
                    {plate.scripture_ref}
                  </p>
                  <p className="text-[11px] text-stone-500 mt-1 line-clamp-2">
                    {plate.theme}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                  <button
                    onClick={() => setInspectedPlate(plate)}
                    className="flex-1 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-[11px] font-semibold cursor-pointer"
                  >
                    Inspect Plate
                  </button>
                  <button
                    onClick={() => {
                      setSelectedColoringId(plate.id);
                      setViewMode('coloring');
                    }}
                    className="flex-1 py-1.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Color Fine-Line
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* VIEW 2: FINE-LINE COLORING VIEWER */}
      {viewMode === 'coloring' && activeColoringPlate && (
        <div className="space-y-5">
          {/* Interactive Fine-Line Canvas */}
          <div className="bg-white rounded-3xl border border-amber-200 p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between gap-3 flex-wrap pb-4 mb-4 border-b border-stone-100">
              <div>
                <h2 className="font-title text-xl font-bold text-stone-900">
                  {activeColoringPlate.name}
                </h2>
                <p className="text-xs text-amber-800 font-medium">
                  {activeColoringPlate.scripture_ref} • Epoch {activeColoringPlate.epoch} • Fine-Line Illumination
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleClearColoring}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Ink</span>
                </button>
                <button
                  onClick={handleAutoTonePlate}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-semibold cursor-pointer"
                >
                  <PaintBucket className="w-3.5 h-3.5" />
                  <span>Apply Editorial Wash</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8">
                <div
                  onClick={handleSvgClick}
                  className="w-full bg-white border-2 border-stone-800 rounded-2xl p-4 shadow-inner cursor-crosshair select-none [&_svg]:w-full [&_svg]:h-auto [&_path]:cursor-pointer [&_circle]:cursor-pointer [&_rect]:cursor-pointer [&_ellipse]:cursor-pointer"
                  title="Click any fine-line region to apply pigment"
                  dangerouslySetInnerHTML={{ __html: processedSvg }}
                />
              </div>

              <div className="lg:col-span-4 space-y-4">
                <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-700">Active Pigment</span>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-full border-2 border-stone-900"
                      style={{ backgroundColor: activeColor }}
                    />
                    <span className="font-mono text-xs font-bold text-stone-800">{activeColor}</span>
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-2">
                    Archival Pigment Palette
                  </span>
                  <div className="grid grid-cols-6 gap-2">
                    {ADULT_FINE_PALETTE.map((hex) => (
                      <button
                        key={hex}
                        onClick={() => setActiveColor(hex)}
                        aria-label={`Select color ${hex}`}
                        className={`w-8 h-8 rounded-lg border-2 transition-transform cursor-pointer ${
                          activeColor === hex
                            ? 'scale-110 border-stone-900 ring-2 ring-amber-600'
                            : 'border-stone-300 hover:scale-105'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Paginated Plate Picker */}
                <div className="pt-3 border-t border-stone-100 space-y-2">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-600">
                    Select Fine-Line Plate
                  </span>
                  <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                    {filteredAssets.slice(offset, offset + PAGE_SIZE).map((plate) => (
                      <button
                        key={plate.id}
                        onClick={() => setSelectedColoringId(plate.id)}
                        className={`p-2 rounded-xl border text-left text-[11px] transition-all cursor-pointer ${
                          activeColoringPlate.id === plate.id
                            ? 'bg-amber-50 border-amber-600 font-bold text-amber-950'
                            : 'bg-white border-stone-200 hover:bg-stone-50 text-stone-700'
                        }`}
                      >
                        <span className="block truncate">{plate.name}</span>
                        <span className="text-[10px] text-stone-500 block truncate">
                          {plate.scripture_ref}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: STUDY PLANNERS */}
      {viewMode === 'planners' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(manifest?.story_planners || []).map((planner) => (
            <article
              key={planner.id}
              className="p-5 bg-white rounded-2xl border border-stone-200 shadow-xs space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <span className="font-title font-bold text-sm text-stone-900">
                  {planner.id}. {planner.title}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                  Epoch {planner.epoch}
                </span>
              </div>
              <p className="text-stone-700">
                <strong>Scripture:</strong> {planner.scripture}
              </p>
              <p className="italic text-stone-700 bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                "{planner.key_verse}"
              </p>
              <p className="text-amber-950">
                <strong>Study Focus:</strong> {planner.objective}
              </p>
              <p className="text-stone-600">
                <strong>Reflection Prompt:</strong> {planner.discussion_prompt}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Plate Lightbox Inspector */}
      {inspectedPlate && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectedPlate(null)}
        >
          <div
            className="bg-white max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl border border-amber-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-[#0D1117] text-white flex items-center justify-between">
              <div>
                <h3 className="font-title font-bold text-base">{inspectedPlate.name}</h3>
                <p className="text-xs text-[#D4AF37]">{inspectedPlate.scripture_ref}</p>
              </div>
              <button
                onClick={() => setInspectedPlate(null)}
                aria-label="Close plate preview"
                className="p-1.5 text-stone-300 hover:text-white rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <img
                src={getFallbackSceneImage(
                  inspectedPlate.name,
                  inspectedPlate.suggested_colors?.[0] || '#8A0303'
                )}
                alt={inspectedPlate.name}
                className="w-full rounded-2xl border border-stone-200"
              />
              <p className="text-xs text-stone-700 leading-relaxed">{inspectedPlate.theme}</p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setSelectedColoringId(inspectedPlate.id);
                    setInspectedPlate(null);
                    setViewMode('coloring');
                  }}
                  className="px-4 py-2 rounded-full bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold cursor-pointer"
                >
                  Open in Fine-Line Coloring Viewer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
