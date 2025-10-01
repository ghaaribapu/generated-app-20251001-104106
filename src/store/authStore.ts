import { create } from 'zustand';
type Role = 'Front Desk' | 'Doctor' | 'Admin' | null;
interface AuthState {
  isAuthenticated: boolean;
  userRole: Role;
  login: (role: Role) => void;
  logout: () => void;
}
export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  userRole: null,
  login: (role) => set({ isAuthenticated: true, userRole: role }),
  logout: () => set({ isAuthenticated: false, userRole: null }),
}));