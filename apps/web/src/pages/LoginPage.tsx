import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Sprout, Lock, User, AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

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
        } else if (res.data.user.activeRole === 'buyer') {
          navigate('/buyer-dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(res.error || 'Login failed. Please check your credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error occurred connecting to KrushiSetu server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (email: string, pass: string) => {
    setLoginId(email);
    setPassword(pass);
  };

  return (
    <div className="login-page">
      <aside className="login-story">
        <Link to="/" className="login-brand">
          <span className="login-brand-icon"><Sprout className="w-6 h-6" /></span>
          <span>KrushiSetu</span>
        </Link>
        <div className="login-story-content">
          <span className="login-eyebrow">Farmer-first digital marketplace</span>
          <h1>Better harvests begin with the right connection.</h1>
          <p>Buy, sell, rent and get expert advice in one trusted place.</p>
        </div>
        <div className="login-story-trust">
          <CheckCircle2 className="w-5 h-5" />
          <span>Trusted by farmers across India</span>
        </div>
      </aside>

      <section className="login-panel">
        <div className="login-form-wrap">
          <div className="login-heading">
            <h2>Welcome back</h2>
            <p>Sign in to continue to KrushiSetu</p>
          </div>

          <div className="demo-login">
            <p>Quick demo access</p>
            <div className="demo-login-grid">
            <button
              type="button"
              onClick={() => handleQuickLogin('ramesh_patel', 'Farmer@123')}
              className="demo-login-button"
            >
              <span>Farmer</span>
              <small>Ramesh Patel | ID: ramesh_patel</small>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('vikram_agrawal', 'Buyer@123')}
              className="demo-login-button"
            >
              <span>Buyer</span>
              <small>Vikram Agrawal | ID: vikram_agrawal</small>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('basavaraj_s', 'Seller@123')}
              className="demo-login-button"
            >
              <span>Seller</span>
              <small>Basavaraj Shivappa | ID: basavaraj_s</small>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('dr_rkpatil', 'Expert@123')}
              className="demo-login-button"
            >
              <span>Agronomist</span>
              <small>Dr. R. K. Patil | ID: dr_rkpatil</small>
            </button>
            </div>
          </div>

        {error && (
          <div className="login-error">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

          <form onSubmit={handleSubmit} className="login-form">
            <label>
              <span>Login ID / Email / Phone</span>
              <div className="login-input">
                <User className="w-4 h-4" />
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="Enter login ID, email, or phone"
                />
              </div>
            </label>

            <label>
              <span>Password</span>
              <div className="login-input">
                <Lock className="w-4 h-4" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <button type="submit" disabled={isLoading} className="login-submit">
              {isLoading ? 'Signing In...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="login-register">
            Don't have an account yet?{' '}
            <Link to="/register">Register free</Link>
          </p>
        </div>
      </section>
    </div>
  );
};
