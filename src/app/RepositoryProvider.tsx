import React, { createContext, useContext, useMemo } from "react";
import type { ApplicationRepository } from "../domain/ports";
import { IndexedDBApplicationRepository } from "../infra/repo/indexeddbRepository";
import { LocalStorageApplicationRepository } from "../infra/repo/localStorageRepository";

const RepoCtx = createContext<ApplicationRepository | null>(null);

export const RepositoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const repo = useMemo<ApplicationRepository>(() => {
    try { return new IndexedDBApplicationRepository(); }
    catch { return new LocalStorageApplicationRepository(); }
  }, []);
  return <RepoCtx.Provider value={repo}>{children}</RepoCtx.Provider>;
};

export const useRepository = () => {
  const ctx = useContext(RepoCtx);
  if (!ctx) throw new Error("useRepository must be used within RepositoryProvider");
  return ctx;
};
