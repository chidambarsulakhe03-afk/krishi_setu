import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Sprout, Lock, User, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await api.login(loginId, password);
      if (res.success && res.data) {
        login(res.data.token, res.data.user);
        if (res.data.user.activeRole === 'seller') {
          navigate('/seller-dashboard');
        } else if (res.data.user.activeRole === 'expert') {
          navigate('/expert-dashboard');
        } else if (res.data.user.activeRole === 'admin') {
          navigate('/admin-dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(res.error || 'Login failed. Please check your credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error occurred connecting to KisanSetu server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (email: string, pass: string) => {
    setLoginId(email);
    setPassword(pass);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-forest-800 text-white items-center justify-center shadow-md">
            <Sprout className="w-7 h-7 text-accent" />
          </div>
          <h2 className="text-2xl font-extrabold text-forest-900 tracking-tight">
            Sign In to KisanSetu
          </h2>
          <p className="text-xs text-gray-500">
            Enter your mobile number or registered email to continue.
          </p>
        </div>

        {/* Demo Fast-Login Presets */}
        <div className="bg-forest-50/80 p-3.5 rounded-2xl border border-forest-100 space-y-2">
          <p className="text-[11px] font-bold text-forest-800 uppercase tracking-wide">
            1-Click Demo Login (Pre-filled):
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickLogin('farmer@kisansetu.in', 'Farmer@123')}
              className="p-2 bg-white rounded-lg border border-forest-200 text-left hover:bg-forest-100 transition"
            >
              <span className="font-bold text-forest-900 block">👨‍🌾 Farmer</span>
              <span className="text-[10px] text-gray-500">Ramesh Patel</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('buyer@kisansetu.in', 'Buyer@123')}
              className="p-2 bg-white rounded-lg border border-forest-200 text-left hover:bg-forest-100 transition"
            >
              <span className="font-bold text-forest-900 block">🛒 Buyer</span>
              <span className="text-[10px] text-gray-500">Vikram Agrawal</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('seller@kisansetu.in', 'Seller@123')}
              className="p-2 bg-white rounded-lg border border-forest-200 text-left hover:bg-forest-100 transition"
            >
              <span className="font-bold text-forest-900 block">🏪 Seller / Owner</span>
              <span className="text-[10px] text-gray-500">Basavaraj Shivappa</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('expert@kisansetu.in', 'Expert@123')}
              className="p-2 bg-white rounded-lg border border-forest-200 text-left hover:bg-forest-100 transition"
            >
              <span className="font-bold text-forest-900 block">🩺 Agronomist</span>
              <span className="text-[10px] text-gray-500">Dr. R. K. Patil</span>
            </button>
          </div>
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@kisansetu.in', 'Admin@123')}
              className="text-[11px] text-purple-700 hover:underline font-semibold"
            >
              🛡️ Or Login as System Administrator (admin@kisansetu.in)
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="card space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Phone Number or Email ID
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="e.g. 9876543210 or farmer@kisansetu.in"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3 text-sm font-semibold"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 border-t text-xs text-gray-500">
            Don't have an account yet?{' '}
            <Link to="/register" className="text-forest-800 font-bold hover:underline">
              Register Free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
