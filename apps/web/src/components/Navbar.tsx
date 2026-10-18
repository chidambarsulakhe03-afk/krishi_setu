import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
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
  LayoutDashboard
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
    if (user) {
      api.getNotifications()
        .then((res) => {
          if (res.success && res.data) {
            setUnreadNotifications(res.data.unreadCount || 0);
            setNotificationsList(res.data.notifications || []);
          }
        })
        .catch(() => {});
    }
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
    { name: t.nav.marketplace, path: '/marketplace', icon: ShoppingBag },
    { name: t.nav.cropMarket, path: '/crop-market', icon: TrendingUp },
    { name: t.nav.equipment, path: '/equipment', icon: Tractor },
    { name: t.nav.experts, path: '/experts', icon: UserCheck },
    { name: t.nav.cropDoctor, path: '/crop-doctor', icon: Stethoscope },
    { name: t.nav.weather, path: '/weather-planning', icon: CloudSun },
    { name: t.nav.schemes, path: '/schemes', icon: Landmark }
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-xs">
      {/* Top emergency & language utility bar */}
      <div className="bg-forest-900 text-white text-xs py-1.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="inline-block w-2 h-2 rounded-full bg-accent animate-pulse"></span>
            <span className="hidden sm:inline">Kisan Toll-Free Helpline: <strong>1800-180-1551</strong> (Kisan Call Centre)</span>
            <span className="sm:hidden">Helpline: <strong>1800-180-1551</strong></span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 cursor-pointer bg-forest-800/80 hover:bg-forest-800 px-2 py-0.5 rounded text-xs">
              <Globe className="w-3.5 h-3.5 text-accent" />
              <button
                onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
                className="font-medium hover:underline focus:outline-none"
              >
                {language === 'en' ? 'ಕನ್ನಡ (Kannada)' : 'English'}
              </button>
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
                {language === 'kn' ? 'ಕಿಸಾನ್ ಸೇತು' : 'KisanSetu'}
              </span>
              <span className="text-[10px] text-gray-500 font-medium tracking-wide uppercase block">
                Smart Agriculture
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2">
            {navLinks.map((item) => {
              if (item.requiresAuth && !user) return null;
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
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
            {user ? (
              <>
                {/* Specific Role Dashboards */}
                {user.roles.includes('seller') && (
                  <Link
                    to="/seller-dashboard"
                    className="hidden md:inline-flex text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                  >
                    {t.nav.sellerDashboard}
                  </Link>
                )}
                {user.roles.includes('expert') && (
                  <Link
                    to="/expert-dashboard"
                    className="hidden md:inline-flex text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100"
                  >
                    {t.nav.expertDashboard}
                  </Link>
                )}
                {user.roles.includes('admin') && (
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
                          notificationsList.map((n) => (
                            <div key={n._id} className="p-2.5 rounded-xl bg-gray-50 hover:bg-forest-50/50 text-xs">
                              <p className="font-semibold text-forest-900">{n.title}</p>
                              <p className="text-gray-600 mt-0.5">{n.message}</p>
                            </div>
                          ))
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
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-100 bg-white px-4 pt-3 pb-6 space-y-1">
          {navLinks.map((item) => {
            if (item.requiresAuth && !user) return null;
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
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
              {user.roles.includes('seller') && (
                <Link
                  to="/seller-dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-emerald-800 hover:bg-emerald-50"
                >
                  <ShoppingBag className="w-5 h-5 text-emerald-600" />
                  {t.nav.sellerDashboard}
                </Link>
              )}
              {user.roles.includes('expert') && (
                <Link
                  to="/expert-dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-blue-800 hover:bg-blue-50"
                >
                  <UserCheck className="w-5 h-5 text-blue-600" />
                  {t.nav.expertDashboard}
                </Link>
              )}
              {user.roles.includes('admin') && (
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
