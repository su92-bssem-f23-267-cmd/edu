import { create } from 'zustand';

interface UiState {
  isSidebarCollapsed: boolean;
  isMobileMenuOpen: boolean;
  isQuickActionMenuOpen: boolean;
  activePath: string;
  expandOnHover: boolean;
  
  toggleSidebarCollapsed: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleQuickActionMenu: () => void;
  setQuickActionMenuOpen: (open: boolean) => void;
  setActivePath: (path: string) => void;
  setExpandOnHover: (expand: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  isSidebarCollapsed: false,
  isMobileMenuOpen: false,
  isQuickActionMenuOpen: false,
  activePath: '/',
  expandOnHover: true,

  toggleSidebarCollapsed: () =>
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

  setSidebarCollapsed: (collapsed: boolean) => set({ isSidebarCollapsed: collapsed }),

  toggleMobileMenu: () =>
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),

  setMobileMenuOpen: (open: boolean) => set({ isMobileMenuOpen: open }),

  toggleQuickActionMenu: () =>
    set((state) => ({ isQuickActionMenuOpen: !state.isQuickActionMenuOpen })),

  setQuickActionMenuOpen: (open: boolean) => set({ isQuickActionMenuOpen: open }),

  setActivePath: (path: string) => set({ activePath: path }),

  setExpandOnHover: (expand: boolean) => set({ expandOnHover: expand }),
}));

export default useUiStore;
