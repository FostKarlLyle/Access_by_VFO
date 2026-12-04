'use client'

import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Building2, 
  Monitor, 
  ChartCandle, 
  Landmark, 
  Terminal, 
  Shield, 
  Briefcase, 
  Settings,
  Menu,
  X,
  Bell,
  User,
  Moon,
  Sun,
  Cpu,
  Activity,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useUIStore } from '@stores/uiStore'
import { useEmployeeStore } from '@stores/employeeStore'
import { useOfficeStore } from '@stores/officeStore'
import { useTradingStore } from '@stores/tradingStore'
import { APP_CONFIG } from '@constants'
import { cn } from '@utils'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, view: 'dashboard' },
  { name: '3D Office', href: '/office', icon: Building2, view: 'office' },
  { name: 'Market', href: '/market', icon: Monitor, view: 'market' },
  { name: 'Technical', href: '/technical', icon: ChartCandle, view: 'technical' },
  { name: 'Fundamental', href: '/fundamental', icon: Landmark, view: 'fundamental' },
  { name: 'Trading', href: '/trading', icon: Terminal, view: 'trading' },
  { name: 'Risk', href: '/risk', icon: Shield, view: 'risk' },
  { name: 'Portfolio', href: '/portfolio', icon: Briefcase, view: 'portfolio' },
  { name: 'Settings', href: '/settings', icon: Settings, view: 'settings' },
]

export function Layout() {
  const location = useLocation()
  const { sidebarOpen, toggleSidebar, notifications, unreadCount, theme, setTheme, graphicsQuality, setGraphicsQuality, closeModal, modalOpen, modalContent } = useUIStore()
  const { employees } = useEmployeeStore()
  const { companyMetrics, currentSession } = useOfficeStore()
  const { forexPairs } = useTradingStore()

  const workingCount = employees.filter(e => e.status !== 'IDLE' && e.status !== 'OFFLINE').length
  const totalEmployees = employees.length

  const currentPair = forexPairs.find(p => p.symbol === 'EURUSD')

  return (
    <div className="min-h-screen bg-vfo-black text-vfo-white font-sans">
      {/* Top Bar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-vfo-navy/90 backdrop-blur-md border-b border-vfo-dark-navy z-40 flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-2 rounded-lg hover:bg-vfo-dark-navy transition-colors"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-vfo-cyan to-vfo-cyan-light flex items-center justify-center">
              <Cpu className="w-6 h-6 text-vfo-black" />
            </div>
            <span className="font-bold text-xl text-vfo-white hidden sm:block">VFO</span>
            <span className="text-xs text-vfo-cyan font-mono hidden md:block">Virtual Forex Office</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* Market Session Indicator */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-vfo-dark-navy rounded-lg border border-vfo-cyan/20">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: currentSession !== 'CLOSED' ? '#2ED573' : '#FF4757' }} />
            <span className="text-sm font-medium text-vfo-light-gray">{currentSession}</span>
            <span className="text-xs text-vfo-gray font-mono">UTC+7</span>
          </div>

          {/* Quick Stats */}
          <div className="hidden lg:flex items-center gap-6">
            <QuickStat 
              label="Balance" 
              value={companyMetrics?.accountBalance ? `$${(companyMetrics.accountBalance / 1000).toFixed(0)}K` : '$100K'} 
              color="text-vfo-green" 
            />
            <QuickStat 
              label="Equity" 
              value={companyMetrics?.equity ? `$${(companyMetrics.equity / 1000).toFixed(0)}K` : '$100K'} 
              color="text-vfo-cyan" 
            />
            <QuickStat 
              label="Daily P/L" 
              value={companyMetrics?.dailyPL ? `${companyMetrics.dailyPL >= 0 ? '+' : ''}$${companyMetrics.dailyPL.toFixed(2)}` : '+$0.00'} 
              color={companyMetrics && companyMetrics.dailyPL >= 0 ? 'text-vfo-green' : 'text-vfo-red'} 
            />
          </div>

          {/* Live Price Ticker */}
          <div className="hidden xl:flex items-center gap-4 px-4 py-2 bg-vfo-dark-navy rounded-lg border border-vfo-cyan/10">
            {forexPairs.slice(0, 4).map(pair => (
              <PriceTicker key={pair.symbol} pair={pair} />
            ))}
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => useUIStore.getState().setRightPanelContent('notifications')}
              className="relative p-2 rounded-lg hover:bg-vfo-dark-navy transition-colors"
              aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount})` : ''}`}
            >
              <Bell className="w-5 h-5 text-vfo-light-gray" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-vfo-red text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg hover:bg-vfo-dark-navy transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-vfo-gold" /> : <Moon className="w-5 h-5 text-vfo-cyan" />}
          </button>

          {/* Graphics Quality */}
          <select
            value={graphicsQuality}
            onChange={(e) => setGraphicsQuality(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}
            className="px-2 py-1 bg-vfo-dark-navy border border-vfo-dark-navy text-vfo-white text-sm rounded-lg focus:outline-none focus:border-vfo-cyan"
            aria-label="Graphics quality"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>

          {/* User Menu */}
          <div className="flex items-center gap-3 pl-4 border-l border-vfo-dark-navy">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-vfo-cyan to-vfo-cyan-light flex items-center justify-center font-bold text-vfo-black text-sm">
              O
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-vfo-white">Owner</p>
              <p className="text-xs text-vfo-gray">Full Access</p>
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-16 left-0 h-[calc(100vh-4rem)] bg-vfo-navy border-r border-vfo-dark-navy z-30 transition-transform duration-300 ease-in-out',
          sidebarOpen ? 'w-64 translate-x-0' : '-w-64 translate-x-[-100%] lg:w-64 lg:translate-x-0'
        )}
      >
        <nav className="p-4 space-y-1" role="navigation" aria-label="Main navigation">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href))
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-vfo-light-gray hover:text-vfo-white hover:bg-vfo-dark-navy transition-all duration-200',
                  isActive && 'bg-vfo-cyan/10 text-vfo-cyan border border-vfo-cyan/20'
                )}
                onClick={() => useUIStore.getState().setActiveView(item.view as any)}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                <span className="font-medium">{item.name}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Employee Status Summary */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-vfo-dark-navy">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold text-vfo-gray uppercase tracking-wider">Team Status</h3>
            <span className="text-xs text-vfo-cyan font-mono">{workingCount}/{totalEmployees} Active</span>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {employees.slice(0, 6).map(emp => (
              <EmployeeStatusItem key={emp.id} employee={emp} />
            ))}
            {employees.length > 6 && (
              <div className="text-center text-xs text-vfo-gray py-2">
                +{employees.length - 6} more employees
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => useUIStore.getState().setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Content */}
      <main className="pt-16 min-h-screen" style={{ marginLeft: sidebarOpen ? '16rem' : '0' }}>
        <div className="p-6 lg:p-8">
          <Outlet />
        </div>
      </main>

      {/* Right Panel */}
      <RightPanel />

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden bg-vfo-navy border border-vfo-dark-navy rounded-2xl shadow-2xl">
            {modalContent}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 p-2 rounded-lg hover:bg-vfo-dark-navy transition-colors z-10"
              aria-label="Close modal"
            >
              <X className="w-5 h-5 text-vfo-gray" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function QuickStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col items-end gap-0.5">
      <span className="text-xs text-vfo-gray uppercase tracking-wider">{label}</span>
      <span className={cn('font-mono font-semibold text-sm', color)}>{value}</span>
    </div>
  )
}

