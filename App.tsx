import React, { useState, useEffect } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { PaymentsScreen } from './components/PaymentsScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { AnalyticsScreen } from './components/AnalyticsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { SplashScreen } from './components/SplashScreen';
import { TutorialOverlay } from './components/TutorialOverlay';
import { Sidebar } from './components/Sidebar';
import { UserProfile, ViewState } from './types';
import { Menu } from 'lucide-react';
import { api, USE_MOCK_API } from './services/api';

const App: React.FC = () => {
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [viewState, setViewState] = useState<ViewState>('AUTH');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    // Session check is handled after splash finishes visually
  }, []);

  const handleSplashFinish = async () => {
    try {
        let currentUser = api.getCurrentUser();
        // If we have a token but no user object (common in real API flow if localstorage cleared but token kept)
        // or just double check validity
        if (!currentUser && localStorage.getItem('tinko_token') && !USE_MOCK_API) {
            try {
                currentUser = await api.getCurrentUserProfileFromApi();
            } catch (e) {
                // Token invalid
                api.logout();
            }
        }

        if (currentUser) {
          setUser(currentUser);
          setViewState('DASHBOARD');
        }
    } catch(e) {
        console.log("Session check failed", e);
    }
    
    setIsAppLoading(false);
    
    // Check for tutorial
    const tutorialDone = localStorage.getItem('tinko_tutorial_done');
    if (user && !tutorialDone) {
      setShowTutorial(true);
    }
  };

  const handleLoginSuccess = async (email: string, isNewUser: boolean) => {
    if (isNewUser) {
      setPendingEmail(email);
      setViewState('ONBOARDING');
    } else {
      let currentUser = api.getCurrentUser();
      
      // For Real API, we might need to fetch the profile now if we didn't get it in the login response
      if (!currentUser && !USE_MOCK_API) {
          try {
              currentUser = await api.getCurrentUserProfileFromApi();
          } catch(e) {
              console.error("Failed to fetch profile after login", e);
          }
      }

      setUser(currentUser);
      setViewState('DASHBOARD');
      // Show tutorial for logins if not done
      if (!localStorage.getItem('tinko_tutorial_done')) {
        setShowTutorial(true);
      }
    }
  };

  const handleOnboardingComplete = (profile: UserProfile) => {
    setUser(profile);
    setViewState('DASHBOARD');
    setShowTutorial(true); // Always show tutorial after onboarding
  };

  const handleTutorialComplete = () => {
    setShowTutorial(false);
    localStorage.setItem('tinko_tutorial_done', 'true');
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setViewState('AUTH');
  };

  if (isAppLoading) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  if (viewState === 'AUTH') {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  if (viewState === 'ONBOARDING') {
    return <OnboardingScreen email={pendingEmail} onComplete={handleOnboardingComplete} />;
  }

  const renderContent = () => {
    switch (viewState) {
      case 'DASHBOARD':
        return <DashboardScreen />;
      case 'PAYMENTS':
        return <PaymentsScreen businessName={user?.businessName || 'Business'} />;
      case 'ANALYTICS':
        return <AnalyticsScreen />;
      case 'SETTINGS':
        return <SettingsScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-slate-900">
      <Sidebar 
        currentView={viewState} 
        onNavigate={setViewState} 
        onLogout={handleLogout} 
      />
      
      {/* Mobile Header */}
      <div className="md:hidden bg-surface border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
             <span className="text-white font-bold">T</span>
           </div>
           <span className="text-lg font-bold text-slate-900">Tinko</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-600 p-1">
          <Menu />
        </button>
      </div>
      
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface border-b border-slate-200 p-4 absolute w-full z-30 shadow-xl">
          <div className="flex flex-col gap-2">
            <button onClick={() => { setViewState('DASHBOARD'); setMobileMenuOpen(false); }} className="p-3 text-left hover:bg-slate-50 rounded-lg text-slate-700 font-medium">Dashboard</button>
            <button onClick={() => { setViewState('PAYMENTS'); setMobileMenuOpen(false); }} className="p-3 text-left hover:bg-slate-50 rounded-lg text-slate-700 font-medium">Payments</button>
            <button onClick={() => { setViewState('ANALYTICS'); setMobileMenuOpen(false); }} className="p-3 text-left hover:bg-slate-50 rounded-lg text-slate-700 font-medium">Analytics</button>
            <button onClick={() => { setViewState('SETTINGS'); setMobileMenuOpen(false); }} className="p-3 text-left hover:bg-slate-50 rounded-lg text-slate-700 font-medium">Settings</button>
            <button onClick={handleLogout} className="p-3 text-left text-red-600 hover:bg-red-50 rounded-lg font-medium">Logout</button>
          </div>
        </div>
      )}

      <main className="md:ml-64 p-6 lg:p-10 max-w-7xl mx-auto">
        <div className="mb-8">
           <h1 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-1">
             {user?.businessName}
           </h1>
           <p className="text-xs text-slate-400">
             Portal / {viewState.charAt(0) + viewState.slice(1).toLowerCase()}
           </p>
        </div>
        {renderContent()}
      </main>

      {showTutorial && <TutorialOverlay onComplete={handleTutorialComplete} />}
    </div>
  );
};

export default App;