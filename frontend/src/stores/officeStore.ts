import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Room, RoomType, CompanyMetrics, MarketSession, GraphicsQuality } from '@types'
import { ROOMS, MARKET_SESSIONS, GRAPHICS_QUALITY_PRESETS } from '@constants'

interface OfficeState {
  currentRoom: Room | null
  previousRoom: Room | null
  rooms: Room[]
  companyMetrics: CompanyMetrics | null
  currentSession: MarketSession
  graphicsQuality: GraphicsQuality
  isLoading: boolean
  cameraTransition: boolean
  
  setCurrentRoom: (room: Room | null) => void
  goToRoom: (roomId: string) => void
  goBack: () => void
  updateCompanyMetrics: (metrics: Partial<CompanyMetrics>) => void
  setCurrentSession: (session: MarketSession) => void
  setGraphicsQuality: (quality: GraphicsQuality) => void
  setLoading: (loading: boolean) => void
  setCameraTransition: (transition: boolean) => void
  getRoom: (roomId: string) => Room | undefined
  getRoomsByType: (type: RoomType) => Room[]
  getGraphicsPreset: () => ReturnType<typeof GRAPHICS_QUALITY_PRESETS.HIGH>
}

const initialMetrics: CompanyMetrics = {
  accountBalance: 100000,
  equity: 100000,
  availableMargin: 100000,
  usedMargin: 0,
  floatingPL: 0,
  realizedPL: 0,
  dailyPL: 0,
  monthlyPL: 0,
  totalOpenPositions: 0,
  winRate: 0,
  totalVolume: 0,
  maxDrawdown: 0,
  currentSession: 'CLOSED',
  lastUpdated: new Date(),
}

export const useOfficeStore = create<OfficeState>()(
  persist(
    (set, get) => ({
      currentRoom: ROOMS[0],
      previousRoom: null,
      rooms: ROOMS,
      companyMetrics: initialMetrics,
      currentSession: 'CLOSED',
      graphicsQuality: 'HIGH',
      isLoading: false,
      cameraTransition: false,

      setCurrentRoom: (room) => set({ currentRoom: room }),

      goToRoom: (roomId) => {
        const room = get().rooms.find(r => r.id === roomId)
        if (room) {
          set({ 
            previousRoom: get().currentRoom,
            currentRoom: room,
            cameraTransition: true,
          })
          setTimeout(() => set({ cameraTransition: false }), 1500)
        }
      },

      goBack: () => {
        const prev = get().previousRoom
        if (prev) {
          set({ 
            currentRoom: prev,
            previousRoom: get().currentRoom,
            cameraTransition: true,
          })
          setTimeout(() => set({ cameraTransition: false }), 1500)
        }
      },

      updateCompanyMetrics: (metrics) => set((state) => ({
        companyMetrics: state.companyMetrics 
          ? { ...state.companyMetrics, ...metrics, lastUpdated: new Date() }
          : { ...initialMetrics, ...metrics, lastUpdated: new Date() },
      })),

      setCurrentSession: (session) => set({ currentSession: session }),

      setGraphicsQuality: (quality) => set({ graphicsQuality: quality }),

      setLoading: (loading) => set({ isLoading: loading }),

      setCameraTransition: (transition) => set({ cameraTransition: transition }),

      getRoom: (roomId) => get().rooms.find(r => r.id === roomId),

      getRoomsByType: (type) => get().rooms.filter(r => r.type === type),

      getGraphicsPreset: () => GRAPHICS_QUALITY_PRESETS[get().graphicsQuality],
    }),
    {
      name: 'vfo-office-store',
      partialize: (state) => ({
        graphicsQuality: state.graphicsQuality,
        currentRoom: state.currentRoom?.id,
      }),
    }
  )
)

export const useCurrentRoom = () => useOfficeStore((state) => state.currentRoom)
export const useCompanyMetrics = () => useOfficeStore((state) => state.companyMetrics)
export const useCurrentSession = () => useOfficeStore((state) => state.currentSession)
export const useGraphicsQuality = () => useOfficeStore((state) => state.graphicsQuality)
export const useCameraTransition = () => useOfficeStore((state) => state.cameraTransition)