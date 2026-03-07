import React, { createContext, useCallback, useContext, useState } from 'react';

interface CurrentUserContextValue {
  userId: string | null;
  setUserId: (id: string | null) => void;
}

const CurrentUserContext = createContext<CurrentUserContextValue | null>(null);

/**
 * Placeholder userId used when user has reached (tabs) but real auth is not wired yet.
 * Replace with userId from login/API when backend returns it.
 */
const PLACEHOLDER_USER_ID = 'guest';

export function CurrentUserProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserIdState] = useState<string | null>(PLACEHOLDER_USER_ID);
  const setUserId = useCallback((id: string | null) => setUserIdState(id), []);
  return (
    <CurrentUserContext.Provider value={{ userId, setUserId }}>
      {children}
    </CurrentUserContext.Provider>
  );
}

export function useCurrentUser(): CurrentUserContextValue {
  const ctx = useContext(CurrentUserContext);
  if (!ctx) {
    throw new Error('useCurrentUser must be used within CurrentUserProvider');
  }
  return ctx;
}
