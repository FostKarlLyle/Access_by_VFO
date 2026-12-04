export type EmployeeRole = 
  | 'CEO'
  | 'MARKET_ANALYST'
  | 'TECHNICAL_ANALYST'
  | 'FUNDAMENTAL_ANALYST'
  | 'NEWS_RESEARCHER'
  | 'RISK_MANAGER'
  | 'TRADER'
  | 'DATA_SCIENTIST'

export type EmployeeStatus = 
  | 'IDLE'
  | 'WORKING'
  | 'ANALYZING'
  | 'RESEARCHING'
  | 'REPORTING'
  | 'IN_MEETING'
  | 'OFFLINE'

export type Department = 
  | 'EXECUTIVE'
  | 'MARKET_ANALYSIS'
  | 'TECHNICAL_ANALYSIS'
  | 'FUNDAMENTAL_ANALYSIS'
  | 'NEWS_RESEARCH'
  | 'RISK_MANAGEMENT'
  | 'TRADING'
  | 'DATA_SCIENCE'

export type RoomType = 
  | 'LOBBY'
  | 'CEO_OFFICE'
  | 'TRADING_FLOOR'
  | 'MARKET_ANALYSIS_ROOM'
  | 'FUNDAMENTAL_ANALYSIS_ROOM'
  | 'TECHNICAL_ANALYSIS_ROOM'
  | 'RISK_MANAGEMENT_ROOM'
  | 'RESEARCH_DEVELOPMENT_ROOM'
  | 'NEWS_MONITORING_ROOM'
  | 'MEETING_ROOM'
  | 'SERVER_ROOM'

export interface Employee {
  id: string
  name: string
  avatar: string
  role: EmployeeRole
  department: Department
  roomId: string
  description: string
  skills: string[]
  status: EmployeeStatus
  currentTask?: Task
  taskHistory: Task[]
  performance: EmployeePerformance
  position: [number, number, number]
  rotation: [number, number, number]
  animationState: AnimationState
}

export interface EmployeePerformance {
  tasksCompleted: number
  accuracyRate: number
  avgCompletionTime: number
  lastActive: Date
}

export interface Task {
  id: string
  title: string
  description: string
  assignedTo: string
  assignedBy: string
  department: Department
  status: TaskStatus
  priority: TaskPriority
  createdAt: Date
  startedAt?: Date
  completedAt?: Date
  result?: TaskResult
  dependencies: string[]
}

export type TaskStatus = 
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'REVIEW'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'

export type TaskPriority = 
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'CRITICAL'

export interface TaskResult {
  success: boolean
  data: Record<string, unknown>
  summary: string
  confidence?: number
  recommendations?: string[]
}

export type AnimationState = 
  | 'IDLE'
  | 'WORKING'
  | 'TYPING'
  | 'WALKING'
  | 'STANDING'
  | 'INTERACTING'
  | 'MEETING'

export interface Room {
  id: string
  type: RoomType
  name: string
  description: string
  position: [number, number, number]
  rotation: [number, number, number]
  dimensions: [number, number, number]
  employees: string[]
  objects: RoomObject[]
  cameraPosition: [number, number, number]
  cameraTarget: [number, number, number]
}

export interface RoomObject {
  id: string
  type: string
  name: string
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  interactable: boolean
  interactionType: InteractionType
  metadata: Record<string, unknown>
}

export type InteractionType = 
  | 'TRADING_TERMINAL'
  | 'MARKET_MONITOR'
  | 'ANALYSIS_DESK'
  | 'FUNDAMENTAL_MONITOR'
  | 'RISK_MANAGEMENT_DESK'
  | 'NEWS_MONITOR'
  | 'CEO_DESK'
  | 'EMPLOYEE_DESK'
  | 'MEETING_ROOM'
  | 'PORTFOLIO_SCREEN'
  | 'NONE'

export interface CompanyMetrics {
  accountBalance: number
  equity: number
  availableMargin: number
  usedMargin: number
  floatingPL: number
  realizedPL: number
  dailyPL: number
  monthlyPL: number
  totalOpenPositions: number
  winRate: number
  totalVolume: number
  maxDrawdown: number
  currentSession: MarketSession
  lastUpdated: Date
}

export type MarketSession = 
  | 'SYDNEY'
  | 'TOKYO'
  | 'LONDON'
  | 'NEW_YORK'
  | 'CLOSED'

export interface ForexPair {
  symbol: string
  name: string
  baseCurrency: string
  quoteCurrency: string
  bid: number
  ask: number
  spread: number
  change: number
  changePercent: number
  high24h: number
  low24h: number
  timestamp: Date
  session: MarketSession
  status: MarketStatus
}

