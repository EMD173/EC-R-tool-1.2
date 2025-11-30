
import React, { createContext, useState, useContext } from "react";
import { AppMode } from "../types";

interface AccessContextType {
  mode: AppMode | null;
  setMode: (m: AppMode | null) => void;
}

const AccessContext = createContext<AccessContextType>({
  mode: null,
  setMode: () => {},
});

export const AccessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<AppMode | null>(null);
  
  return (
    <AccessContext.Provider value={{ mode, setMode }}>
      {children}
    </AccessContext.Provider>
  );
};

export const useAccess = () => useContext(AccessContext);
