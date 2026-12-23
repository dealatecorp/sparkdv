import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { authRequest, type AccountUser } from '../lib/auth';

type AuthState =
  | { status: 'loading' | 'signed-out' | 'unavailable'; user: null }
  | { status: 'signed-in'; user: AccountUser };

interface AuthContextValue {
  state: AuthState;
  changeSession: (action: string, fields?: Record<string, string>) => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const sessionEvent = 'sparkdv-session-changed';

function sessionState(user: AccountUser | null): AuthState {
  return user ? { status: 'signed-in', user } : { status: 'signed-out', user: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', user: null });
  const revision = useRef(0);
  const homepage = useLocation().pathname === '/';

  const refresh = useCallback(async () => {
    const request = ++revision.current;
    try {
      const user = await authRequest();
      if (request === revision.current) setState(sessionState(user));
    } catch {
      if (request === revision.current) setState({ status: 'unavailable', user: null });
    }
  }, []);

  const changeSession = useCallback(async (action: string, fields?: Record<string, string>) => {
    const user = await authRequest(action, fields);
    revision.current++;
    setState(sessionState(user));
    // Other tabs only receive a notification, never session credentials.
    try { localStorage.setItem(sessionEvent, String(Math.random())); } catch { /* Browser storage can be disabled. */ }
  }, []);

  useEffect(() => {
    // The public hero only links to the account. Resolve the session on entry
    // to the rest of the site, including direct visits to protected pages.
    if (!homepage) void refresh();
    const onStorage = (event: StorageEvent) => { if (event.key === sessionEvent) void refresh(); };
    window.addEventListener('storage', onStorage);
    if (!homepage) window.addEventListener('focus', refresh);
    return () => {
      revision.current++;
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', refresh);
    };
  }, [refresh, homepage]);

  return <AuthContext.Provider value={{ state, changeSession, refresh }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('AuthProvider is required');
  return { ...context.state, changeSession: context.changeSession, refresh: context.refresh };
}