export type MarketStatus = 
  | 'OPEN'
  | 'CLOSED'
  | 'PRE_MARKET'
  | 'POST_MARKET'

export type Timeframe = 
  | 'M1'
  | 'M5'
  | 'M15'
  | 'M30'
  | 'H1'
  | 'H4'
  | 'D1'
  | 'W1'

export interface CandlestickData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

export interface TechnicalIndicators {
  ma?: MovingAverageData
  ema?: MovingAverageData
  rsi?: RSIData
  macd?: MACDData
  bollinger?: BollingerBandsData
  fibonacci?: FibonacciData
  supportResistance?: SupportResistanceData
}

export interface MovingAverageData {
  period: number
  values: { time: number; value: number }[]
}

export interface RSIData {
  period: number
  values: { time: number; value: number }[]
}

export interface MACDData {
  fastPeriod: number
  slowPeriod: number
  signalPeriod: number
  macd: { time: number; value: number }[]
  signal: { time: number; value: number }[]
  histogram: { time: number; value: number }[]
}

export interface BollingerBandsData {
  period: number
  stdDev: number
  upper: { time: number; value: number }[]
  middle: { time: number; value: number }[]
  lower: { time: number; value: number }[]
}

export interface FibonacciData {
  high: number
  low: number
  levels: { level: number; price: number }[]
}

export interface SupportResistanceData {
  support: { price: number; strength: number; touches: number }[]
  resistance: { price: number; strength: number; touches: number }[]
}

export interface AnalysisReport {
  id: string
  pair: string
  timeframe: Timeframe
  currentPrice: number
  trend: TrendDirection
  marketStructure: MarketStructure
  entryZone: PriceZone
  stopLoss: number
  takeProfit: number
  riskRewardRatio: number
  explanation: string
  confidenceScore: number
  invalidatingConditions: string[]
  createdAt: Date
  createdBy: string
  type: AnalysisType
}

export type TrendDirection = 
  | 'BULLISH'
  | 'BEARISH'
  | 'NEUTRAL'
  | 'RANGING'

export type MarketStructure = 
  | 'TRENDING_UP'
  | 'TRENDING_DOWN'
  | 'RANGING'
  | 'BREAKOUT'
  | 'REVERSAL'
  | 'CONSOLIDATION'

export interface PriceZone {
  min: number
  max: number
  optimal: number
}

export type AnalysisType = 
  | 'TECHNICAL'
  | 'FUNDAMENTAL'
  | 'COMBINED'
  | 'AI_GENERATED'

export interface EconomicEvent {
  id: string
  title: string
  country: string
  currency: string
  impact: ImpactLevel
  actual?: number
  forecast?: number
  previous?: number
  date: Date
  description: string
}

export type ImpactLevel = 
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'

export interface InterestRate {
  currency: string
  rate: number
  lastChanged: Date
  nextMeeting: Date
  centralBank: string
}

export interface NewsItem {
  id: string
  title: string
  source: string
  url: string
  publishedAt: Date
  currencies: string[]
  impact: ImpactLevel
  sentiment: Sentiment
  summary: string
}

export type Sentiment = 
  | 'POSITIVE'
  | 'NEGATIVE'
  | 'NEUTRAL'

export interface TradingAccount {
  id: string
  name: string
  type: AccountType
  broker: string
  balance: number
  equity: number
  margin: number
  freeMargin: number
  marginLevel: number
  leverage: number
  currency: string
  isDemo: boolean
  server: string
  login: number
}

export type AccountType = 
  | 'STANDARD'
  | 'ECN'
  | 'PRO'
  | 'CENT'

export interface Order {
  id: string
  accountId: string
  symbol: string
  type: OrderType
  side: OrderSide
  volume: number
  price?: number
  stopLoss?: number
  takeProfit?: number
  magicNumber: number
  comment: string
  status: OrderStatus
  createdAt: Date
  filledAt?: Date
  filledPrice?: number
  commission: number
  swap: number
  profit: number
}

export type OrderType = 
  | 'MARKET'
  | 'LIMIT'
  | 'STOP'
  | 'STOP_LIMIT'

export type OrderSide = 
  | 'BUY'
  | 'SELL'

export type OrderStatus = 
  | 'PENDING'
  | 'FILLED'
  | 'PARTIALLY_FILLED'
  | 'CANCELLED'
  | 'REJECTED'
  | 'EXPIRED'

export interface Position {
  id: string
  accountId: string
  symbol: string
  side: PositionSide
  volume: number
  openPrice: number
  currentPrice: number
  stopLoss?: number
  takeProfit?: number
  unrealizedPL: number
  realizedPL: number
  commission: number
  swap: number
  openedAt: Date
  margin: number
}