function PriceTicker({ pair }: { pair: { symbol: string; bid: number; change: number; changePercent: number } }) {
  const isPositive = pair.change >= 0
  return (
    <div className="flex items-center gap-2 px-2 py-1 bg-vfo-navy rounded border border-vfo-dark-navy">
      <span className="text-xs font-medium text-vfo-gray font-mono">{pair.symbol}</span>
      <span className="text-sm font-mono font-semibold text-vfo-white">{pair.bid.toFixed(pair.symbol.includes('JPY') || pair.symbol.includes('XAU') ? 2 : 5)}</span>
      <span className={cn('text-xs font-mono font-medium', isPositive ? 'text-vfo-green' : 'text-vfo-red')}>
        {isPositive ? '+' : ''}{pair.changePercent.toFixed(2)}%
      </span>
    </div>
  )
}

function EmployeeStatusItem({ employee }: { employee: { id: string; name: string; role: string; status: string } }) {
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
    <div className="flex items-center gap-2 px-2 py-1.5 hover:bg-vfo-dark-navy/50 rounded-lg transition-colors">
      <div className={cn('w-2 h-2 rounded-full', statusColors[employee.status] || 'bg-vfo-gray')} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-vfo-white truncate">{employee.name}</p>
        <p className="text-[10px] text-vfo-gray truncate">{employee.role}</p>
      </div>
      <span className="text-[10px] text-vfo-gray capitalize">{employee.status.toLowerCase()}</span>
    </div>
  )
}

function RightPanel() {
  const { rightPanelOpen, rightPanelContent, closeModal } = useUIStore()
  const { employees } = useEmployeeStore()

  if (!rightPanelOpen || !rightPanelContent) return null

  const renderContent = () => {
    switch (rightPanelContent) {
      case 'notifications':
        return <NotificationsPanel onClose={closeModal} />
      case 'employee-profile':
        return <EmployeeProfilePanel onClose={closeModal} />
      default:
        return <div className="p-6 text-center text-vfo-gray">Panel: {rightPanelContent}</div>
    }
  }

  return (
    <aside
      className="fixed top-16 right-0 h-[calc(100vh-4rem)] w-96 bg-vfo-navy border-l border-vfo-dark-navy z-30 transform transition-transform duration-300 translate-x-0"
      role="complementary"
      aria-label="Side panel"
    >
      <div className="flex items-center justify-between p-4 border-b border-vfo-dark-navy">
        <h3 className="font-semibold text-vfo-white capitalize">{rightPanelContent.replace('-', ' ')}</h3>
        <button
          onClick={closeModal}
          className="p-1 rounded hover:bg-vfo-dark-navy transition-colors"
        >
          <X className="w-5 h-5 text-vfo-gray" />
        </button>
      </div>
      <div className="h-[calc(100%-60px)] overflow-y-auto">
        {renderContent()}
      </div>
    </aside>
  )
}

