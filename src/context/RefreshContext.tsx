import React, { createContext, useContext, useState, useCallback } from 'react';

const RefreshContext = createContext<{ refreshKey: number; bump: () => void }>({ refreshKey: 0, bump: () => {} });

export const RefreshProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [refreshKey, setRefreshKey] = useState(0);
  const bump = useCallback(() => setRefreshKey((k) => {
    const next = k + 1;
    console.log('RefreshContext.bump ->', next);
    return next;
  }), []);

  return (
    <RefreshContext.Provider value={{ refreshKey, bump }}>
      {children}
    </RefreshContext.Provider>
  );
};

export const useRefresh = () => useContext(RefreshContext);
