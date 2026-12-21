import { lazy, Suspense, useEffect, useState } from 'react';
import { TRINITY_MODULES, type TrinityModuleId } from '../core/governance';

const VeritasApp = lazy(() => import('../apps/veritas/App'));
const ScripturesApp = lazy(() => import('../apps/scriptures/App'));
const WellnessApp = lazy(() => import('../apps/wellness/App'));

const SHORT_NAMES: Record<TrinityModuleId, string> = {
  veritas: 'Veritas 7',
  scriptures: 'Scriptures',
  wellness: 'Live With God',
};

const STORAGE_KEY = 'trinity_active_module';

function readInitialModule(): TrinityModuleId {
  const fromHash = window.location.hash.replace('#/', '').replace('#', '') as TrinityModuleId;
  if (TRINITY_MODULES.some((m) => m.id === fromHash)) return fromHash;
  const saved = localStorage.getItem(STORAGE_KEY) as TrinityModuleId | null;
  if (saved && TRINITY_MODULES.some((m) => m.id === saved)) return saved;
  return 'scriptures';
}

export default function TrinityShell() {
  const [active, setActive] = useState<TrinityModuleId>(readInitialModule);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.trinityApp = active;
    root.classList.toggle('dark', active !== 'scriptures');
    localStorage.setItem(STORAGE_KEY, active);
    if (window.location.hash !== `#/${active}`) {
      history.replaceState(null, '', `#/${active}`);
    }
    const mod = TRINITY_MODULES.find((m) => m.id === active);
    document.title = mod ? `${mod.name} — Voice of God` : 'Voice of God';
  }, [active]);

  useEffect(() => {
    const onHash = () => setActive(readInitialModule());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <>
      <nav className="trinity-bar" aria-label="Voice of God modules">
        <span className="trinity-brand">
          <img src="/Veritas7FinalLogo.webp" alt="" />
          <span className="trinity-brand-text">VOICE OF GOD</span>
        </span>
        {TRINITY_MODULES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="trinity-tab"
            aria-current={active === m.id ? 'page' : undefined}
            title={m.role}
            onClick={() => {
              setActive(m.id);
              window.scrollTo({ top: 0 });
            }}
          >
            {SHORT_NAMES[m.id]}
          </button>
        ))}
      </nav>
      <div data-trinity-module={active}>
        <Suspense fallback={<div className="trinity-loading">Loading {SHORT_NAMES[active]}…</div>}>
          {active === 'veritas' && <VeritasApp />}
          {active === 'scriptures' && <ScripturesApp />}
          {active === 'wellness' && <WellnessApp />}
        </Suspense>
      </div>
    </>
  );
}