function NotificationsPanel({ onClose }: { onClose: () => void }) {
  const { notifications, markAllNotificationsRead, removeNotification } = useUIStore()

  if (notifications.length === 0) {
    return (
      <div className="p-8 text-center text-vfo-gray">
        <Bell className="w-12 h-12 mx-auto mb-4 opacity-30" />
        <p>No notifications</p>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-vfo-light-gray">{notifications.length} notifications</h4>
        <button
          onClick={markAllNotificationsRead}
          className="text-xs text-vfo-cyan hover:text-vfo-cyan-light"
        >
          Mark all read
        </button>
      </div>
      {notifications.map(notif => (
        <NotificationItem key={notif.id} notification={notif} onRemove={removeNotification} />
      ))}
    </div>
  )
}

function NotificationItem({ notification, onRemove }: { notification: any; onRemove: (id: string) => void }) {
  const typeColors: Record<string, string> = {
    INFO: 'text-vfo-cyan',
    WARNING: 'text-vfo-gold',
    ERROR: 'text-vfo-red',
    SUCCESS: 'text-vfo-green',
    TRADE_ALERT: 'text-vfo-cyan',
    NEWS_ALERT: 'text-vfo-purple',
    RISK_ALERT: 'text-vfo-red',
  }

  const typeIcons: Record<string, any> = {
    INFO: 'info',
    WARNING: 'alert-triangle',
    ERROR: 'alert-circle',
    SUCCESS: 'check-circle',
  }

  return (
    <div className={cn('p-3 rounded-lg border', notification.read ? 'bg-vfo-dark-navy/50 border-vfo-dark-navy' : 'bg-vfo-cyan/10 border-vfo-cyan/20')}>
      <div className="flex items-start gap-3">
        <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0', typeColors[notification.type] + '/20')}>
          <span className="text-xs font-bold" style={{ color: typeColors[notification.type] }}>
            {notification.type.charAt(0)}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h5 className="font-medium text-vfo-white truncate">{notification.title}</h5>
            <button
              onClick={() => onRemove(notification.id)}
              className="p-1 text-vfo-gray hover:text-vfo-white transition-colors flex-shrink-0"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-vfo-gray mt-1">{notification.message}</p>
          <p className="text-xs text-vfo-gray mt-2">{new Date(notification.createdAt).toLocaleTimeString()}</p>
        </div>
      </div>
    </div>
  )
}

function EmployeeProfilePanel({ onClose }: { onClose: () => void }) {
  const { selectedEmployee } = useEmployeeStore()
  const emp = selectedEmployee

  if (!emp) return <div className="p-8 text-center text-vfo-gray">No employee selected</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-vfo-cyan to-vfo-cyan-light flex items-center justify-center text-2xl font-bold text-vfo-black">
          {emp.name.split(' ').map(n => n[0]).join('')}
        </div>
        <div>
          <h4 className="text-xl font-bold text-vfo-white">{emp.name}</h4>
          <p className="text-vfo-cyan font-medium">{emp.role}</p>
          <p className="text-sm text-vfo-gray">{emp.department}</p>
        </div>
      </div>

      <div className="space-y-3">
        <h5 className="font-medium text-vfo-light-gray">Status</h5>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-vfo-dark-navy rounded-full text-sm text-vfo-white">
            {emp.status}
          </span>
          <span className="text-sm text-vfo-gray">Current: {emp.animationState}</span>
        </div>
      </div>

      <div className="space-y-3">
        <h5 className="font-medium text-vfo-light-gray">Skills</h5>
        <div className="flex flex-wrap gap-2">
          {emp.skills.map(skill => (
            <span key={skill} className="px-2 py-1 bg-vfo-dark-navy border border-vfo-cyan/20 rounded text-xs text-vfo-light-gray">
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h5 className="font-medium text-vfo-light-gray">Performance</h5>
        <div className="grid grid-cols-2 gap-4">
          <StatBox label="Tasks Completed" value={emp.performance.tasksCompleted} />
          <StatBox label="Accuracy" value={`${emp.performance.accuracyRate.toFixed(1)}%`} />
          <StatBox label="Avg Time" value={`${(emp.performance.avgCompletionTime / 60000).toFixed(1)}m`} />
          <StatBox label="Last Active" value={new Date(emp.performance.lastActive).toLocaleTimeString()} />
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t border-vfo-dark-navy">
        <button className="flex-1 btn-primary" onClick={onClose}>Chat</button>
        <button className="flex-1 btn-secondary" onClick={onClose}>Assign Task</button>
      </div>
    </div>
  )
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-vfo-dark-navy/50 rounded-lg p-3">
      <p className="text-xs text-vfo-gray uppercase tracking-wider">{label}</p>
      <p className="text-lg font-bold font-mono text-vfo-cyan">{value}</p>
    </div>
  )
}