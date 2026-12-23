import React from 'react';
import { AppStateProvider, useAppState } from './store/AppStateContext';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { Modals } from './components/layout/Modals';
import { FeedbackOverlays } from './features/notifications/components/FeedbackOverlays';
import { RoomitraLoader } from './components/ui/RoomitraLoader';
import { SiteHomePage } from './pages/SiteHomePage';
import { AboutPage } from './pages/AboutPage';
import { AuthPage } from './pages/auth/AuthPage';
import { HomePage } from './pages/rooms/HomePage';
import { MessPage } from './pages/mess/MessPage';
import { ListMessPage } from './pages/mess/ListMessPage';
import { SearchPage } from './pages/rooms/SearchPage';
import { ResultsPage } from './pages/rooms/ResultsPage';
import { FilterPage } from './pages/rooms/FilterPage';
import { ListingDetailPage } from './pages/rooms/ListingDetailPage';
import { MapPage } from './pages/rooms/MapPage';
import { ListRoomPage } from './pages/rooms/ListRoomPage';
import { WishlistPage } from './pages/rooms/WishlistPage';
import { InboxPage } from './pages/inbox/InboxPage';
import { NotificationsPage } from './pages/notifications/NotificationsPage';
import { ProfilePage } from './pages/account/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';

function RoomMitraShell() {
  const {
    activeScreen,
    isInitialLoading,
    loadProgress,
    isActionLoading,
    actionProgress,
    skipInitialLoader,
  } = useAppState();
  const isLoaderPreview =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('loader') === '1';

  const activeDone = !isLoaderPreview && !isInitialLoading && !isActionLoading;
  const activeProgress = isLoaderPreview ? null : isInitialLoading ? loadProgress : actionProgress;

  const renderScreen = () => {
    switch (activeScreen) {
      case 'landing':
        return <SiteHomePage />;
      case 'about':
        return <AboutPage />;
      case 'auth':
        return <AuthPage />;
      case 'home':
        return <HomePage />;
      case 'mess':
        return <MessPage />;
      case 'list-mess':
        return <ListMessPage />;
      case 'search':
        return <SearchPage />;
      case 'results':
        return <ResultsPage />;
      case 'filter':
        return <FilterPage />;
      case 'detail':
        return <ListingDetailPage />;
      case 'map':
        return <MapPage />;
      case 'list-room':
        return <ListRoomPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'messages':
      case 'chat':
        return <InboxPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'profile':
        return <ProfilePage />;
      case '404':
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col overflow-x-clip">
      <Navbar />
      <main className="flex-1 w-full">{renderScreen()}</main>
      <BottomNav />
      <Modals />
      <FeedbackOverlays />
      <RoomitraLoader
        progress={activeProgress}
        done={activeDone}
        onSkip={isLoaderPreview || !isInitialLoading ? undefined : skipInitialLoader}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <RoomMitraShell />
    </AppStateProvider>
  );
}