export type PositionSide = 
  | 'LONG'
  | 'SHORT'

export interface RiskSettings {
  riskPerTrade: number
  maxDailyLoss: number
  maxDrawdown: number
  maxOpenPositions: number
  maxLeverage: number
  defaultStopLoss: number
  defaultTakeProfit: number
  minRiskReward: number
  allowedPairs: string[]
  blockedPairs: string[]
  tradingHours: TradingHours
}

export interface TradingHours {
  enabled: boolean
  start: string
  end: string
  timezone: string
  excludeWeekends: boolean
}

export interface TradingStrategy {
  id: string
  name: string
  description: string
  type: StrategyType
  parameters: Record<string, unknown>
  performance: StrategyPerformance
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export type StrategyType = 
  | 'TREND_FOLLOWING'
  | 'MEAN_REVERSION'
  | 'BREAKOUT'
  | 'SCALPING'
  | 'SWING'
  | 'POSITION'
  | 'ARBITRAGE'
  | 'AI_DRIVEN'

export interface StrategyPerformance {
  totalTrades: number
  winRate: number
  profitFactor: number
  expectancy: number
  maxDrawdown: number
  sharpeRatio: number
  avgWin: number
  avgLoss: number
  bestTrade: number
  worstTrade: number
}

export interface TradeHistory {
  id: string
  accountId: string
  symbol: string
  side: PositionSide
  volume: number
  openPrice: number
  closePrice: number
  openTime: Date
  closeTime: Date
  profit: number
  commission: number
  swap: number
  strategyId?: string
  tags: string[]
}

export interface AIConversation {
  id: string
  participantIds: string[]
  messages: AIMessage[]
  createdAt: Date
  updatedAt: Date
  type: ConversationType
}

export type ConversationType = 
  | 'DIRECT'
  | 'GROUP'
  | 'MEETING'
  | 'TASK_DISCUSSION'

export interface AIMessage {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  senderRole: EmployeeRole
  content: string
  type: MessageType
  metadata?: Record<string, unknown>
  timestamp: Date
  readBy: string[]
}

export type MessageType = 
  | 'TEXT'
  | 'TASK_ASSIGNMENT'
  | 'TASK_RESULT'
  | 'REPORT'
  | 'ALERT'
  | 'SYSTEM'

export interface Meeting {
  id: string
  title: string
  description: string
  organizerId: string
  participantIds: string[]
  roomId: string
  scheduledAt: Date
  startedAt?: Date
  endedAt?: Date
  status: MeetingStatus
  agenda: MeetingAgendaItem[]
  minutes?: string
  recording?: string
}

export type MeetingStatus = 
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'

export interface MeetingAgendaItem {
  id: string
  title: string
  presenterId: string
  duration: number
  order: number
  completed: boolean
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: NotificationType
  priority: NotificationPriority
  read: boolean
  actionUrl?: string
  createdAt: Date
}

export type NotificationType = 
  | 'INFO'
  | 'WARNING'
  | 'ERROR'
  | 'SUCCESS'
  | 'TRADE_ALERT'
  | 'NEWS_ALERT'
  | 'RISK_ALERT'
  | 'MEETING_INVITE'
  | 'TASK_ASSIGNED'
  | 'TASK_COMPLETED'
  | 'REPORT_READY'

export type NotificationPriority = 
  | 'LOW'
  | 'NORMAL'
  | 'HIGH'
  | 'URGENT'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatar: string
  preferences: UserPreferences
  createdAt: Date
  lastLogin: Date
}

export type UserRole = 
  | 'OWNER'
  | 'ADMIN'
  | 'MANAGER'
  | 'VIEWER'

export interface UserPreferences {
  theme: 'dark' | 'light' | 'system'
  language: string
  timezone: string
  notifications: NotificationPreferences
  graphicsQuality: GraphicsQuality
  autoRefresh: boolean
  refreshInterval: number
}

export type GraphicsQuality = 
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'

export interface NotificationPreferences {
  email: boolean
  push: boolean
  inApp: boolean
  tradeAlerts: boolean
  newsAlerts: boolean
  riskAlerts: boolean
  meetingInvites: boolean
  taskUpdates: boolean
  reportReady: boolean
}

export interface WebSocketMessage {
  type: string
  payload: unknown
  timestamp: Date
}

export interface APIResponse<T> {
  success: boolean
  data?: T
  error?: APIError
  meta?: ResponseMeta
}

export interface APIError {
  code: string
  message: string
  details?: Record<string, unknown>
}

export interface ResponseMeta {
  page?: number
  limit?: number
  total?: number
  hasMore?: boolean
}

export interface PaginatedResponse<T> {
  items: T[]
  page: number
  limit: number
  total: number
  hasMore: boolean
}