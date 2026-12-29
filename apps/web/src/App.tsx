import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AIAssistantWidget } from './components/AIAssistantWidget';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { BuyerDashboard } from './pages/BuyerDashboard';
import { FarmManagementPage } from './pages/FarmManagementPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { CropMarketPage } from './pages/CropMarketPage';
import { MandiPricesPage } from './pages/MandiPricesPage';
import { CropListingDetailPage } from './pages/CropListingDetailPage';
import { NewCropListingPage } from './pages/NewCropListingPage';
import { EquipmentPage } from './pages/EquipmentPage';
import { SellerProductsPage } from './pages/SellerProductsPage';
import { SellerEquipmentPage } from './pages/SellerEquipmentPage';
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

const roleHome: Record<UserRole, string> = {
  farmer: '/dashboard',
  buyer: '/buyer-dashboard',
  seller: '/seller-dashboard',
  expert: '/expert-dashboard',
  admin: '/admin-dashboard',
};

const RoleRoute: React.FC<{
  roles: UserRole[];
  allowGuest?: boolean;
  requireVerifiedExpert?: boolean;
  children: React.ReactNode;
}> = ({ roles, allowGuest = false, requireVerifiedExpert = false, children }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="p-8 text-center text-sm text-gray-500">Loading account...</div>;
  if (!user) {
    return allowGuest ? <>{children}</> : <Navigate to="/login" replace />;
  }
  const effectiveRole = user.activeRole;
  const hasRole = user.roles.includes(effectiveRole) && roles.includes(effectiveRole);
  if (!hasRole) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="card p-8 space-y-3">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
            Access Restricted
          </span>
          <h1 className="text-xl font-extrabold text-forest-900">Page Not Available for Your Role</h1>
          <p className="text-xs text-gray-600">
            Your current role ({effectiveRole.toUpperCase()}) does not have permission to access this page.
          </p>
          <Link to={roleHome[effectiveRole] || '/'} className="btn-primary text-xs py-2 px-4 inline-flex">
            Go to My Dashboard
          </Link>
        </div>
      </div>
    );
  }
  if (requireVerifiedExpert && effectiveRole === 'expert' && !user.isVerified) {
    return <Navigate to="/profile" replace />;
  }
  return <>{children}</>;
};

const AppShell: React.FC = () => {
  const { user } = useAuth();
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

          {/* Role-Authorized Workflows */}
          <Route path="/dashboard" element={<RoleRoute roles={['farmer']}><FarmerDashboard /></RoleRoute>} />
          <Route path="/farm-management" element={<RoleRoute roles={['farmer']}><FarmManagementPage /></RoleRoute>} />
          <Route path="/buyer-dashboard" element={<RoleRoute roles={['buyer']}><BuyerDashboard /></RoleRoute>} />
          <Route path="/marketplace" element={<RoleRoute roles={['farmer', 'buyer', 'seller']} allowGuest><MarketplacePage /></RoleRoute>} />
          <Route path="/crop-market" element={<RoleRoute roles={['farmer', 'buyer']} allowGuest><CropMarketPage /></RoleRoute>} />
          <Route path="/mandi-prices" element={<RoleRoute roles={['farmer']} allowGuest><MandiPricesPage /></RoleRoute>} />
          <Route path="/crop-market/new" element={<RoleRoute roles={['farmer']}><NewCropListingPage /></RoleRoute>} />
          <Route path="/crop-market/:id" element={<RoleRoute roles={['farmer', 'buyer']} allowGuest><CropListingDetailPage /></RoleRoute>} />
          <Route path="/equipment" element={<RoleRoute roles={['farmer', 'seller']} allowGuest><EquipmentPage /></RoleRoute>} />
          <Route path="/equipment/my-bookings" element={<RoleRoute roles={['farmer']}><MyBookingsPage /></RoleRoute>} />
          <Route path="/seller/products" element={<RoleRoute roles={['seller']}><SellerProductsPage /></RoleRoute>} />
          <Route path="/seller/equipment/new" element={<RoleRoute roles={['seller']}><SellerEquipmentPage /></RoleRoute>} />
          <Route path="/experts" element={<RoleRoute roles={['farmer']} allowGuest><ExpertsPage /></RoleRoute>} />
          <Route path="/crop-doctor" element={<RoleRoute roles={['farmer']} allowGuest><CropDoctorPage /></RoleRoute>} />
          <Route path="/weather-planning" element={<RoleRoute roles={['farmer']} allowGuest><WeatherPlanningPage /></RoleRoute>} />
          <Route path="/schemes" element={<RoleRoute roles={['farmer']} allowGuest><SchemesPage /></RoleRoute>} />
          <Route path="/profile" element={<RoleRoute roles={['farmer', 'buyer', 'seller', 'expert', 'admin']}><ProfilePage /></RoleRoute>} />

          {/* Role-Specific Dashboards */}
          <Route path="/seller-dashboard" element={<RoleRoute roles={['seller']}><SellerDashboard /></RoleRoute>} />
          <Route path="/expert-dashboard" element={<RoleRoute roles={['expert']} requireVerifiedExpert><ExpertDashboard /></RoleRoute>} />
          <Route path="/admin-dashboard" element={<RoleRoute roles={['admin']}><AdminDashboard /></RoleRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isAuthPage && <>{user?.activeRole !== 'expert' && <AIAssistantWidget />}<Footer /></>}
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
