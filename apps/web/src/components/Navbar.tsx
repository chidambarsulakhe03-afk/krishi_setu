import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ThemeToggle } from './ThemeToggle';
import { SupportedLanguage, supportedLanguageOptions } from '@kisan-setu/shared';
import {
  Sprout,
  ShoppingBag,
  TrendingUp,
  Tractor,
  UserCheck,
  Stethoscope,
  CloudSun,
  Landmark,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  Globe,
  LayoutDashboard,
  BarChart3,
  PackageCheck,
  Truck,
  ShieldCheck
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout, language, setLanguage, t } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsList, setNotificationsList] = useState<any[]>([]);

  useEffect(() => {
    if (!user) {
      setUnreadNotifications(0);
      setNotificationsList([]);
      return;
    }

    let active = true;
    const loadNotifications = () => {
      api.getNotifications()
        .then((res) => {
          if (active && res.success && res.data) {
            setUnreadNotifications(res.data.unreadCount || 0);
            setNotificationsList(res.data.notifications || []);
          }
        })
        .catch((error) => console.error('Failed to load notifications:', error));
    };

    loadNotifications();
    const intervalId = window.setInterval(loadNotifications, 30000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [user, location.pathname]);

  const handleMarkNotificationsRead = async () => {
    setNotificationsOpen(!notificationsOpen);
    if (!notificationsOpen && unreadNotifications > 0) {
      await api.markNotificationsRead();
      setUnreadNotifications(0);
    }
  };

  const navLinks = [
    { name: t.nav.dashboard, path: '/dashboard', icon: LayoutDashboard, requiresAuth: true },
    { name: t.nav.cropMarket, path: '/crop-market', icon: TrendingUp },
    { name: (t.nav as any).mandiPrices || 'Mandi Rates', path: '/mandi-prices', icon: BarChart3 },
    { name: t.nav.marketplace, path: '/marketplace', icon: ShoppingBag },
    { name: t.nav.equipment, path: '/equipment', icon: Tractor },
    { name: t.nav.experts, path: '/experts', icon: UserCheck },
    { name: t.nav.cropDoctor, path: '/crop-doctor', icon: Stethoscope },
    { name: t.nav.weather, path: '/weather-planning', icon: CloudSun },
    { name: t.nav.schemes, path: '/schemes', icon: Landmark }
  ];

  const getRoleNavLinks = () => {
    const role = user?.activeRole;
    if (!role) return navLinks;
    if (role === 'farmer') return navLinks;
    if (role === 'buyer') {
      return [
        { name: 'Browse Crop Market', path: '/crop-market', icon: TrendingUp },
        { name: 'Agricultural Marketplace', path: '/marketplace', icon: ShoppingBag },
        { name: 'My Orders', path: '/profile?tab=orders', icon: PackageCheck, requiresAuth: true }
      ];
    }
    if (role === 'seller') {
      return [
        { name: 'Seller Dashboard', path: '/seller-dashboard', icon: LayoutDashboard, requiresAuth: true },
        { name: 'Agricultural Marketplace', path: '/marketplace', icon: ShoppingBag },
        { name: 'Orders Received', path: '/seller-dashboard?tab=orders', icon: Truck, requiresAuth: true }
      ];
    }
    if (role === 'expert') {
      return [
        { name: 'Doctor Dashboard', path: '/expert-dashboard', icon: UserCheck, requiresAuth: true }
      ];
    }
    if (role === 'admin') {
      return [
        { name: t.nav.adminDashboard, path: '/admin-dashboard', icon: ShieldCheck, requiresAuth: true }
      ];
    }
    return navLinks;
  };

  const visibleNavLinks = getRoleNavLinks();
  const compactDesktopNav = visibleNavLinks.length <= 4;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-xs">
      {/* Top emergency & language utility bar */}
      <div className="bg-forest-900 text-white text-xs py-1.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="inline-block w-2 h-2 rounded-full bg-accent animate-pulse"></span>
            {(!user || user.activeRole === 'farmer') && (
              <>
                <span className="hidden sm:inline">Kisan Toll-Free Helpline: <strong>1800-180-1551</strong> (Kisan Call Centre)</span>
                <span className="sm:hidden">Helpline: <strong>1800-180-1551</strong></span>
              </>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 cursor-pointer bg-forest-800/80 hover:bg-forest-800 px-2 py-0.5 rounded text-xs">
              <Globe className="w-3.5 h-3.5 text-accent" />
              <select
                aria-label={t.common.language}
                value={language}
                onChange={(event) => setLanguage(event.target.value as SupportedLanguage)}
                className="bg-transparent text-white font-medium focus:outline-none"
              >
                {supportedLanguageOptions.map((option) => (
                  <option key={option.value} value={option.value} className="text-gray-900">{option.label}</option>
                ))}
              </select>
            </div>
            {user && (
              <span className="hidden md:inline text-forest-100">
                {user.name} ({user.activeRole.toUpperCase()})
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center shadow-sm group-hover:bg-forest-900 transition">
              <Sprout className="w-6 h-6 text-accent" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-forest-800 block leading-tight">
                {language === 'kn' ? 'ಕೃಷಿ ಸೇತು' : language === 'hi' ? 'कृषि सेतु' : language === 'mr' ? 'कृषी सेतू' : 'KrushiSetu'}
              </span>
              <span className="text-[10px] text-gray-500 font-medium tracking-wide uppercase block">
                Smart Agriculture
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className={compactDesktopNav ? 'hidden md:flex items-center space-x-1' : 'hidden 2xl:flex items-center space-x-1'}>
            {visibleNavLinks.map((item) => {
              if (item.requiresAuth && !user) return null;
              const Icon = item.icon;
              const isActive = item.path.includes('?')
                ? `${location.pathname}${location.search}` === item.path
                : location.pathname === item.path && !location.search;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-forest-50 text-forest-800 font-semibold'
                      : 'text-gray-600 hover:text-forest-800 hover:bg-gray-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-forest-800' : 'text-gray-400'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {user ? (
              <>
                {/* Specific Role Dashboards (only shown as quick switcher when in another role) */}
                {user.roles.includes('seller') && user.activeRole !== 'seller' && (
                  <Link
                    to="/seller-dashboard"
                    className="hidden md:inline-flex text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                  >
                    {t.nav.sellerDashboard}
                  </Link>
                )}
                {user.roles.includes('expert') && user.activeRole !== 'expert' && (
                  <Link
                    to="/expert-dashboard"
                    className="hidden md:inline-flex text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100"
                  >
                    {t.nav.expertDashboard}
                  </Link>
                )}
                {user.roles.includes('admin') && user.activeRole !== 'admin' && (
                  <Link
                    to="/admin-dashboard"
                    className="hidden md:inline-flex text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100"
                  >
                    {t.nav.adminDashboard}
                  </Link>
                )}

                {/* Notifications Dropdown */}
                <div className="relative">
                  <button
                    onClick={handleMarkNotificationsRead}
                    aria-label="View notifications"
                    className="relative p-2 rounded-full text-gray-500 hover:text-forest-800 hover:bg-gray-100 focus:outline-none"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotifications > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {unreadNotifications}
                      </span>
                    )}
                  </button>

                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="flex justify-between items-center border-b pb-2 mb-2">
                        <h4 className="font-semibold text-sm text-gray-800">Notifications</h4>
                        <span className="text-xs text-gray-400">{notificationsList.length} recent</span>
                      </div>
                      <div className="max-h-72 overflow-y-auto space-y-2">
                        {notificationsList.length === 0 ? (
                          <p className="text-xs text-gray-500 text-center py-4">No notifications yet.</p>
                        ) : (
                          notificationsList.map((n) => {
                            const content = (
                              <>
                                <p className="font-semibold text-forest-900">{n.title}</p>
                                <p className="text-gray-600 mt-0.5">{n.message}</p>
                              </>
                            );
                            const className = 'block p-2.5 rounded-xl bg-gray-50 hover:bg-forest-50/50 text-xs';
                            return n.link ? (
                              <Link
                                key={n._id}
                                to={n.link}
                                onClick={() => setNotificationsOpen(false)}
                                className={className}
                              >
                                {content}
                              </Link>
                            ) : (
                              <div key={n._id} className={className}>
                                {content}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile link */}
                <Link
                  to="/profile"
                  className="p-1.5 rounded-full border border-gray-200 hover:border-forest-800 transition flex items-center gap-1.5"
                  title="Profile"
                >
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-7 h-7 rounded-full object-cover" />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center font-bold text-xs">
                      {user.name[0]}
                    </div>
                  )}
                </Link>

                {/* Logout */}
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="p-2 text-gray-500 hover:text-red-600 rounded-lg"
                  title={t.nav.logout}
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-outline text-xs sm:text-sm py-1.5 px-3">
                  {t.nav.login}
                </Link>
                <Link to="/register" className="btn-primary text-xs sm:text-sm py-1.5 px-3.5">
                  {t.nav.register}
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={compactDesktopNav ? 'md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100' : '2xl:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100'}
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className={compactDesktopNav ? 'md:hidden border-t border-gray-100 bg-white px-4 pt-3 pb-6 space-y-1' : '2xl:hidden border-t border-gray-100 bg-white px-4 pt-3 pb-6 space-y-1'}>
          {visibleNavLinks.map((item) => {
            if (item.requiresAuth && !user) return null;
            const Icon = item.icon;
            const isActive = item.path.includes('?')
              ? `${location.pathname}${location.search}` === item.path
              : location.pathname === item.path && !location.search;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                  isActive ? 'bg-forest-50 text-forest-800 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-forest-800' : 'text-gray-400'}`} />
                {item.name}
              </Link>
            );
          })}

          {user && (
            <div className="pt-3 border-t border-gray-100 mt-2 space-y-1">
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <User className="w-5 h-5 text-gray-400" />
                {t.nav.profile}
              </Link>
              {user.roles.includes('seller') && user.activeRole !== 'seller' && (
                <Link
                  to="/seller-dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-emerald-800 hover:bg-emerald-50"
                >
                  <ShoppingBag className="w-5 h-5 text-emerald-600" />
                  {t.nav.sellerDashboard}
                </Link>
              )}
              {user.roles.includes('expert') && user.activeRole !== 'expert' && (
                <Link
                  to="/expert-dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-blue-800 hover:bg-blue-50"
                >
                  <UserCheck className="w-5 h-5 text-blue-600" />
                  {t.nav.expertDashboard}
                </Link>
              )}
              {user.roles.includes('admin') && user.activeRole !== 'admin' && (
                <Link
                  to="/admin-dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-purple-800 hover:bg-purple-50"
                >
                  <LayoutDashboard className="w-5 h-5 text-purple-600" />
                  {t.nav.adminDashboard}
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
};
