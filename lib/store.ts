import { create } from "zustand";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "PG_OWNER" | "MANAGER";
  status: string;
  isEmailVerified: boolean;
  pgId?: string | null;
  phone?: string | null;
  createdAt?: string | null;
  ownedPGs?: PGInfo[];
  managedPGs?: PGInfo[];
}

export interface PGInfo {
  id: string;
  name: string;
  address: string;
  phone?: string | null;
  allowedFeatures?: string[];
  owner?: {
    name?: string | null;
    email?: string | null;
    phone?: string | null;
  } | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  activePg: PGInfo | null;
  availablePGs: PGInfo[];
  isHydrated: boolean;
  
  setAuth: (user: User | null, token: string | null) => void;
  setActivePg: (pg: PGInfo | null) => void;
  setAvailablePGs: (pgs: PGInfo[]) => void;
  setHydrated: (val: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  activePg: null,
  availablePGs: [],
  isHydrated: false,
  
  setAuth: (user, token) => set({ user, token }),
  setActivePg: (activePg) => set({ activePg }),
  setAvailablePGs: (availablePGs) => set({ availablePGs }),
  setHydrated: (isHydrated) => set({ isHydrated }),
  logout: () => set({ user: null, token: null, activePg: null, availablePGs: [] }),
}));
