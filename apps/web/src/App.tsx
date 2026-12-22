import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AIAssistantWidget } from './components/AIAssistantWidget';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { MarketplacePage } from './pages/MarketplacePage';
import { CropMarketPage } from './pages/CropMarketPage';
import { MandiPricesPage } from './pages/MandiPricesPage';
import { CropListingDetailPage } from './pages/CropListingDetailPage';
import { NewCropListingPage } from './pages/NewCropListingPage';
import { EquipmentPage } from './pages/EquipmentPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { ExpertsPage } from './pages/ExpertsPage';
import { CropDoctorPage } from './pages/CropDoctorPage';
import { WeatherPlanningPage } from './pages/WeatherPlanningPage';
import { SchemesPage } from './pages/SchemesPage';
import { ProfilePage } from './pages/ProfilePage';
import { SellerDashboard } from './pages/SellerDashboard';
import { ExpertDashboard } from './pages/ExpertDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { OpeningSplash } from './components/OpeningSplash';
import { ThemeToggle } from './components/ThemeToggle';
import { RotateCcw } from 'lucide-react';
import { UserRole } from '@kisan-setu/shared';

const DashboardAccess: React.FC<{ role: UserRole; children: React.ReactNode }> = ({ role, children }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="p-8 text-center">Loading account...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role === 'expert' && !user.isVerified) return <Navigate to="/profile" replace />;
  if (!user.roles.includes(role)) return <Navigate to="/profile" replace />;
  return <>{children}</>;
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showSplash, setShowSplash] = React.useState(
    () => location.pathname === '/' && sessionStorage.getItem('krushisetu_splash_seen') !== 'true'
  );

  const finishSplash = React.useCallback(() => {
    sessionStorage.setItem('krushisetu_splash_seen', 'true');
    setShowSplash(false);
    if (location.pathname === '/') {
      navigate('/login', { replace: true });
    }
  }, [location.pathname, navigate]);

  const replaySplash = React.useCallback(() => setShowSplash(true), []);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const routeTheme = location.pathname === '/'
    ? 'home'
    : location.pathname.startsWith('/crop-market') || location.pathname.startsWith('/mandi-prices')
      ? 'market'
      : location.pathname.startsWith('/equipment')
        ? 'equipment'
        : location.pathname.startsWith('/experts')
          ? 'experts'
          : location.pathname.startsWith('/crop-doctor')
            ? 'doctor'
            : location.pathname.startsWith('/weather')
              ? 'weather'
              : location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/seller-dashboard') || location.pathname.startsWith('/expert-dashboard') || location.pathname.startsWith('/admin-dashboard')
                ? 'dashboard'
                : 'default';

  return (
    <div
      data-route-theme={routeTheme}
      className={isAuthPage ? 'app-route app-auth min-h-screen bg-canvas text-slate-900' : 'app-route min-h-screen flex flex-col bg-canvas text-slate-900 font-sans selection:bg-forest-100 selection:text-forest-900'}
    >
      {showSplash && <OpeningSplash onFinish={finishSplash} />}
      {isAuthPage && <ThemeToggle />}
      {location.pathname === '/register' && (
        <button
          type="button"
          className="theme-toggle app-replay-toggle"
          onClick={replaySplash}
          aria-label="Replay welcome animation"
          title="Replay welcome animation"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      )}
      {!isAuthPage && <Navbar />}
      <main key={location.pathname} className={isAuthPage ? 'app-main route-enter min-h-screen' : 'app-main route-enter flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6'}>
        <Routes>
          {/* Public & General Pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Farmer & Core Workflows */}
          <Route path="/dashboard" element={<DashboardAccess role="farmer"><FarmerDashboard /></DashboardAccess>} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/crop-market" element={<CropMarketPage />} />
          <Route path="/mandi-prices" element={<MandiPricesPage />} />
          <Route path="/crop-market/new" element={<NewCropListingPage />} />
          <Route path="/crop-market/:id" element={<CropListingDetailPage />} />
          <Route path="/equipment" element={<EquipmentPage />} />
          <Route path="/equipment/my-bookings" element={<MyBookingsPage />} />
          <Route path="/experts" element={<ExpertsPage />} />
          <Route path="/crop-doctor" element={<CropDoctorPage />} />
          <Route path="/weather-planning" element={<WeatherPlanningPage />} />
          <Route path="/schemes" element={<SchemesPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* Role-Specific Dashboards */}
          <Route path="/seller-dashboard" element={<DashboardAccess role="seller"><SellerDashboard /></DashboardAccess>} />
          <Route path="/expert-dashboard" element={<DashboardAccess role="expert"><ExpertDashboard /></DashboardAccess>} />
          <Route path="/admin-dashboard" element={<DashboardAccess role="admin"><AdminDashboard /></DashboardAccess>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isAuthPage && <><AIAssistantWidget /><Footer /></>}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
