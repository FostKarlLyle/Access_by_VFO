'use client'

import { 
  Plus, 
  Play, 
  Pause, 
  RotateCcw, 
  Download, 
  Upload,
  Settings,
  Bell,
  MessageSquare,
  Users,
  FileText,
  TrendingUp,
} from 'lucide-react'
import { useUIStore } from '@stores/uiStore'
import { useEmployeeStore } from '@stores/employeeStore'
import { useTradingStore } from '@stores/tradingStore'
import { cn } from '@utils'

export function QuickActions() {
  const { openModal, setRightPanelContent } = useUIStore()
  const { employees } = useEmployeeStore()
  const { positions } = useTradingStore()

  const actions = [
    {
      label: 'New Analysis',
      icon: FileText,
      onClick: () => openModal('new-analysis'),
      color: 'text-vfo-cyan',
      bg: 'bg-vfo-cyan/10',
    },
    {
      label: 'Team Meeting',
      icon: Users,
      onClick: () => openModal('meeting-room'),
      color: 'text-vfo-gold',
      bg: 'bg-vfo-gold/10',
    },
    {
      label: 'Risk Review',
      icon: TrendingUp,
      onClick: () => setRightPanelContent('risk-review'),
      color: 'text-vfo-red',
      bg: 'bg-vfo-red/10',
    },
    {
      label: 'Export Report',
      icon: Download,
      onClick: () => openModal('export-report'),
      color: 'text-vfo-green',
      bg: 'bg-vfo-green/10',
    },
  ]

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {actions.map((action, index) => (
        <button
          key={index}
          onClick={action.onClick}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
            'hover:bg-vfo-dark-navy',
            action.bg,
            action.color
          )}
        >
          <action.icon className="w-4 h-4" />
          <span className="hidden sm:inline">{action.label}</span>
        </button>
      ))}
    </div>
  )
}