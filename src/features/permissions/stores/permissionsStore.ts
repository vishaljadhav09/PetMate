import { create } from 'zustand';

interface PermissionsState {
  /** The signed-in user the startup prompts have finished for. */
  askedForUserId: string | null;
  setAsked: (userId: string | null) => void;
}

export const usePermissionsStore = create<PermissionsState>((set) => ({
  askedForUserId: null,
  setAsked: (askedForUserId) => set({ askedForUserId }),
}));
