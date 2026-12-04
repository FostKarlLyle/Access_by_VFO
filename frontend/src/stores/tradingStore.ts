import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { 
  ForexPair, 
  TradingAccount, 
  Order, 
  Position, 
  RiskSettings, 
  TradingStrategy,
  TradeHistory,
  AnalysisReport,
  EconomicEvent,
  NewsItem,
  InterestRate,
  CandlestickData,
  TechnicalIndicators,
  Timeframe,
} from '@types'
import { FOREX_PAIRS, DEFAULT_RISK_SETTINGS, TIMEFRAMES } from '@constants'

interface TradingState {
  forexPairs: ForexPair[]
  selectedPair: string
  selectedTimeframe: Timeframe
  accounts: TradingAccount[]
  selectedAccount: string | null
  orders: Order[]
  positions: Position[]
  riskSettings: RiskSettings
  strategies: TradingStrategy[]
  tradeHistory: TradeHistory[]
  analysisReports: AnalysisReport[]
  economicCalendar: EconomicEvent[]
  news: NewsItem[]
  interestRates: InterestRate[]
  candlestickData: Map<string, Map<Timeframe, CandlestickData[]>>
  technicalIndicators: Map<string, Map<Timeframe, TechnicalIndicators>>
  
  isLoadingPairs: boolean
  isLoadingAccount: boolean
  isLoadingPositions: boolean
  isLoadingHistory: boolean
  isExecutingOrder: boolean
  
  setForexPairs: (pairs: ForexPair[]) => void
  updateForexPair: (symbol: string, data: Partial<ForexPair>) => void
  setSelectedPair: (symbol: string) => void
  setSelectedTimeframe: (timeframe: Timeframe) => void
  setAccounts: (accounts: TradingAccount[]) => void
  setSelectedAccount: (accountId: string | null) => void
  updateAccount: (accountId: string, data: Partial<TradingAccount>) => void
  setOrders: (orders: Order[]) => void
  addOrder: (order: Order) => void
  updateOrder: (orderId: string, data: Partial<Order>) => void
  setPositions: (positions: Position[]) => void
  updatePosition: (positionId: string, data: Partial<Position>) => void
  closePosition: (positionId: string) => void
  setRiskSettings: (settings: Partial<RiskSettings>) => void
  setStrategies: (strategies: TradingStrategy[]) => void
  addStrategy: (strategy: TradingStrategy) => void
  updateStrategy: (strategyId: string, data: Partial<TradingStrategy>) => void
  setTradeHistory: (history: TradeHistory[]) => void
  addTradeHistory: (trade: TradeHistory) => void
  setAnalysisReports: (reports: AnalysisReport[]) => void
  addAnalysisReport: (report: AnalysisReport) => void
  setEconomicCalendar: (events: EconomicEvent[]) => void
  setNews: (news: NewsItem[]) => void
  addNews: (news: NewsItem) => void
  setInterestRates: (rates: InterestRate[]) => void
  setCandlestickData: (symbol: string, timeframe: Timeframe, data: CandlestickData[]) => void
  getCandlestickData: (symbol: string, timeframe: Timeframe) => CandlestickData[] | undefined
  setTechnicalIndicators: (symbol: string, timeframe: Timeframe, indicators: TechnicalIndicators) => void
  getTechnicalIndicators: (symbol: string, timeframe: Timeframe) => TechnicalIndicators | undefined
  setLoadingPairs: (loading: boolean) => void
  setLoadingAccount: (loading: boolean) => void
  setLoadingPositions: (loading: boolean) => void
  setLoadingHistory: (loading: boolean) => void
  setExecutingOrder: (executing: boolean) => void
  initializeDemoData: () => void
}

