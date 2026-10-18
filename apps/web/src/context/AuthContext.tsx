import React, { createContext, useContext, useState, useEffect } from 'react';
import { IUser, UserRole, translations, SupportedLanguage } from '@kisan-setu/shared';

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
  const [token, setToken] = useState<string | null>(localStorage.getItem('kisan_token'));
  const [language, setLanguageState] = useState<SupportedLanguage>(
    (localStorage.getItem('kisan_lang') as SupportedLanguage) || 'en'
  );
  const [isLoading, setIsLoading] = useState(true);

  const t = translations[language] || translations.en;

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    localStorage.setItem('kisan_lang', lang);
  };

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('kisan_token');
      const storedUser = localStorage.getItem('kisan_user');

      if (storedToken && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
        } catch (e) {
          localStorage.removeItem('kisan_token');
          localStorage.removeItem('kisan_user');
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = (newToken: string, newUser: IUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('kisan_token', newToken);
    localStorage.setItem('kisan_user', JSON.stringify(newUser));
    if (newUser.language) {
      setLanguage(newUser.language);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('kisan_token');
    localStorage.removeItem('kisan_user');
  };

  const updateUser = (updatedUser: IUser) => {
    setUser(updatedUser);
    localStorage.setItem('kisan_user', JSON.stringify(updatedUser));
  };

  const switchRole = async (newRole: UserRole) => {
    if (!user) return;
    const updated = { ...user, activeRole: newRole };
    updateUser(updated);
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
