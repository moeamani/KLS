import { create } from 'zustand';
import type { Role } from '@/features/dash/roles';

interface LoginRequest {
  /** Pre-selected role. */
  role?: Role;
  /** Where to go after signing in, when it belongs to the chosen role's panel. */
  next?: string;
}

/** Transient UI state that must not be persisted. */
export const useUi = create<{
  focusMode: boolean;
  setFocusMode: (on: boolean) => void;
  /** The sign-in dialog that opens from the site header. */
  login: (LoginRequest & { open: boolean });
  openLogin: (request?: LoginRequest) => void;
  setLoginOpen: (open: boolean) => void;
}>((set) => ({
  focusMode: false,
  setFocusMode: (focusMode) => set({ focusMode }),
  login: { open: false },
  openLogin: (request = {}) => set({ login: { ...request, open: true } }),
  setLoginOpen: (open) => set((s) => ({ login: { ...s.login, open } })),
}));