const generateDemoPairs = (): ForexPair[] => {
  const basePrices: Record<string, number> = {
    EURUSD: 1.0850,
    GBPUSD: 1.2650,
    USDJPY: 149.50,
    AUDUSD: 0.6550,
    USDCAD: 1.3650,
    USDCHF: 0.8950,
    NZDUSD: 0.6050,
    XAUUSD: 2045.00,
  }

  return FOREX_PAIRS.map(pair => {
    const base = basePrices[pair.symbol] || 1.0
    const change = (Math.random() - 0.5) * 0.01 * base
    const bid = base + change
    const spread = pair.symbol === 'XAUUSD' ? 0.3 : (pair.symbol === 'USDJPY' ? 0.002 : 0.0001)
    
    return {
      symbol: pair.symbol,
      name: pair.name,
      baseCurrency: pair.baseCurrency,
      quoteCurrency: pair.quoteCurrency,
      bid: Number(bid.toFixed(pair.symbol === 'USDJPY' || pair.symbol === 'XAUUSD' ? 2 : 5)),
      ask: Number((bid + spread).toFixed(pair.symbol === 'USDJPY' || pair.symbol === 'XAUUSD' ? 2 : 5)),
      spread,
      change: Number(change.toFixed(pair.symbol === 'USDJPY' || pair.symbol === 'XAUUSD' ? 2 : 5)),
      changePercent: Number(((change / base) * 100).toFixed(2)),
      high24h: Number((base * 1.01).toFixed(pair.symbol === 'USDJPY' || pair.symbol === 'XAUUSD' ? 2 : 5)),
      low24h: Number((base * 0.99).toFixed(pair.symbol === 'USDJPY' || pair.symbol === 'XAUUSD' ? 2 : 5)),
      timestamp: new Date(),
      session: 'LONDON',
      status: 'OPEN',
    }
  })
}

const generateDemoAccount = (): TradingAccount => ({
  id: 'demo-001',
  name: 'VFO Demo Account',
  type: 'STANDARD',
  broker: 'VFO Demo Broker',
  balance: 100000,
  equity: 100000,
  margin: 0,
  freeMargin: 100000,
  marginLevel: 0,
  leverage: 100,
  currency: 'USD',
  isDemo: true,
  server: 'VFO-Demo',
  login: 12345678,
})

const generateDemoStrategies = (): TradingStrategy[] => [
  {
    id: 'strat-001',
    name: 'Trend Following EUR/USD',
    description: 'EMA crossover strategy with RSI filter',
    type: 'TREND_FOLLOWING',
    parameters: { fastEMA: 9, slowEMA: 21, rsiPeriod: 14, rsiThreshold: 50 },
    performance: {
      totalTrades: 156,
      winRate: 58.3,
      profitFactor: 1.85,
      expectancy: 2.45,
      maxDrawdown: 8.2,
      sharpeRatio: 1.65,
      avgWin: 45.2,
      avgLoss: -28.7,
      bestTrade: 312.5,
      worstTrade: -145.8,
    },
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-11-20'),
  },
  {
    id: 'strat-002',
    name: 'Mean Reversion GBP/USD',
    description: 'Bollinger Bands mean reversion with volume confirmation',
    type: 'MEAN_REVERSION',
    parameters: { bbPeriod: 20, bbStdDev: 2, volumeThreshold: 1.5 },
    performance: {
      totalTrades: 89,
      winRate: 65.2,
      profitFactor: 1.42,
      expectancy: 1.87,
      maxDrawdown: 5.8,
      sharpeRatio: 1.34,
      avgWin: 32.1,
      avgLoss: -24.5,
      bestTrade: 187.3,
      worstTrade: -98.2,
    },
    isActive: true,
    createdAt: new Date('2024-03-10'),
    updatedAt: new Date('2024-11-18'),
  },
]

