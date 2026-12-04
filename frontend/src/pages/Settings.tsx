'use client'

import { useState } from 'react'
import { 
  User, 
  Shield, 
  Bell, 
  Palette, 
  Monitor, 
  Database, 
  Key,
  Globe,
  Save,
  RefreshCw,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  TestTube,
  Terminal,
  Server,
  Wallet,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react'
import { useUIStore } from '@stores/uiStore'
import { useTradingStore } from '@stores/tradingStore'
import { cn } from '@utils'
import { APP_CONFIG } from '@constants'

export function Settings() {
  const { 
    theme, 
    setTheme, 
    language, 
    setLanguage, 
    timezone, 
    setTimezone, 
    graphicsQuality, 
    setGraphicsQuality,
    showFPS,
    toggleFPS,
    showDebugInfo,
    toggleDebugInfo,
    getPreferences,
  } = useUIStore()
  
  const { riskSettings, setRiskSettings } = useTradingStore()
  
  const [activeSection, setActiveSection] = useState<'general' | 'appearance' | 'notifications' | 'trading' | 'risk' | 'api' | 'advanced'>('general')
  const [apiKeys, setApiKeys] = useState({
    marketData: '',
    news: '',
    ai: '',
    broker: '',
  })
  const [showApiKeys, setShowApiKeys] = useState({ marketData: false, news: false, ai: false, broker: false })

  const sections = [
    { id: 'general', label: 'General', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'trading', label: 'Trading', icon: Terminal },
    { id: 'risk', label: 'Risk Management', icon: Shield },
    { id: 'api', label: 'API Keys', icon: Key },
    { id: 'advanced', label: 'Advanced', icon: TestTube },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vfo-white">Settings</h1>
          <p className="text-vfo-gray mt-1">Configure your VFO preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className="card p-2 sticky top-24 h-fit">
            <nav className="space-y-1" aria-label="Settings sections">
              {sections.map(section => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id as any)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors',
                    activeSection === section.id
                      ? 'bg-vfo-cyan/10 text-vfo-cyan border border-vfo-cyan/20'
                      : 'text-vfo-gray hover:text-vfo-white hover:bg-vfo-dark-navy'
                  )}
                >
                  <section.icon className="w-5 h-5" />
                  {section.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-6">
          {activeSection === 'general' && <GeneralSettings />}
          {activeSection === 'appearance' && <AppearanceSettings />}
          {activeSection === 'notifications' && <NotificationSettings />}
          {activeSection === 'trading' && <TradingSettings />}
          {activeSection === 'risk' && <RiskSettingsPanel />}
          {activeSection === 'api' && <APISettings apiKeys={apiKeys} setApiKeys={setApiKeys} showApiKeys={showApiKeys} setShowApiKeys={setShowApiKeys} />}
          {activeSection === 'advanced' && <AdvancedSettings />}
        </div>
      </div>
    </div>
  )
}

function GeneralSettings() {
  const { language, setLanguage, timezone, setTimezone } = useUIStore()
  const { riskSettings, setRiskSettings } = useTradingStore()

  return (
    <div className="space-y-6">
      <SectionHeader title="General Settings" description="Basic application preferences" icon={Globe} />
      
      <div className="card p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SettingGroup label="Language" icon="🌐">
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="input-field">
              <option value="en">English</option>
              <option value="id">Indonesian</option>
              <option value="zh">Chinese</option>
              <option value="ja">Japanese</option>
              <option value="ko">Korean</option>
            </select>
          </div>

          <SettingGroup label="Timezone" icon="🕐">
            <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="input-field">
              <option value="WIB">WIB (UTC+7) - Jakarta</option>
              <option value="UTC">UTC (UTC+0) - London</option>
              <option value="EST">EST (UTC-5) - New York</option>
              <option value="PST">PST (UTC-8) - Los Angeles</option>
              <option value="JST">JST (UTC+9) - Tokyo</option>
              <option value="AEST">AEST (UTC+10) - Sydney</option>
            </select>
          </div>

          <SettingGroup label="Default Account Type" icon="💼">
            <select className="input-field">
              <option value="demo">Demo Account</option>
              <option value="live">Live Account</option>
            </select>
          </div>

          <SettingGroup label="Startup View" icon="🏠">
            <select className="input-field">
              <option value="dashboard">Dashboard</option>
              <option value="office">3D Office</option>
              <option value="market">Market Overview</option>
              <option value="trading">Trading Terminal</option>
            </select>
          </div>
        </div>

        <div className="border-t border-vfo-dark-navy pt-6">
          <h4 className="font-medium text-vfo-light-gray mb-4">Default Risk Parameters</h4>
          <RiskSettingsForm riskSettings={riskSettings} setRiskSettings={setRiskSettings} />
        </div>
      </div>
    </div>
  )
}

function AppearanceSettings() {
  const { theme, setTheme, graphicsQuality, setGraphicsQuality, showFPS, toggleFPS, showDebugInfo, toggleDebugInfo } = useUIStore()

  return (
    <div className="space-y-6">
      <SectionHeader title="Appearance" description="Customize how VFO looks and performs" icon={Palette} />
      
      <div className="card p-6 space-y-6">
        <div>
          <h4 className="font-medium text-vfo-light-gray mb-4">Theme</h4>
          <div className="flex gap-4">
            {['dark', 'light', 'system'].map(t => (
              <button
                key={t}
                onClick={() => setTheme(t as any)}
                className={cn(
                  'flex-1 p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2',
                  theme === t
                    ? 'border-vfo-cyan bg-vfo-cyan/10'
                    : 'border-vfo-dark-navy hover:border-vfo-cyan/50'
                )}
              >
                <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center', 
                  t === 'dark' ? 'bg-vfo-navy' : t === 'light' ? 'bg-white' : 'bg-gradient-to-r from-vfo-navy to-white'
                )}>
                  {t === 'dark' && <span className="text-2xl">🌙</span>}
                  {t === 'light' && <span className="text-2xl">☀️</span>}
                  {t === 'system' && <span className="text-2xl">💻</span>}
                </div>
                <span className="font-medium text-vfo-white capitalize">{t}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-medium text-vfo-light-gray mb-4">Graphics Quality</h4>
          <div className="flex gap-4">
            {['LOW', 'MEDIUM', 'HIGH'].map(q => (
              <button
                key={q}
                onClick={() => setGraphicsQuality(q as any)}
                className={cn(
                  'flex-1 p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2',
                  graphicsQuality === q
                    ? 'border-vfo-cyan bg-vfo-cyan/10'
                    : 'border-vfo-dark-navy hover:border-vfo-cyan/50'
                )}
              >
                <div className="text-3xl font-bold" style={{ color: q === 'LOW' ? '#FF4757' : q === 'MEDIUM' ? '#FFA502' : '#2ED573' }}>
                  {q}
                </div>
                <span className="font-medium text-vfo-white">{q}</span>
                <span className="text-xs text-vfo-gray">
                  {q === 'LOW' && 'Best performance'}
                  {q === 'MEDIUM' && 'Balanced'}
                  {q === 'HIGH' && 'Best visuals'}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-vfo-dark-navy pt-6">
          <h4 className="font-medium text-vfo-light-gray mb-4">Developer Options</h4>
          <div className="space-y-3">
            <ToggleSetting 
              label="Show FPS Counter" 
              description="Display frames per second in corner"
              value={showFPS}
              onChange={toggleFPS}
            />
            <ToggleSetting 
              label="Debug Information" 
              description="Show technical debug info"
              value={showDebugInfo}
              onChange={toggleDebugInfo}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function NotificationSettings() {
  return (
    <div className="space-y-6">
      <SectionHeader title="Notifications" description="Configure how you receive alerts" icon={Bell} />
      
      <div className="card p-6 space-y-6">
        <div>
          <h4 className="font-medium text-vfo-light-gray mb-4">Notification Channels</h4>
          <div className="space-y-3">
            {[
              { id: 'inApp', label: 'In-App Notifications', desc: 'Show notifications within VFO', enabled: true },
              { id: 'email', label: 'Email Notifications', desc: 'Send important alerts via email', enabled: false },
              { id: 'push', label: 'Push Notifications', desc: 'Browser push notifications', enabled: false },
            ].map(ch => (
              <ToggleSetting key={ch.id} label={ch.label} description={ch.desc} value={ch.enabled} onChange={() => {}} />
            ))}
          </div>
        </div>

        <div className="border-t border-vfo-dark-navy pt-6">
          <h4 className="font-medium text-vfo-light-gray mb-4">Alert Types</h4>
          <div className="space-y-3">
            {[
              { id: 'trade', label: 'Trade Alerts', desc: 'Order fills, position updates', enabled: true },
              { id: 'news', label: 'News Alerts', desc: 'High-impact economic news', enabled: true },
              { id: 'risk', label: 'Risk Alerts', desc: 'Margin calls, drawdown warnings', enabled: true },
              { id: 'meeting', label: 'Meeting Invites', desc: 'Team meeting notifications', enabled: true },
              { id: 'task', label: 'Task Updates', desc: 'Employee task assignments', enabled: true },
              { id: 'report', label: 'Report Ready', desc: 'Analysis reports completed', enabled: true },
            ].map(a => (
              <ToggleSetting key={a.id} label={a.label} description={a.desc} value={a.enabled} onChange={() => {}} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function TradingSettings() {
  const { riskSettings, setRiskSettings } = useTradingStore()

  return (
    <div className="space-y-6">
      <SectionHeader title="Trading Settings" description="Configure trading behavior and defaults" icon={Terminal} />
      
      <div className="card p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SettingGroup label="Trading Mode" icon="⚙️">
            <select className="input-field">
              <option value="demo">Demo Only</option>
              <option value="manual">Manual Trading</option>
              <option value="ai">AI Assisted</option>
            </select>
          </div>

          <SettingGroup label="Default Leverage" icon="📊">
            <input type="number" value={100} className="input-field font-mono" min={1} max={500} />
          </div>

          <SettingGroup label="Default Lot Size" icon="📦">
            <input type="number" step="0.01" value={0.1} className="input-field font-mono" min={0.01} max={100} />
          </div>

          <SettingGroup label="Max Slippage (pips)" icon="📉">
            <input type="number" value={3} className="input-field font-mono" min={0} max={50} />
          </div>

          <SettingGroup label="Auto Close at Margin Call" icon="🛡️">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-vfo-dark-navy bg-vfo-dark-navy text-vfo-cyan focus:ring-vfo-cyan" checked />
              <span className="text-vfo-light-gray">Enable automatic position closure</span>
            </label>
          </div>

          <SettingGroup label="Require Confirmation" icon="✅">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-vfo-dark-navy bg-vfo-dark-navy text-vfo-cyan focus:ring-vfo-cyan" checked />
              <span className="text-vfo-light-gray">Confirm before every trade</span>
            </label>
          </div>

          <SettingGroup label="Trading Hours" icon="🕐">
            <div className="flex items-center gap-2">
              <input type="time" value="00:00" className="input-field w-32" />
              <span className="text-vfo-gray">to</span>
              <input type="time" value="23:59" className="input-field w-32" />
            </div>
          </div>

          <SettingGroup label="Exclude Weekends" icon="📅">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-vfo-dark-navy bg-vfo-dark-navy text-vfo-cyan focus:ring-vfo-cyan" checked />
              <span className="text-vfo-light-gray">No weekend trading</span>
            </label>
          </div>
        </div>

        <RiskSettingsForm riskSettings={riskSettings} setRiskSettings={setRiskSettings} />
      </div>
    </div>
  )
}

function RiskSettingsPanel() {
  const { riskSettings, setRiskSettings } = useTradingStore()

  return (
    <div className="space-y-6">
      <SectionHeader title="Risk Management" description="Configure risk limits and validation rules" icon={Shield} />
      
      <div className="card p-6 space-y-6">
        <RiskSettingsForm riskSettings={riskSettings} setRiskSettings={setRiskSettings} />

        <div className="border-t border-vfo-dark-navy pt-6">
          <h4 className="font-medium text-vfo-light-gray mb-4">Allowed Pairs</h4>
          <div className="flex flex-wrap gap-2">
            {['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD', 'XAUUSD'].map(pair => (
              <label key={pair} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-vfo-dark-navy bg-vfo-dark-navy text-vfo-cyan focus:ring-vfo-cyan" checked />
                <span className="text-sm text-vfo-light-gray">{pair}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="border-t border-vfo-dark-navy pt-6">
          <h4 className="font-medium text-vfo-light-gray mb-4">Blocked Pairs</h4>
          <p className="text-sm text-vfo-gray">No pairs currently blocked</p>
        </div>
      </div>
    </div>
  )
}

function RiskSettingsForm({ riskSettings, setRiskSettings }: { riskSettings: any; setRiskSettings: (s: any) => void }) {
  const fields = [
    { key: 'riskPerTrade', label: 'Risk per Trade (%)', step: 0.1, min: 0.1, max: 10 },
    { key: 'maxDailyLoss', label: 'Max Daily Loss (%)', step: 0.1, min: 1, max: 20 },
    { key: 'maxDrawdown', label: 'Max Drawdown (%)', step: 0.1, min: 5, max: 50 },
    { key: 'maxOpenPositions', label: 'Max Open Positions', step: 1, min: 1, max: 20, type: 'int' },
    { key: 'maxLeverage', label: 'Max Leverage', step: 1, min: 10, max: 500, type: 'int' },
    { key: 'defaultStopLoss', label: 'Default Stop Loss (pips)', step: 1, min: 5, max: 200, type: 'int' },
    { key: 'defaultTakeProfit', label: 'Default Take Profit (pips)', step: 1, min: 5, max: 500, type: 'int' },
    { key: 'minRiskReward', label: 'Min Risk/Reward Ratio', step: 0.1, min: 1, max: 5 },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {fields.map(f => (
        <SettingGroup key={f.key} label={f.label} icon="🔢">
          <input
            type="number"
            step={f.step}
            min={f.min}
            max={f.max}
            value={riskSettings[f.key]}
            onChange={(e) => setRiskSettings({ [f.key]: f.type === 'int' ? parseInt(e.target.value) : parseFloat(e.target.value) })}
            className="input-field font-mono"
          />
        </SettingGroup>
      ))}
    </div>
  )
}

function APISettings({ apiKeys, setApiKeys, showApiKeys, setShowApiKeys }: { apiKeys: any; setApiKeys: any; showApiKeys: any; setShowApiKeys: any }) {
  const keyConfigs = [
    { key: 'marketData', label: 'Market Data Provider', desc: 'API key for real-time forex prices', icon: Server },
    { key: 'news', label: 'News Provider', desc: 'API key for economic news and calendar', icon: Globe },
    { key: 'ai', label: 'AI Analysis', desc: 'API key for LLM-based market analysis', icon: TestTube },
    { key: 'broker', label: 'Broker API', desc: 'API credentials for live trading', icon: Wallet },
  ]

  return (
    <div className="space-y-6">
      <SectionHeader title="API Keys" description="Manage external service API credentials" icon={Key} />
      
      <div className="card p-6 space-y-6">
        <AlertTriangle className="w-5 h-5 text-vfo-gold" />
        <div className="p-4 bg-vfo-gold/10 border border-vfo-gold/20 rounded-lg">
          <p className="text-sm text-vfo-gold">
            <strong>Security Notice:</strong> API keys are stored encrypted on the backend. Never share your keys or commit them to version control.
          </p>
        </div>

        {keyConfigs.map(config => (
          <div key={config.key} className="border-t border-vfo-dark-navy pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <config.icon className="w-6 h-6 text-vfo-cyan" />
                <div>
                  <h4 className="font-medium text-vfo-white">{config.label}</h4>
                  <p className="text-sm text-vfo-gray">{config.desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowApiKeys(prev => ({ ...prev, [config.key]: !prev[config.key] }))}
                  className="btn-ghost text-sm"
                >
                  {showApiKeys[config.key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button className="btn-secondary text-sm flex items-center gap-1">
                  <RefreshCw className="w-4 h-4" />
                  Regenerate
                </button>
                <button className="btn-ghost text-sm text-vfo-red hover:text-vfo-red/80">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="relative">
              <input
                type={showApiKeys[config.key] ? 'text' : 'password'}
                value={apiKeys[config.key] || '••••••••••••••••'}
                onChange={(e) => setApiKeys(prev => ({ ...prev, [config.key]: e.target.value }))}
                className="input-field font-mono pr-12"
                placeholder="Enter API key..."
              />
            </div>
          </div>
        ))}

        <div className="border-t border-vfo-dark-navy pt-6">
          <button className="btn-primary w-full md:w-auto flex items-center justify-center gap-2">
            <Save className="w-4 h-4" />
            Save All API Keys
          </button>
        </div>
      </div>
    </div>
  )
}

function AdvancedSettings() {
  return (
    <div className="space-y-6">
      <SectionHeader title="Advanced Settings" description="System configuration and diagnostics" icon={TestTube} />
      
      <div className="card p-6 space-y-6">
        <div>
          <h4 className="font-medium text-vfo-light-gray mb-4">Data Management</h4>
          <div className="space-y-3">
            <ActionButton label="Clear Cache" desc="Clear all cached market data and charts" icon={RefreshCw} onClick={() => {}} />
            <ActionButton label="Reset Settings" desc="Restore all settings to defaults" icon={Trash2} variant="danger" onClick={() => {}} />
            <ActionButton label="Export Config" desc="Download current configuration as JSON" icon={Download} onClick={() => {}} />
            <ActionButton label="Import Config" desc="Load configuration from file" icon={Upload} onClick={() => {}} />
          </div>
        </div>

        <div className="border-t border-vfo-dark-navy pt-6">
          <h4 className="font-medium text-vfo-light-gray mb-4">System Information</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <InfoRow label="Version" value={APP_CONFIG.version} />
            <InfoRow label="Build" value="Development" />
            <InfoRow label="API Mode" value={APP_CONFIG.demoMode ? 'Demo' : 'Live'} />
            <InfoRow label="Data Provider" value={APP_CONFIG.marketDataProvider} />
          </div>
        </div>

        <div className="border-t border-vfo-dark-navy pt-6">
          <h4 className="font-medium text-vfo-light-gray mb-4">Danger Zone</h4>
          <div className="space-y-3">
            <ActionButton 
              label="Delete All Trade History" 
              desc="Permanently remove all trade records" 
              icon={Trash2} 
              variant="danger" 
              onClick={() => {}} 
              confirm 
            />
            <ActionButton 
              label="Reset Account" 
              desc="Reset demo account to initial balance" 
              icon={RotateCw} 
              variant="danger" 
              onClick={() => {}} 
              confirm 
            />
            <ActionButton 
              label="Factory Reset" 
              desc="Complete system reset - ALL DATA LOST" 
              icon={AlertTriangle} 
              variant="destructive" 
              onClick={() => {}} 
              confirm 
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function SectionHeader({ title, description, icon: Icon }: { title: string; description: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-vfo-cyan/10 flex items-center justify-center">
        <Icon className="w-5 h-5 text-vfo-cyan" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-vfo-white">{title}</h2>
        <p className="text-sm text-vfo-gray">{description}</p>
      </div>
    </div>
  )
}

function SettingGroup({ label, icon, children }: { label: string; icon: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label-text flex items-center gap-2">
        <span>{icon}</span>
        {label}
      </label>
      {children}
    </div>
  )
}

function ToggleSetting({ label, description, value, onChange }: { label: string; description: string; value: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg hover:bg-vfo-dark-navy/50 transition-colors">
      <div>
        <p className="font-medium text-vfo-white">{label}</p>
        <p className="text-sm text-vfo-gray">{description}</p>
      </div>
      <button
        onClick={onChange}
        className={cn(
          'relative w-11 h-6 rounded-full transition-colors',
          value ? 'bg-vfo-cyan' : 'bg-vfo-dark-navy border border-vfo-gray'
        )}
      >
        <span className={cn(
          'absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow',
          value ? 'translate-x-5' : 'translate-x-0.5'
        )} />
      </button>
    </label>
  )
}

function ActionButton({ label, desc, icon: Icon, variant = 'default', onClick, confirm }: { label: string; desc: string; icon: React.ComponentType<{ className?: string }>; variant?: 'default' | 'danger' | 'destructive'; onClick: () => void; confirm?: boolean }) {
  const colors = {
    default: 'bg-vfo-dark-navy hover:bg-vfo-dark-navy/80 border-vfo-dark-navy text-vfo-white',
    danger: 'bg-vfo-red/10 hover:bg-vfo-red/20 border-vfo-red/30 text-vfo-red',
    destructive: 'bg-vfo-red/20 hover:bg-vfo-red/30 border-vfo-red/50 text-vfo-red',
  }

  return (
    <button
      onClick={confirm ? () => { if (window.confirm(`Are you sure you want to ${label.toLowerCase()}?`)) onClick() } : onClick}
      className={cn('w-full flex items-center gap-3 p-4 rounded-lg border transition-colors text-left', colors[variant])}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <div className="flex-1">
        <p className="font-medium">{label}</p>
        <p className="text-sm opacity-80">{desc}</p>
      </div>
      {confirm && <AlertTriangle className="w-5 h-5 opacity-50" />}
    </button>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 bg-vfo-dark-navy/50 rounded">
      <p className="text-xs text-vfo-gray uppercase tracking-wider">{label}</p>
      <p className="font-mono text-vfo-white">{value}</p>
    </div>
  )
}

import { Upload, RotateCw, Download } from 'lucide-react'