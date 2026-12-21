import React from 'react';
import { AppStateProvider, AppViewKey, useAppState } from './state/AppStateContext';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { PhysicalBaselineView } from './components/PhysicalBaselineView';
import { DeviceImportView } from './components/DeviceImportView';
import { DailyPrayerAndLoveLettersView } from './components/DailyPrayerAndLoveLettersView';
import { ExclusionEngineView } from './components/ExclusionEngineView';
import { CookbookView } from './components/CookbookView';
import { NaturalCareView } from './components/NaturalCareView';
import { PriesthoodSermonsView } from './components/PriesthoodSermonsView';
import { PortabilityView } from './components/PortabilityView';
import { AuthModal } from './components/AuthModal';
import { OptInUpdateModal } from './components/OptInUpdateModal';
import { OfflineIndicator } from './components/OfflineIndicator';

const ActiveModuleRouter: React.FC = () => {
  const {
    activeView,
    setActiveView,
    profileState,
    updateProfileState,
    toggleUnitSystem,
    dailyPrayers,
    savePrayer,
    slotInfo,
    sharedAnchor,
    saveAnchorProfile,
    currentUser,
    isAuthModalOpen,
    setIsAuthModalOpen,
    isUpdateModalOpen,
    setIsUpdateModalOpen,
  } = useAppState();

  const recipientLabel = slotInfo.isConfigured ? slotInfo.displayName : 'Beloved Steward';

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <DashboardView
            profileState={profileState}
            onUpdateState={updateProfileState}
            onNavigateTab={(tab) => setActiveView(tab as AppViewKey)}
          />
        );
      case 'physical':
        return (
          <PhysicalBaselineView
            profileState={profileState}
            onUpdateState={updateProfileState}
            onToggleUnitSystem={toggleUnitSystem}
          />
        );
      case 'devices':
        return (
          <DeviceImportView
            profileState={profileState}
            onUpdateState={updateProfileState}
          />
        );
      case 'prayers':
        return (
          <DailyPrayerAndLoveLettersView
            prayers={dailyPrayers}
            onSavePrayer={savePrayer}
            recipientName={recipientLabel}
          />
        );
      case 'exclusions':
        return (
          <ExclusionEngineView
            profileState={profileState}
            onUpdateState={updateProfileState}
          />
        );
      case 'cookbook':
        return (
          <CookbookView
            userExclusions={profileState.dietaryExclusions || []}
          />
        );
      case 'naturalcare':
        return <NaturalCareView />;
      case 'wwjd':
        return <PriesthoodSermonsView />;
      case 'portability':
        return (
          <PortabilityView
            profileState={profileState}
            onUpdateState={updateProfileState}
          />
        );
      default:
        return null;
    }
  };

  return (
    <AppShell>
      {renderActiveView()}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        sharedProfile={sharedAnchor}
        onSaveAnchorProfile={saveAnchorProfile}
      />

      <OptInUpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        profileState={profileState}
      />

      <OfflineIndicator />
    </AppShell>
  );
};

export default function App() {
  return (
    <AppStateProvider>
      <ActiveModuleRouter />
    </AppStateProvider>
  );
}
