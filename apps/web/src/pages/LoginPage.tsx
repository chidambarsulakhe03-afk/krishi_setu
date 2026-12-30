import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { SupportedLanguage, supportedLanguageOptions } from '@kisan-setu/shared';
import { Sprout, Lock, User, AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, language, setLanguage, t } = useAuth();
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
        setError(res.error || t.auth.loginFailed);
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
          <span className="login-eyebrow">{t.auth.storyEyebrow}</span>
          <h1>{t.auth.storyTitle}</h1>
          <p>{t.auth.storySubtitle}</p>
        </div>
        <div className="login-story-trust">
          <CheckCircle2 className="w-5 h-5" />
          <span>{t.auth.trusted}</span>
        </div>
      </aside>

      <section className="login-panel">
        <div className="login-form-wrap">
          <label className="mb-5 flex items-center justify-end gap-2 text-sm text-gray-300">
            <span>{t.common.language}</span>
            <select
              aria-label={t.common.language}
              value={language}
              onChange={(event) => setLanguage(event.target.value as SupportedLanguage)}
              className="rounded-lg border border-white/20 bg-transparent px-2 py-1 text-inherit"
            >
              {supportedLanguageOptions.map((option) => (
                <option key={option.value} value={option.value} className="bg-forest-900 text-white">{option.label}</option>
              ))}
            </select>
          </label>
          <div className="login-heading">
            <h2>{t.auth.welcomeBack}</h2>
            <p>{t.auth.signInSubtitle}</p>
          </div>

          <div className="demo-login">
            <p>{t.auth.quickDemoAccess}</p>
            <div className="demo-login-grid">
            <button
              type="button"
              onClick={() => handleQuickLogin('ramesh_patel', 'Farmer@123')}
              className="demo-login-button"
            >
              <span>{t.auth.farmer}</span>
              <small>Ramesh Patel | ID: ramesh_patel</small>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('vikram_agrawal', 'Buyer@123')}
              className="demo-login-button"
            >
              <span>{t.auth.buyer}</span>
              <small>Vikram Agrawal | ID: vikram_agrawal</small>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('basavaraj_s', 'Seller@123')}
              className="demo-login-button"
            >
              <span>{t.auth.seller}</span>
              <small>Basavaraj Shivappa | ID: basavaraj_s</small>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('dr_rkpatil', 'Expert@123')}
              className="demo-login-button"
            >
              <span>{t.auth.agronomist}</span>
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
              <span>{t.auth.loginId}</span>
              <div className="login-input">
                <User className="w-4 h-4" />
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder={t.auth.loginPlaceholder}
                />
              </div>
            </label>

            <label>
              <span>{t.auth.password}</span>
              <div className="login-input">
                <Lock className="w-4 h-4" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <button type="submit" disabled={isLoading} className="login-submit">
              {isLoading ? t.auth.signingIn : t.auth.signIn}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="login-register">
            {t.auth.noAccount}{' '}
            <Link to="/register">{t.auth.registerFree}</Link>
          </p>
        </div>
      </section>
    </div>
  );
};
