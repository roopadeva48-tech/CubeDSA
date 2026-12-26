import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  authClient,
  type AuthResponse,
  type UserResponse,
} from '../services/authClient';

interface AuthContextValue {
  user: UserResponse | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
  startOAuth: (provider: 'google' | 'github') => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applyAuth = useCallback((res: AuthResponse) => {
    setAccessToken(res.access_token);
    setUser(res.user);
  }, []);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    try {
      const res = await authClient.refresh();
      applyAuth(res);
      return true;
    } catch {
      setAccessToken(null);
      setUser(null);
      return false;
    }
  }, [applyAuth]);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshSession();
      if (active) setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshSession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authClient.login({ email, password });
      applyAuth(res);
    },
    [applyAuth]
  );

  const register = useCallback(
    async (email: string, username: string, password: string) => {
      const res = await authClient.register({ email, username, password });
      applyAuth(res);
    },
    [applyAuth]
  );

  const logout = useCallback(async () => {
    try {
      await authClient.logout(accessToken);
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, [accessToken]);

  const startOAuth = useCallback(async (provider: 'google' | 'github') => {
    const { authorize_url } = await authClient.getOAuthAuthorizeUrl(provider);
    window.location.href = authorize_url;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        login,
        register,
        logout,
        refreshSession,
        startOAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
