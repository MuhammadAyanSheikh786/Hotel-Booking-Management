import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Login } from './views/Login';
import { Dashboard } from './views/Dashboard';
import { RoomManagement } from './views/RoomManagement';
import { BookingManagement } from './views/BookingManagement';
import { Reports } from './views/Reports';
import { UserBooking } from './views/UserBooking';
import { initializeStorage, isAdminLoggedIn } from './utils/storage';

// Initialize local storage with default data
initializeStorage();

export function App() {
  const [currentView, setCurrentView] = useState<string>('user');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if admin is already logged in
    if (isAdminLoggedIn()) {
      setIsAuthenticated(true);
      setCurrentView('dashboard');
    }
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
    setCurrentView('dashboard');
  };

  const handleNavigate = (view: string) => {
    if (view === 'login') {
      setIsAuthenticated(false);
    }
    setCurrentView(view);
  };

  const handleUserView = () => {
    setCurrentView('user');
  };

  // Render user booking view
  if (currentView === 'user') {
    return <UserBooking onBackToAdmin={() => setCurrentView('login')} />;
  }

  // Render login view
  if (currentView === 'login' || !isAuthenticated) {
    return (
      <div className="relative">
        <Login onLogin={handleLogin} />
        <button
          onClick={handleUserView}
          className="fixed bottom-4 right-4 px-4 py-2 bg-white text-blue-600 rounded-lg shadow-lg border border-blue-200 hover:bg-blue-50 transition-colors"
        >
          View as Guest
        </button>
      </div>
    );
  }

  // Render admin views
  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'rooms':
        return <RoomManagement />;
      case 'bookings':
        return <BookingManagement />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout
      currentView={currentView}
      onNavigate={handleNavigate}
      isAdmin={true}
    >
      {renderContent()}
    </Layout>
  );
}
