import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navigation from './components/Navigation';
import ProfilePage from './pages/ProfilePage';
import MoviesPage from './pages/MoviesPage';
import WatchedMoviesPage from './pages/WatchedMoviesPage';
import LikedMoviesPage from './pages/LikedMoviesPage';
import ListsPage from './pages/ListsPage';
import LoginPage from './pages/LoginPage';
import CoupleSettingsPage from './pages/CoupleSettingsPage';
import EditProfilePage from './pages/EditProfilePage';

type View = 'discover' | 'liked' | 'watched' | 'lists' | 'profile' | 'settings' | 'editProfile';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<View>('discover');

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm font-medium">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'discover':
        return <MoviesPage />;
      case 'liked':
        return <LikedMoviesPage onBack={() => setActiveTab('discover')} />;
      case 'watched':
        return <WatchedMoviesPage onBack={() => setActiveTab('discover')} />;
      case 'lists':
        return <ListsPage onBack={() => setActiveTab('discover')} />;
      case 'profile':
        return (
          <ProfilePage
            onNavigateToSettings={() => setActiveTab('settings')}
            onNavigateToEditProfile={() => setActiveTab('editProfile')}
          />
        );
      case 'settings':
        return <CoupleSettingsPage onBack={() => setActiveTab('profile')} />;
      case 'editProfile':
        return <EditProfilePage onBack={() => setActiveTab('profile')} />;
      default:
        return <MoviesPage />;
    }
  };

  const navActiveTab = (activeTab === 'settings' || activeTab === 'editProfile') ? 'profile' : activeTab;

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route
          path="*"
          element={
            <>
              {renderContent()}
              <Navigation
                activeTab={navActiveTab}
                onTabChange={(tab) => setActiveTab(tab as View)}
              />
            </>
          }
        />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
