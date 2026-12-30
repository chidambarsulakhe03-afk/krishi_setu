import React, { createContext, useContext, useState, useEffect } from 'react';
import { IUser, UserRole, translations, SupportedLanguage, supportedLanguageOptions } from '@kisan-setu/shared';
import { api, setAccessToken } from '../services/api';

interface AuthContextType {
  user: IUser | null;
  token: string | null;
  language: SupportedLanguage;
  t: typeof translations.en;
  isLoading: boolean;
  login: (token: string, user: IUser) => void;
  logout: () => void;
  updateUser: (user: IUser) => void;
  switchRole: (role: UserRole) => Promise<void>;
  setLanguage: (lang: SupportedLanguage) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    const savedLanguage = localStorage.getItem('kisan_lang');
    return supportedLanguageOptions.some((option) => option.value === savedLanguage)
      ? savedLanguage as SupportedLanguage
      : 'en';
  });
  const [isLoading, setIsLoading] = useState(true);

  const t = translations[language] || translations.en;

  const setLanguage = (lang: SupportedLanguage) => {
    if (!supportedLanguageOptions.some((option) => option.value === lang)) return;
    setLanguageState(lang);
    localStorage.setItem('kisan_lang', lang);
  };

  useEffect(() => {
    document.documentElement.lang = { en: 'en', kn: 'kn', hi: 'hi', mr: 'mr' }[language];
  }, [language]);

  useEffect(() => {
    const clearExpiredSession = () => {
      setAccessToken(null);
      setToken(null);
      setUser(null);
    };
    window.addEventListener('kisan:auth-expired', clearExpiredSession);
    return () => window.removeEventListener('kisan:auth-expired', clearExpiredSession);
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      localStorage.removeItem('kisan_token');
      localStorage.removeItem('kisan_user');
      try {
        const res = await api.refreshSession();
        if (res.success && res.data) {
          setAccessToken(res.data.token);
          setToken(res.data.token);
          setUser(res.data.user);
        }
      } catch (error) {
        console.error('Failed to restore the authentication session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  useEffect(() => {
    if (!token) return;
    const timer = window.setInterval(async () => {
      try {
        const res = await api.refreshSession();
        if (res.success && res.data) {
          setAccessToken(res.data.token);
          setToken(res.data.token);
          setUser(res.data.user);
        }
      } catch (error) {
        console.error('Failed to rotate the authentication session:', error);
      }
    }, 12 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [token]);

  const login = (newToken: string, newUser: IUser) => {
    setToken(newToken);
    setUser(newUser);
    setAccessToken(newToken);
    if (newUser.language) {
      setLanguage(newUser.language);
    }
  };

  const logout = () => {
    api.logout().catch((error) => console.error('Failed to revoke the current session:', error));
    setAccessToken(null);
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser: IUser) => {
    setUser(updatedUser);
  };

  const switchRole = async (newRole: UserRole) => {
    if (!user || !user.roles.includes(newRole)) return;
    try {
      const res = await api.updateProfile({ activeRole: newRole });
      if (res.success && res.data?.user) {
        updateUser(res.data.user);
      }
    } catch (error) {
      console.error('Failed to switch active role:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        language,
        t,
        isLoading,
        login,
        logout,
        updateUser,
        switchRole,
        setLanguage
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
