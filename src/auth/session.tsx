import {createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren} from 'react';
import {getCurrentAdmin, loginAdmin, logoutAdmin} from '../api/authApi';
import type {AdminCurrentUserResponse} from '../api/contracts';
import type {SessionState, SessionValue} from '../types';

const SessionContext = createContext<SessionValue | null>(null);

function getInitialMerchantId(user: AdminCurrentUserResponse): string | null {
  return user.merchantBindings[0]?.id ?? null;
}

function ensureActiveMerchantId(user: AdminCurrentUserResponse, merchantId: string | null): string | null {
  if (!merchantId) {
    return getInitialMerchantId(user);
  }
  return user.merchantBindings.some((binding) => binding.id === merchantId) ? merchantId : getInitialMerchantId(user);
}

export function SessionProvider({children}: PropsWithChildren) {
  const [state, setState] = useState<SessionState>({kind: 'loading'});

  const applyAuthenticatedUser = useCallback((user: AdminCurrentUserResponse, merchantId?: string | null) => {
    setState({
      kind: 'authenticated',
      user,
      activeMerchantId: ensureActiveMerchantId(user, merchantId ?? null),
    });
  }, []);

  const refresh = useCallback(async () => {
    const user = await getCurrentAdmin();
    setState((current) => {
      const currentMerchantId = current.kind === 'authenticated' ? current.activeMerchantId : null;
      return {
        kind: 'authenticated',
        user,
        activeMerchantId: ensureActiveMerchantId(user, currentMerchantId),
      };
    });
  }, []);

  useEffect(() => {
    let active = true;
    void getCurrentAdmin()
      .then((user) => {
        if (active) {
          applyAuthenticatedUser(user);
        }
      })
      .catch(() => {
        if (active) {
          setState({kind: 'anonymous'});
        }
      });

    return () => {
      active = false;
    };
  }, [applyAuthenticatedUser]);

  const login = useCallback(
    async (username: string, password: string) => {
      const response = await loginAdmin({username, password});
      applyAuthenticatedUser(response.user);
      return response.user;
    },
    [applyAuthenticatedUser],
  );

  const logout = useCallback(async () => {
    try {
      await logoutAdmin();
    } finally {
      setState({kind: 'anonymous'});
    }
  }, []);

  const setActiveMerchantId = useCallback((merchantId: string | null) => {
    setState((current) => {
      if (current.kind !== 'authenticated') {
        return current;
      }
      return {
        ...current,
        activeMerchantId: ensureActiveMerchantId(current.user, merchantId),
      };
    });
  }, []);

  const value = useMemo<SessionValue>(
    () => ({
      state,
      user: state.kind === 'authenticated' ? state.user : null,
      activeMerchantId: state.kind === 'authenticated' ? state.activeMerchantId : null,
      login,
      logout,
      refresh,
      setActiveMerchantId,
    }),
    [state, login, logout, refresh, setActiveMerchantId],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error('useSession must be used within SessionProvider');
  }
  return value;
}
