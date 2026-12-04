'use client'

import { 
  User, 
  Cpu, 
  Search, 
  FileText, 
  Users, 
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  BarChart3,
  BookOpen,
} from 'lucide-react'
import { Employee, EmployeeStatus } from '@types'
import { cn, timeAgo } from '@utils'
import { EMPLOYEE_ROLES } from '@constants'

interface EmployeeActivityFeedProps {
  employees: Employee[]
  limit?: number
}

const statusIcons: Record<EmployeeStatus, React.ComponentType<{ className?: string }>> = {
  IDLE: User,
  WORKING: Cpu,
  ANALYZING: BarChart3,
  RESEARCHING: Search,
  REPORTING: FileText,
  IN_MEETING: Users,
  OFFLINE: AlertCircle,
}

const statusColors: Record<EmployeeStatus, string> = {
  IDLE: 'text-vfo-gray',
  WORKING: 'text-vfo-cyan',
  ANALYZING: 'text-vfo-green',
  RESEARCHING: 'text-vfo-purple',
  REPORTING: 'text-vfo-gold',
  IN_MEETING: 'text-vfo-red',
  OFFLINE: 'text-gray-500',
}

const statusBgColors: Record<EmployeeStatus, string> = {
  IDLE: 'bg-vfo-gray/20',
  WORKING: 'bg-vfo-cyan/20',
  ANALYZING: 'bg-vfo-green/20',
  RESEARCHING: 'bg-vfo-purple/20',
  REPORTING: 'bg-vfo-gold/20',
  IN_MEETING: 'bg-vfo-red/20',
  OFFLINE: 'bg-gray-500/20',
}

const activityTemplates: Record<EmployeeStatus, string[]> = {
  IDLE: [
    'Waiting for assignment',
    'Monitoring market conditions',
    'Reviewing previous analysis',
  ],
  WORKING: [
    'Executing assigned task',
    'Processing market data',
    'Updating trading models',
  ],
  ANALYZING: [
    'Analyzing EUR/USD charts',
    'Identifying support/resistance levels',
    'Running technical indicators',
    'Scanning for chart patterns',
  ],
  RESEARCHING: [
    'Reviewing economic calendar',
    'Analyzing central bank statements',
    'Researching correlated assets',
    'Reading latest market reports',
  ],
  REPORTING: [
    'Preparing daily market summary',
    'Compiling analysis report',
    'Sending trading recommendations',
    'Updating performance metrics',
  ],
  IN_MEETING: [
    'Attending strategy meeting',
    'Discussing risk parameters',
    'Reviewing trade proposals',
    'Coordinating with team',
  ],
  OFFLINE: [
    'Offline',
    'Shift ended',
  ],
}

function getRandomActivity(status: EmployeeStatus): string {
  const templates = activityTemplates[status] || ['Idle']
  return templates[Math.floor(Math.random() * templates.length)]
}

function getProgress(status: EmployeeStatus): number {
  switch (status) {
    case 'WORKING': return 60 + Math.random() * 30
    case 'ANALYZING': return 40 + Math.random() * 40
    case 'RESEARCHING': return 30 + Math.random() * 50
    case 'REPORTING': return 70 + Math.random() * 30
    case 'IN_MEETING': return 50 + Math.random() * 30
    default: return 0
  }
}

export function EmployeeActivityFeed({ employees, limit = 10 }: EmployeeActivityFeedProps) {
  const activeEmployees = employees
    .filter(e => e.status !== 'OFFLINE')
    .sort((a, b) => {
      const statusOrder: Record<EmployeeStatus, number> = {
        IN_MEETING: 0,
        REPORTING: 1,
        ANALYZING: 2,
        WORKING: 3,
        RESEARCHING: 4,
        IDLE: 5,
        OFFLINE: 6,
      }
      return statusOrder[a.status] - statusOrder[b.status]
    })
    .slice(0, limit)

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-vfo-white">Team Activity</h3>
        <span className="text-xs text-vfo-gray font-mono">{activeEmployees.length} active</span>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {activeEmployees.map((employee, index) => {
          const Icon = statusIcons[employee.status]
          const progress = getProgress(employee.status)
          const activity = getRandomActivity(employee.status)
          const roleInfo = EMPLOYEE_ROLES[employee.role]

          return (
            <div 
              key={employee.id} 
              className={cn('flex items-start gap-3 p-3 rounded-lg transition-colors', index === 0 ? 'bg-vfo-cyan/5' : 'hover:bg-vfo-dark-navy/50')}
            >
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', statusBgColors[employee.status])}>
                <Icon className={cn('w-5 h-5', statusColors[employee.status])} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-vfo-white truncate">{employee.name}</p>
                    <span className="text-xs px-2 py-0.5 bg-vfo-dark-navy rounded text-vfo-cyan font-mono">
                      {roleInfo.name}
                    </span>
                  </div>
                  <span className="text-xs text-vfo-gray flex-shrink-0">Just now</span>
                </div>
                <p className="text-sm text-vfo-gray mt-1 truncate">{activity}</p>
                {progress > 0 && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-vfo-navy rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-vfo-cyan to-vfo-green transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-vfo-cyan w-10 text-right">{Math.round(progress)}%</span>
                  </div>
                )}
              </div>
              <div className={cn('w-2 h-2 rounded-full mt-2 flex-shrink-0', statusColors[employee.status].replace('text-', 'bg-'))} />
            </div>
          )
        })}
      </div>
      {activeEmployees.length === 0 && (
        <div className="text-center py-8 text-vfo-gray">
          <User className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>All employees are currently idle</p>
        </div>
      )}
    </div>
  )
}