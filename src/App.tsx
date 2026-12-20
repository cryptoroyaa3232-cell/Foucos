import React, { useState } from 'react';
import { FocusSyncProvider, useFocusSync } from './context/FocusSyncContext';
import { FloatingNavCapsule } from './components/FloatingNavCapsule';
import { SwipeTabView } from './components/SwipeTabView';
import { BlockShieldModal } from './components/BlockShieldModal';
import { ToastHost } from './components/ToastHost';
import { AuthScreen } from './screens/AuthScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { LimitsScreen } from './screens/LimitsScreen';
import { FocusScreen } from './screens/FocusScreen';
import { AnalyticsScreen } from './screens/AnalyticsScreen';
import { DevicesScreen } from './screens/DevicesScreen';
import { SettingsScreen } from './screens/SettingsScreen';

const FocusSyncShell: React.FC = () => {
  const { signedIn, route, activeTab, setActiveTab, isFa } = useFocusSync();
  const [swipeProgress, setSwipeProgress] = useState<number | null>(null);

  if (!signedIn) {
    return (
      <>
        <AuthScreen />
        <ToastHost />
      </>
    );
  }

  const isMainTab = route !== 'devices' && route !== 'settings';

  return (
    <div className="min-h-screen text-[var(--fs-text-primary)]">
      <FloatingNavCapsule swipeProgress={swipeProgress} />

      <main className="md:ps-[240px] min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-32 md:pb-12">
          <SwipeTabView
            activeTab={activeTab}
            enabled={isMainTab}
            isFa={isFa}
            onChangeTab={setActiveTab}
            onSwipeProgress={setSwipeProgress}
          >
            {route === 'dashboard' && <DashboardScreen />}
            {route === 'limits' && <LimitsScreen />}
            {route === 'focus' && <FocusScreen />}
            {route === 'analytics' && <AnalyticsScreen />}
            {route === 'devices' && <DevicesScreen />}
            {route === 'settings' && <SettingsScreen />}
          </SwipeTabView>
        </div>
      </main>

      <BlockShieldModal />
      <ToastHost />
    </div>
  );
};

export const App: React.FC = () => (
  <FocusSyncProvider>
    <FocusSyncShell />
  </FocusSyncProvider>
);

export default App;
