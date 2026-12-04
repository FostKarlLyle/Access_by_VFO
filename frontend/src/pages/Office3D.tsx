'use client'

import { 
  Home, 
  User, 
  Building2, 
  Monitor, 
  BarChart3, 
  Landmark, 
  Shield, 
  Cpu, 
  Newspaper, 
  Users, 
  Server,
  Search,
  ChevronLeft,
  MapPin,
  Layers,
} from 'lucide-react'
import { OfficeCanvas } from '@components/3d/OfficeCanvas'
import { useOfficeStore } from '@stores/officeStore'
import { useEmployeeStore } from '@stores/employeeStore'
import { ROOMS, ROOM_TYPE_LABELS } from '@constants'
import { Room } from '@types'
import { cn } from '@utils'

const roomIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  LOBBY: Home,
  CEO_OFFICE: User,
  TRADING_FLOOR: Building2,
  MARKET_ANALYSIS_ROOM: Monitor,
  TECHNICAL_ANALYSIS_ROOM: BarChart3,
  FUNDAMENTAL_ANALYSIS_ROOM: Landmark,
  RISK_MANAGEMENT_ROOM: Shield,
  RESEARCH_DEVELOPMENT_ROOM: Cpu,
  NEWS_MONITORING_ROOM: Newspaper,
  MEETING_ROOM: Users,
  SERVER_ROOM: Server,
}

