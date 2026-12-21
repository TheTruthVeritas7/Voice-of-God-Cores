import React, { useState } from 'react';
import { AlertTriangle, Check, Plus, Shield, Trash2 } from 'lucide-react';
import { ProfileSlotState } from '../utils/storageAndSync';
import { COOKBOOK_RECIPES } from '../data/cookbookData';
import { checkIngredientConflict } from '../utils/nutrition';

interface ExclusionEngineViewProps {
  profileState: ProfileSlotState;
  onUpdateState: (newState: ProfileSlotState) => void;
}

export const ExclusionEngineView: React.FC<ExclusionEngineViewProps> = ({
  profileState,
  onUpdateState,
}) => {
  const [newExclusionInput, setNewExclusionInput] = useState('');
  const exclusions = profileState.dietaryExclusions || [];

  const handleAddExclusion = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newExclusionInput.trim().toLowerCase();
    if (!trimmed || exclusions.includes(trimmed)) return;

    const updated = [...exclusions, trimmed];
    onUpdateState({
      ...profileState,
      dietaryExclusions: updated,
    });
    setNewExclusionInput('');
  };

  const handleRemoveExclusion = (item: string) => {
    const updated = exclusions.filter(e => e !== item);
    onUpdateState({
      ...profileState,
      dietaryExclusions: updated,
    });
  };

  const handleClearAll = () => {
    onUpdateState({
      ...profileState,
      dietaryExclusions: [], // Reset to clean preset-free empty list
    });
  };

  // Common quick-toggle suggestions (NOT pre-loaded, user can click to add)
  const commonSuggestions = ['peanuts', 'tree nuts', 'dairy', 'gluten', 'shellfish', 'soy', 'eggs', 'nightshades'];

  return (
    <div className="space-y-6">
      {/* Engine Header */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Allergy &amp; Dietary Exclusion Engine</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-rose-300 border border-slate-700">
                  Private Client State
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Generic &amp; Preset-Free • Defaults to empty <code className="text-slate-300 font-mono">[]</code> with zero pre-loaded personal preferences
              </p>
            </div>
          </div>
          {exclusions.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-xs font-semibold text-slate-400 hover:text-rose-400 transition cursor-pointer"
            >
              Reset to Empty []
            </button>
          )}
        </div>
      </div>

      {/* Input & Active Exclusions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Custom Input Card */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white">Add Allergy, Intolerance or Food Exclusion</h3>
          <p className="text-xs text-slate-400">
            Define any ingredient, allergen, or food item to dynamically filter all meal plans and cookbook recipes for this profile slot.
          </p>

          <form onSubmit={handleAddExclusion} className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. peanuts, dairy, gluten, garlic, shellfish..."
              value={newExclusionInput}
              onChange={(e) => setNewExclusionInput(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
            />
            <button
              type="submit"
              disabled={!newExclusionInput.trim()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-xs font-semibold text-white transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          {/* Quick Add Suggestion Chips (User-Opt-In Only) */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <span className="text-[11px] text-slate-400 block">Quick-add common allergens:</span>
            <div className="flex flex-wrap gap-1.5">
              {commonSuggestions.map((sug) => {
                const isAdded = exclusions.includes(sug);
                return (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => {
                      if (isAdded) {
                        handleRemoveExclusion(sug);
                      } else {
                        onUpdateState({
                          ...profileState,
                          dietaryExclusions: [...exclusions, sug],
                        });
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                      isAdded
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                    }`}
                  >
                    {isAdded ? `✓ ${sug}` : `+ ${sug}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Exclusions List */}
        <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Active Exclusions for Profile ({exclusions.length})</h3>
            <span className="text-[11px] font-mono text-slate-400">
              {exclusions.length === 0 ? 'Empty Default []' : 'Custom Active Filter'}
            </span>
          </div>

          {exclusions.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 text-center space-y-2">
              <Check className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="text-xs font-semibold text-slate-200">Zero Active Dietary Exclusions</p>
              <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                No personal food restrictions have been added to this profile slot. All recipes and stewardship meals are currently available.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto p-1">
              {exclusions.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-950/70 border border-rose-800/60 text-rose-200"
                >
                  {item}
                  <button
                    onClick={() => handleRemoveExclusion(item)}
                    aria-label={`Remove ${item}`}
                    className="p-0.5 hover:text-white transition cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Filter Verification Preview against Digital Cookbook */}
      <div className="rounded-2xl bg-[#0f141e] border border-white/[0.07] p-5 shadow-xl space-y-3">
        <h3 className="text-sm font-bold text-white">Live Cookbook Compatibility Preview</h3>
        <p className="text-xs text-slate-400">
          Dynamically evaluated against your active exclusions:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
          {COOKBOOK_RECIPES.map((recipe) => {
            const conflict = checkIngredientConflict(recipe.coreIngredients, exclusions);
            return (
              <div
                key={recipe.id}
                className={`p-3.5 rounded-xl border text-xs space-y-2 transition ${
                  conflict.hasConflict
                    ? 'bg-rose-950/20 border-rose-900/50 text-slate-300'
                    : 'bg-slate-900/80 border-slate-800 text-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="font-semibold text-white">{recipe.name}</span>
                  <span className="text-[10px] text-slate-400 shrink-0 font-medium">{recipe.cuisine}</span>
                </div>

                <div className="text-[11px] text-slate-400 line-clamp-2">
                  {recipe.coreIngredients.join(', ')}
                </div>

                {conflict.hasConflict ? (
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-rose-400 bg-rose-950/60 p-1.5 rounded-lg border border-rose-900/60">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>Excluded: {conflict.conflictingIngredients.join(', ')}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-400">
                    <Check className="w-3 h-3" /> Safe for this profile
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
