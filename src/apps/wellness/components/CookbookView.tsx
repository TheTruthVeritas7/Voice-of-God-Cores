import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, FileJson, Minus, Plus, RotateCcw, Search, Upload } from 'lucide-react';
import { COOKBOOK_RECIPES, Recipe } from '../data/cookbookData';
import { checkIngredientConflict } from '../utils/nutrition';
import { parseCookbookJson, SAMPLE_COOKBOOK_JSON } from '../utils/cookbookJsonLoader';

interface CookbookViewProps {
  userExclusions: string[];
}

const CUSTOM_RECIPES_STORAGE_KEY = 'live_with_god_cookbook_custom_recipes';

export const CookbookView: React.FC<CookbookViewProps> = ({ userExclusions }) => {
  const [selectedCuisine, setSelectedCuisine] = useState<'All' | 'Italian' | 'Asian' | 'Mexican'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [servings, setServings] = useState(1);
  const [filterOutExcluded, setFilterOutExcluded] = useState(false);
  const [customRecipes, setCustomRecipes] = useState<Recipe[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_RECIPES_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as Recipe[];
    } catch {
      // ignore
    }
    return [];
  });
  const [loaderMessage, setLoaderMessage] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_RECIPES_STORAGE_KEY, JSON.stringify(customRecipes));
    } catch {
      // ignore
    }
  }, [customRecipes]);

  const allRecipes = [...customRecipes, ...COOKBOOK_RECIPES];
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredRecipes = allRecipes.filter((r) => {
    if (selectedCuisine !== 'All' && r.cuisine !== selectedCuisine) return false;
    if (normalizedQuery) {
      const hay = [r.name, r.description, r.cuisine, ...r.coreIngredients].join(' ').toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    if (filterOutExcluded) {
      const conflict = checkIngredientConflict(r.coreIngredients, userExclusions);
      if (conflict.hasConflict) return false;
    }
    return true;
  });

  const handleLoadJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      const result = parseCookbookJson(content);
      if (result.recipes.length > 0) {
        setCustomRecipes((prev) => [...result.recipes, ...prev]);
        setLoaderMessage({
          type: result.warnings.length > 0 ? 'warn' : 'ok',
          text: `Loaded ${result.recipes.length} recipe${result.recipes.length === 1 ? '' : 's'} from ${file.name}${result.warnings.length ? ` (${result.warnings[0]})` : '.'}`,
        });
      } else {
        setLoaderMessage({
          type: 'warn',
          text: result.warnings[0] || 'No valid recipes found in JSON file.',
        });
      }
    } catch {
      setLoaderMessage({ type: 'warn', text: 'Failed to read the selected JSON file.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownloadSampleJson = () => {
    const href = 'data:application/json;charset=utf-8,' + encodeURIComponent(SAMPLE_COOKBOOK_JSON);
    const a = document.createElement('a');
    a.href = href;
    a.download = 'live_with_god_cookbook_sample.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleClearCustom = () => {
    setCustomRecipes([]);
    setLoaderMessage({ type: 'ok', text: 'Cleared custom loaded recipes. Built-in collection restored.' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.07]">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            Cookbook
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Italian · Asian · Mexican · Up to 7 core ingredients · 3-day fridge window · Freezer flag
          </p>
        </div>

        {/* JSON Loader Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleLoadJsonFile}
            className="hidden"
            id="cookbook-json-loader"
          />
          <label
            htmlFor="cookbook-json-loader"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Load Recipes JSON
          </label>
          <button
            onClick={handleDownloadSampleJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0f141e] hover:bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-slate-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileJson className="w-3.5 h-3.5 text-slate-400" />
            Sample JSON
          </button>
          {customRecipes.length > 0 && (
            <button
              onClick={handleClearCustom}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset ({customRecipes.length})
            </button>
          )}
        </div>
      </div>

      {loaderMessage && (
        <div
          className={`p-3 rounded-lg border text-xs ${
            loaderMessage.type === 'ok'
              ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-200'
              : 'bg-amber-950/40 border-amber-800/50 text-amber-200'
          }`}
        >
          {loaderMessage.text}
        </div>
      )}

      {/* Search, Cuisine Filter & Serving Scaler */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recipes or ingredients..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0f141e] border border-white/[0.08] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0f141e] border border-white/[0.08] w-fit">
            {(['All', 'Italian', 'Asian', 'Mexican'] as const).map((cuisine) => (
              <button
                key={cuisine}
                onClick={() => setSelectedCuisine(cuisine)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCuisine === cuisine
                    ? 'bg-sky-500/20 text-sky-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cuisine}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0f141e] border border-white/[0.08] text-xs">
            <span className="text-slate-400">Servings</span>
            <button
              onClick={() => setServings((s) => Math.max(1, s - 1))}
              aria-label="Decrease servings"
              className="p-1 rounded bg-white/[0.06] hover:bg-white/[0.1] text-slate-200 cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-mono font-semibold text-white w-6 text-center tabular-nums">{servings}x</span>
            <button
              onClick={() => setServings((s) => Math.min(8, s + 1))}
              aria-label="Increase servings"
              className="p-1 rounded bg-white/[0.06] hover:bg-white/[0.1] text-slate-200 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {userExclusions.length > 0 && (
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filterOutExcluded}
                onChange={(e) => setFilterOutExcluded(e.target.checked)}
                className="rounded accent-sky-500 cursor-pointer"
              />
              <span>Hide {userExclusions.length} exclusions</span>
            </label>
          )}
        </div>
      </div>

      {/* Recipes Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="rounded-xl bg-[#0f141e] border border-white/[0.07] p-8 text-center text-xs text-slate-400">
          No recipes match your current search or filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRecipes.map((recipe: Recipe) => {
            const conflict = checkIngredientConflict(recipe.coreIngredients, userExclusions);
            const scaledKcal = recipe.caloriesPerServing * servings;
            const scaledSodium = recipe.estimatedSodiumMg * servings;
            return (
              <article
                key={recipe.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 ${
                  conflict.hasConflict
                    ? 'bg-[#14111a] border-rose-800/50'
                    : 'bg-[#0f141e] border-white/[0.07]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                    <span>{recipe.cuisine}</span>
                    <span>
                      {scaledKcal} kcal · <span className="text-amber-300">{scaledSodium} mg Na</span>
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-white">{recipe.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{recipe.description}</p>
                  </div>

                  <div className="pt-3 border-t border-white/[0.06] space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Core ingredients ({recipe.coreIngredients.length})</span>
                      {servings > 1 && <span className="font-mono text-sky-300">{servings}x batch</span>}
                    </div>
                    <ul className="text-xs space-y-1 text-slate-300">
                      {recipe.coreIngredients.map((ing, i) => {
                        const isConflict = userExclusions.some((e) => ing.toLowerCase().includes(e.toLowerCase()));
                        return (
                          <li key={i} className={isConflict ? 'text-rose-300 font-semibold underline' : ''}>
                            {ing}
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {conflict.hasConflict && (
                    <p className="text-xs text-rose-300 font-medium">
                      Conflict: {conflict.conflictingIngredients.join(', ')}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-white/[0.06] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-400 tabular-nums">
                    <span>Fridge: {recipe.refrigeratorShelfLifeDays} days</span>
                    <span className={recipe.freezerFriendly ? 'text-sky-300' : 'text-slate-500'}>
                      {recipe.freezerFriendly ? 'Freezer ready' : 'Fresh only'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {recipe.batchPrepInstructions}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