export const useTradingStore = create<TradingState>()(
  persist(
    (set, get) => ({
      forexPairs: [],
      selectedPair: 'EURUSD',
      selectedTimeframe: 'H1',
      accounts: [],
      selectedAccount: null,
      orders: [],
      positions: [],
      riskSettings: DEFAULT_RISK_SETTINGS,
      strategies: [],
      tradeHistory: [],
      analysisReports: [],
      economicCalendar: [],
      news: [],
      interestRates: [],
      candlestickData: new Map(),
      technicalIndicators: new Map(),
      
      isLoadingPairs: false,
      isLoadingAccount: false,
      isLoadingPositions: false,
      isLoadingHistory: false,
      isExecutingOrder: false,

      setForexPairs: (pairs) => set({ forexPairs: pairs }),

      updateForexPair: (symbol, data) => set((state) => ({
        forexPairs: state.forexPairs.map(p => 
          p.symbol === symbol ? { ...p, ...data, timestamp: new Date() } : p
        ),
      })),

      setSelectedPair: (symbol) => set({ selectedPair: symbol }),

      setSelectedTimeframe: (timeframe) => set({ selectedTimeframe: timeframe }),

      setAccounts: (accounts) => set({ accounts, selectedAccount: accounts[0]?.id || null }),

      setSelectedAccount: (accountId) => set({ selectedAccount: accountId }),

      updateAccount: (accountId, data) => set((state) => ({
        accounts: state.accounts.map(a => a.id === accountId ? { ...a, ...data } : a),
      })),

      setOrders: (orders) => set({ orders }),

      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),

      updateOrder: (orderId, data) => set((state) => ({
        orders: state.orders.map(o => o.id === orderId ? { ...o, ...data } : o),
      })),

      setPositions: (positions) => set({ positions }),

      updatePosition: (positionId, data) => set((state) => ({
        positions: state.positions.map(p => p.id === positionId ? { ...p, ...data } : p),
      })),

      closePosition: (positionId) => set((state) => ({
        positions: state.positions.filter(p => p.id !== positionId),
      })),

      setRiskSettings: (settings) => set((state) => ({
        riskSettings: { ...state.riskSettings, ...settings },
      })),

      setStrategies: (strategies) => set({ strategies }),

      addStrategy: (strategy) => set((state) => ({ strategies: [...state.strategies, strategy] })),

      updateStrategy: (strategyId, data) => set((state) => ({
        strategies: state.strategies.map(s => s.id === strategyId ? { ...s, ...data, updatedAt: new Date() } : s),
      })),

      setTradeHistory: (history) => set({ tradeHistory: history }),

      addTradeHistory: (trade) => set((state) => ({ tradeHistory: [trade, ...state.tradeHistory] })),

      setAnalysisReports: (reports) => set({ analysisReports: reports }),

      addAnalysisReport: (report) => set((state) => ({ analysisReports: [report, ...state.analysisReports] })),

      setEconomicCalendar: (events) => set({ economicCalendar: events }),

      setNews: (news) => set({ news }),

      addNews: (newsItem) => set((state) => ({ news: [newsItem, ...state.news].slice(0, 100) })),

      setInterestRates: (rates) => set({ interestRates: rates }),

      setCandlestickData: (symbol, timeframe, data) => set((state) => {
        const newMap = new Map(state.candlestickData)
        const symbolMap = new Map(newMap.get(symbol) || new Map())
        symbolMap.set(timeframe, data)
        newMap.set(symbol, symbolMap)
        return { candlestickData: newMap }
      }),

      getCandlestickData: (symbol, timeframe) => get().candlestickData.get(symbol)?.get(timeframe),

      setTechnicalIndicators: (symbol, timeframe, indicators) => set((state) => {
        const newMap = new Map(state.technicalIndicators)
        const symbolMap = new Map(newMap.get(symbol) || new Map())
        symbolMap.set(timeframe, indicators)
        newMap.set(symbol, symbolMap)
        return { technicalIndicators: newMap }
      }),

      getTechnicalIndicators: (symbol, timeframe) => get().technicalIndicators.get(symbol)?.get(timeframe),

      setLoadingPairs: (loading) => set({ isLoadingPairs: loading }),
      setLoadingAccount: (loading) => set({ isLoadingAccount: loading }),
      setLoadingPositions: (loading) => set({ isLoadingPositions: loading }),
      setLoadingHistory: (loading) => set({ isLoadingHistory: loading }),
      setExecutingOrder: (executing) => set({ isExecutingOrder: executing }),

      initializeDemoData: () => {
        const state = get()
        if (state.forexPairs.length === 0) {
          set({ forexPairs: generateDemoPairs() })
        }
        if (state.accounts.length === 0) {
          const account = generateDemoAccount()
          set({ accounts: [account], selectedAccount: account.id })
        }
        if (state.strategies.length === 0) {
          set({ strategies: generateDemoStrategies() })
        }
      },
    }),
    {
      name: 'vfo-trading-store',
      partialize: (state) => ({
        selectedPair: state.selectedPair,
        selectedTimeframe: state.selectedTimeframe,
        selectedAccount: state.selectedAccount,
        riskSettings: state.riskSettings,
        strategies: state.strategies,
      }),
    }
  )
)

export const useForexPairs = () => useTradingStore((state) => state.forexPairs)
export const useSelectedPair = () => useTradingStore((state) => state.selectedPair)
export const useSelectedTimeframe = () => useTradingStore((state) => state.selectedTimeframe)
export const useAccounts = () => useTradingStore((state) => state.accounts)
export const useSelectedAccount = () => useTradingStore((state) => state.selectedAccount)
export const usePositions = () => useTradingStore((state) => state.positions)
export const useOrders = () => useTradingStore((state) => state.orders)
export const useRiskSettings = () => useTradingStore((state) => state.riskSettings)
export const useStrategies = () => useTradingStore((state) => state.strategies)
export const useTradeHistory = () => useTradingStore((state) => state.tradeHistory)
export const useAnalysisReports = () => useTradingStore((state) => state.analysisReports)
export const useEconomicCalendar = () => useTradingStore((state) => state.economicCalendar)
export const useNews = () => useTradingStore((state) => state.news)