export function Office3D() {
  const { currentRoom, goToRoom, goBack, previousRoom, cameraTransition, graphicsQuality } = useOfficeStore()
  const { employees } = useEmployeeStore()

  const currentRoomEmployees = employees.filter(e => e.roomId === currentRoom?.id)
  const roomType = currentRoom?.type

  return (
    <div className="h-[calc(100vh-4rem)] relative">
      {/* 3D Canvas */}
      <div className="absolute inset-0">
        <OfficeCanvas quality={graphicsQuality} />
      </div>

      {/* Top Navigation Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
        {/* Room Navigator */}
        <div className="flex items-center gap-2 bg-vfo-navy/90 backdrop-blur-md border border-vfo-dark-navy rounded-xl px-4 py-2 min-w-0 flex-1 max-w-md">
          <button
            onClick={goBack}
            disabled={!previousRoom || cameraTransition}
            className="p-2 rounded-lg hover:bg-vfo-dark-navy transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Go back"
          >
            <ChevronLeft className="w-5 h-5 text-vfo-light-gray" />
          </button>
          
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-vfo-cyan flex-shrink-0" />
            <div className="min-w-0">
              <p className="font-medium text-vfo-white truncate">{currentRoom?.name}</p>
              <p className="text-xs text-vfo-gray truncate">{ROOM_TYPE_LABELS[roomType || 'LOBBY']}</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-xs text-vfo-gray">Quality:</span>
            <select
              value={graphicsQuality}
              onChange={(e) => useOfficeStore.getState().setGraphicsQuality(e.target.value as any)}
              className="px-2 py-1 bg-vfo-dark-navy border border-vfo-dark-navy text-vfo-white text-xs rounded focus:outline-none focus:border-vfo-cyan"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
        </div>

        {/* Room Quick Access */}
        <div className="flex items-center gap-1 bg-vfo-navy/90 backdrop-blur-md border border-vfo-dark-navy rounded-xl px-2 py-2">
          {ROOMS.map(room => (
            <RoomNavButton key={room.id} room={room} isActive={currentRoom?.id === room.id} onClick={() => goToRoom(room.id)} />
          ))}
        </div>
      </div>

      {/* Bottom Info Panel */}
      <div className="absolute bottom-4 left-4 right-4 z-20">
        <div className="bg-vfo-navy/90 backdrop-blur-md border border-vfo-dark-navy rounded-xl p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Current Room Info */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-4">
                <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', 'bg-vfo-cyan/20')}>
                  <roomIcons[roomType || 'LOBBY'] className="w-6 h-6 text-vfo-cyan" />
                </div>
                <div>
                  <h3 className="font-semibold text-vfo-white">{currentRoom?.name}</h3>
                  <p className="text-sm text-vfo-gray">{currentRoom?.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-vfo-gray">
                    <span className="flex items-center gap-1">
                      <Layers className="w-3 h-3" />
                      {currentRoomEmployees.length} employees
                    </span>
                    <span className="flex items-center gap-1">
                      <Search className="w-3 h-3" />
                      {currentRoom?.objects.filter(o => o.interactable).length} interactive objects
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Employees in Room */}
            <div>
              <h4 className="font-medium text-vfo-light-gray mb-2">Team Members</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {currentRoomEmployees.length > 0 ? (
                  currentRoomEmployees.map(emp => (
                    <EmployeeMiniCard key={emp.id} employee={emp} />
                  ))
                ) : (
                  <p className="text-sm text-vfo-gray text-center py-4">No employees in this room</p>
                )}
              </div>
            </div>

            {/* Interactive Objects */}
            <div>
              <h4 className="font-medium text-vfo-light-gray mb-2">Interactive Objects</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {currentRoom?.objects.filter(o => o.interactable).map(obj => (
                  <ObjectMiniCard key={obj.id} object={obj} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="absolute bottom-6 right-6 z-20">
        <button className="w-14 h-14 rounded-full bg-vfo-cyan text-vfo-black shadow-xl hover:bg-vfo-cyan-light transition-all duration-200 flex items-center justify-center">
          <Layers className="w-7 h-7" />
        </button>
      </div>
    </div>
  )
}

function RoomNavButton({ room, isActive, onClick }: { room: Room; isActive: boolean; onClick: () => void }) {
  const Icon = roomIcons[room.type] || Building2

  return (
    <button
      onClick={onClick}
      className={cn(
        'p-2 rounded-lg transition-all duration-200 flex items-center justify-center',
        isActive 
          ? 'bg-vfo-cyan text-vfo-black shadow-lg shadow-vfo-cyan/25' 
          : 'text-vfo-gray hover:text-vfo-white hover:bg-vfo-dark-navy'
      )}
      aria-label={`Go to ${room.name}`}
      title={room.name}
    >
      <Icon className="w-5 h-5" />
    </button>
  )
}

function EmployeeMiniCard({ employee }: { employee: { id: string; name: string; role: string; status: string } }) {
  const statusColors: Record<string, string> = {
    IDLE: 'bg-vfo-gray',
    WORKING: 'bg-vfo-cyan',
    ANALYZING: 'bg-vfo-green',
    RESEARCHING: 'bg-vfo-purple',
    REPORTING: 'bg-vfo-gold',
    IN_MEETING: 'bg-vfo-red',
    OFFLINE: 'bg-gray-600',
  }

  return (
    <div className="flex items-center gap-2 p-1.5 hover:bg-vfo-dark-navy/50 rounded transition-colors">
      <div className={cn('w-2 h-2 rounded-full', statusColors[employee.status] || 'bg-vfo-gray')} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-vfo-white truncate">{employee.name}</p>
        <p className="text-[10px] text-vfo-gray truncate">{employee.role}</p>
      </div>
      <span className="text-[10px] text-vfo-gray capitalize">{employee.status.toLowerCase()}</span>
    </div>
  )
}

function ObjectMiniCard({ object }: { object: { id: string; name: string; interactionType: string } }) {
  const interactionIcons: Record<string, string> = {
    TRADING_TERMINAL: 'Terminal',
    MARKET_MONITOR: 'Monitor',
    ANALYSIS_DESK: 'Chart',
    FUNDAMENTAL_MONITOR: 'Landmark',
    RISK_MANAGEMENT_DESK: 'Shield',
    NEWS_MONITOR: 'Newspaper',
    CEO_DESK: 'User',
    EMPLOYEE_DESK: 'User',
    MEETING_ROOM: 'Users',
    PORTFOLIO_SCREEN: 'Briefcase',
  }

  return (
    <div className="flex items-center gap-2 p-1.5 hover:bg-vfo-dark-navy/50 rounded transition-colors cursor-pointer">
      <div className="w-8 h-8 rounded-lg bg-vfo-dark-navy flex items-center justify-center text-vfo-cyan">
        <span className="text-xs font-medium">{interactionIcons[object.interactionType]?.charAt(0) || '?'}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-vfo-white truncate">{object.name}</p>
        <p className="text-[10px] text-vfo-gray truncate">{object.interactionType.replace('_', ' ')}</p>
      </div>
    </div>
  )
}

import { Room } from '@types'
const ROOM_TYPE_LABELS: Record<string, string> = {
  LOBBY: 'Main Entrance & Reception',
  CEO_OFFICE: 'Executive Leadership',
  TRADING_FLOOR: 'Live Trading Operations',
  MARKET_ANALYSIS_ROOM: 'Market Scanning & Opportunities',
  TECHNICAL_ANALYSIS_ROOM: 'Chart Analysis & Patterns',
  FUNDAMENTAL_ANALYSIS_ROOM: 'Economic & Macro Analysis',
  RISK_MANAGEMENT_ROOM: 'Risk Control & Validation',
  RESEARCH_DEVELOPMENT_ROOM: 'Strategy Research & AI',
  NEWS_MONITORING_ROOM: 'News & Sentiment Monitoring',
  MEETING_ROOM: 'Team Collaboration',
  SERVER_ROOM: 'Infrastructure & Data',
}