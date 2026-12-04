import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number, decimals: number = 5): string {
  return price.toFixed(decimals)
}

export function formatPipValue(price: number, symbol: string): string {
  const isJpy = symbol.includes('JPY')
  const isGold = symbol.includes('XAU')
  const decimals = isJpy || isGold ? 2 : 5
  return formatPrice(price, decimals)
}

export function calculatePips(entry: number, exit: number, symbol: string): number {
  const isJpy = symbol.includes('JPY')
  const isGold = symbol.includes('XAU')
  const pipSize = isJpy || isGold ? 0.01 : 0.0001
  return Math.round((exit - entry) / pipSize)
}

export function formatPips(pips: number): string {
  const sign = pips >= 0 ? '+' : ''
  return `${sign}${pips}`
}

export function formatCurrency(amount: number, currency: string = 'USD', decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount)
}

export function formatNumber(num: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num)
}

export function formatPercent(value: number, decimals: number = 2): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

export function formatVolume(volume: number): string {
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(1)}M`
  }
  if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}K`
  }
  return volume.toString()
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  if (ms < 3600000) return `${(ms / 60000).toFixed(1)}m`
  return `${(ms / 3600000).toFixed(1)}h`
}

export function formatDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  })
}

export function formatTime(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  })
}

export function formatDateTime(date: Date | string): string {
  return `${formatDate(date)} ${formatTime(date)}`
}

export function timeAgo(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`
  return formatDate(d)
}

export function calculatePL(entry: number, exit: number, volume: number, side: 'BUY' | 'SELL'): number {
  const multiplier = side === 'BUY' ? 1 : -1
  return (exit - entry) * volume * 100000 * multiplier
}

export function calculateMargin(volume: number, leverage: number, price: number, contractSize: number = 100000): number {
  return (volume * contractSize * price) / leverage
}

export function calculateMarginLevel(equity: number, usedMargin: number): number {
  if (usedMargin === 0) return 0
  return (equity / usedMargin) * 100
}

export function calculateRiskReward(entry: number, stopLoss: number, takeProfit: number, side: 'BUY' | 'SELL'): number {
  const risk = side === 'BUY' ? entry - stopLoss : stopLoss - entry
  const reward = side === 'BUY' ? takeProfit - entry : entry - takeProfit
  if (risk <= 0) return 0
  return reward / risk
}

export function calculatePositionSize(
  accountBalance: number,
  riskPercent: number,
  entry: number,
  stopLoss: number,
  symbol: string,
  leverage: number = 100
): number {
  const riskAmount = accountBalance * (riskPercent / 100)
  const pipRisk = Math.abs(entry - stopLoss)
  const pipValue = symbol.includes('JPY') || symbol.includes('XAU') ? 1000 : 10
  const volume = riskAmount / (pipRisk * pipValue)
  return Math.max(0.01, Math.floor(volume * 100) / 100)
}

export function generateId(prefix: string = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor
}

export function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

export function randomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((groups, item) => {
    const groupKey = String(item[key])
    groups[groupKey] = groups[groupKey] || []
    groups[groupKey].push(item)
    return groups
  }, {} as Record<string, T[]>)
}

export function sortBy<T>(array: T[], key: keyof T, direction: 'asc' | 'desc' = 'asc'): T[] {
  return [...array].sort((a, b) => {
    const aVal = a[key]
    const bVal = b[key]
    if (aVal < bVal) return direction === 'asc' ? -1 : 1
    if (aVal > bVal) return direction === 'asc' ? 1 : -1
    return 0
  })
}

export function uniqueBy<T>(array: T[], key: keyof T): T[] {
  const seen = new Set()
  return array.filter(item => {
    const k = item[key]
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

export function parseTimeframe(tf: string): { value: number; unit: 'm' | 'h' | 'd' | 'w' } {
  const match = tf.match(/^(\d+)([mhdw])$/i)
  if (!match) return { value: 1, unit: 'm' }
  return { value: parseInt(match[1]), unit: match[2].toLowerCase() as 'm' | 'h' | 'd' | 'w' }
}

export function timeframeToMinutes(tf: string): number {
  const { value, unit } = parseTimeframe(tf)
  switch (unit) {
    case 'm': return value
    case 'h': return value * 60
    case 'd': return value * 1440
    case 'w': return value * 10080
    default: return value
  }
}

export function getSessionColor(session: string): string {
  const colors: Record<string, string> = {
    SYDNEY: '#00D4FF',
    TOKYO: '#2ED573',
    LONDON: '#FFD700',
    NEW_YORK: '#FF6B6B',
    CLOSED: '#8892B0',
  }
  return colors[session] || '#8892B0'
}

export function getTrendColor(trend: string): string {
  const colors: Record<string, string> = {
    BULLISH: '#2ED573',
    BEARISH: '#FF4757',
    NEUTRAL: '#8892B0',
    RANGING: '#FFA502',
  }
  return colors[trend] || '#8892B0'
}

export function getImpactColor(impact: string): string {
  const colors: Record<string, string> = {
    LOW: '#8892B0',
    MEDIUM: '#FFA502',
    HIGH: '#FF4757',
  }
  return colors[impact] || '#8892B0'
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: '#FFA502',
    FILLED: '#2ED573',
    PARTIALLY_FILLED: '#00D4FF',
    CANCELLED: '#8892B0',
    REJECTED: '#FF4757',
    EXPIRED: '#8892B0',
    OPEN: '#00D4FF',
    CLOSED: '#2ED573',
    ACTIVE: '#00D4FF',
    INACTIVE: '#8892B0',
  }
  return colors[status] || '#8892B0'
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function retry<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> {
  return fn().catch(err => {
    if (retries <= 0) throw err
    return sleep(delay).then(() => retry(fn, retries - 1, delay * 2))
  })
}

export function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export function isValidSymbol(symbol: string): boolean {
  const validSymbols = ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD', 'XAUUSD']
  return validSymbols.includes(symbol.toUpperCase())
}

export function getSymbolName(symbol: string): string {
  const names: Record<string, string> = {
    EURUSD: 'EUR/USD',
    GBPUSD: 'GBP/USD',
    USDJPY: 'USD/JPY',
    AUDUSD: 'AUD/USD',
    USDCAD: 'USD/CAD',
    USDCHF: 'USD/CHF',
    NZDUSD: 'NZD/USD',
    XAUUSD: 'XAU/USD',
  }
  return names[symbol.toUpperCase()] || symbol
}

export function getBaseQuote(symbol: string): { base: string; quote: string } | null {
  const pairs: Record<string, { base: string; quote: string }> = {
    EURUSD: { base: 'EUR', quote: 'USD' },
    GBPUSD: { base: 'GBP', quote: 'USD' },
    USDJPY: { base: 'USD', quote: 'JPY' },
    AUDUSD: { base: 'AUD', quote: 'USD' },
    USDCAD: { base: 'USD', quote: 'CAD' },
    USDCHF: { base: 'USD', quote: 'CHF' },
    NZDUSD: { base: 'NZD', quote: 'USD' },
    XAUUSD: { base: 'XAU', quote: 'USD' },
  }
  return pairs[symbol.toUpperCase()] || null
}