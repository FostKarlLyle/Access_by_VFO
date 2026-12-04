import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Notification, UserPreferences, GraphicsQuality } from '@types'

interface UIState {
  sidebarOpen: boolean
  rightPanelOpen: boolean
  rightPanelContent: string | null
  modalOpen: boolean
  modalContent: React.ReactNode | null
  notifications: Notification[]
  unreadCount: number
  theme: 'dark' | 'light' | 'system'
  language: string
  timezone: string
  graphicsQuality: GraphicsQuality
  showFPS: boolean
  showDebugInfo: boolean
  activeView: 'dashboard' | 'office' | 'market' | 'technical' | 'fundamental' | 'trading' | 'risk' | 'portfolio' | 'settings'
  
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  toggleRightPanel: (content?: string | null) => void
  setRightPanelContent: (content: string | null) => void
  openModal: (content: React.ReactNode) => void
  closeModal: () => void
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  removeNotification: (id: string) => void
  clearNotifications: () => void
  setTheme: (theme: 'dark' | 'light' | 'system') => void
  setLanguage: (language: string) => void
  setTimezone: (timezone: string) => void
  setGraphicsQuality: (quality: GraphicsQuality) => void
  toggleFPS: () => void
  toggleDebugInfo: () => void
  setActiveView: (view: UIState['activeView']) => void
  getPreferences: () => UserPreferences
  setPreferences: (prefs: Partial<UserPreferences>) => void
}

const initialNotifications: Notification[] = [
  {
    id: 'notif-001',
    userId: 'owner',
    title: 'Welcome to VFO',
    message: 'Your Virtual Forex Office is ready. Start by exploring the 3D office environment.',
    type: 'INFO',
    priority: 'NORMAL',
    read: false,
    createdAt: new Date(),
  },
  {
    id: 'notif-002',
    userId: 'owner',
    title: 'Demo Mode Active',
    message: 'All trading is simulated. No real funds at risk. Configure broker settings for live trading.',
    type: 'WARNING',
    priority: 'HIGH',
    read: false,
    createdAt: new Date(),
  },
]

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      sidebarOpen: true,
      rightPanelOpen: false,
      rightPanelContent: null,
      modalOpen: false,
      modalContent: null,
      notifications: initialNotifications,
      unreadCount: initialNotifications.filter(n => !n.read).length,
      theme: 'dark',
      language: 'en',
      timezone: 'WIB',
      graphicsQuality: 'HIGH',
      showFPS: false,
      showDebugInfo: false,
      activeView: 'dashboard',

      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      toggleRightPanel: (content) => set((state) => ({ 
        rightPanelOpen: !state.rightPanelOpen,
        rightPanelContent: content ?? state.rightPanelContent,
      })),

      setRightPanelContent: (content) => set({ rightPanelContent: content, rightPanelOpen: !!content }),

      openModal: (content) => set({ modalOpen: true, modalContent: content }),

      closeModal: () => set({ modalOpen: false, modalContent: null }),

      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: new Date(),
          read: false,
        }
        set((state) => ({
          notifications: [newNotification, ...state.notifications].slice(0, 50),
          unreadCount: state.unreadCount + 1,
        }))
      },

      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map(n => 
          n.id === id ? { ...n, read: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      })),

      markAllNotificationsRead: () => set((state) => ({
        notifications: state.notifications.map(n => ({ ...n, read: true })),
        unreadCount: 0,
      })),

      removeNotification: (id) => set((state) => ({
        notifications: state.notifications.filter(n => n.id !== id),
        unreadCount: state.notifications.find(n => n.id === id)?.read ? state.unreadCount : Math.max(0, state.unreadCount - 1),
      })),

      clearNotifications: () => set({ notifications: [], unreadCount: 0 }),

      setTheme: (theme) => set({ theme }),

      setLanguage: (language) => set({ language }),

      setTimezone: (timezone) => set({ timezone }),

      setGraphicsQuality: (quality) => set({ graphicsQuality: quality }),

      toggleFPS: () => set((state) => ({ showFPS: !state.showFPS })),

      toggleDebugInfo: () => set((state) => ({ showDebugInfo: !state.showDebugInfo })),

      setActiveView: (view) => set({ activeView: view }),

      getPreferences: () => {
        const state = get()
        return {
          theme: state.theme,
          language: state.language,
          timezone: state.timezone,
          notifications: {
            email: true,
            push: true,
            inApp: true,
            tradeAlerts: true,
            newsAlerts: true,
            riskAlerts: true,
            meetingInvites: true,
            taskUpdates: true,
            reportReady: true,
          },
          graphicsQuality: state.graphicsQuality,
          autoRefresh: true,
          refreshInterval: 5000,
        }
      },

      setPreferences: (prefs) => set((state) => ({
        theme: prefs.theme ?? state.theme,
        language: prefs.language ?? state.language,
        timezone: prefs.timezone ?? state.timezone,
        graphicsQuality: prefs.graphicsQuality ?? state.graphicsQuality,
      })),
    }),
    {
      name: 'vfo-ui-store',
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        theme: state.theme,
        language: state.language,
        timezone: state.timezone,
        graphicsQuality: state.graphicsQuality,
        showFPS: state.showFPS,
        showDebugInfo: state.showDebugInfo,
      }),
    }
  )
)

export const useSidebarOpen = () => useUIStore((state) => state.sidebarOpen)
export const useRightPanel = () => useUIStore((state) => ({ 
  open: state.rightPanelOpen, 
  content: state.rightPanelContent 
}))
export const useModal = () => useUIStore((state) => ({ 
  open: state.modalOpen, 
  content: state.modalContent 
}))
export const useNotifications = () => useUIStore((state) => state.notifications)
export const useUnreadCount = () => useUIStore((state) => state.unreadCount)
export const useTheme = () => useUIStore((state) => state.theme)
export const useGraphicsQuality = () => useUIStore((state) => state.graphicsQuality)
export const useActiveView = () => useUIStore((state) => state.activeView)