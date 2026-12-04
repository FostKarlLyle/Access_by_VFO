import { sequelize } from './connection'
import { models } from './connection'
import bcrypt from 'bcryptjs'

async function seed() {
  try {
    console.log('Seeding database...')

    // Create default user (Owner)
    const passwordHash = await bcrypt.hash('vfo123456', 12)
    const [user] = await models.User.findOrCreate({
      where: { email: 'owner@vfo.com' },
      defaults: {
        email: 'owner@vfo.com',
        passwordHash,
        name: 'VFO Owner',
        role: 'OWNER',
        avatar: '',
        preferences: {
          theme: 'dark',
          language: 'en',
          timezone: 'WIB',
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
          graphicsQuality: 'HIGH',
          autoRefresh: true,
          refreshInterval: 5000,
        },
      },
    })
    console.log('Created user:', user.email)

    // Create departments
    const departments = [
      { name: 'Executive', code: 'EXEC', description: 'Company leadership and strategic decision making', color: '#FFD700' },
      { name: 'Market Analysis', code: 'MKT', description: 'Monitor currency pairs, identify trends and trading opportunities', color: '#00D4FF' },
      { name: 'Technical Analysis', code: 'TECH', description: 'Chart patterns, indicators, and price action analysis', color: '#2ED573' },
      { name: 'Fundamental Analysis', code: 'FUND', description: 'Economic indicators, central bank policies, and macro analysis', color: '#FF6B6B' },
      { name: 'News Research', code: 'NEWS', description: 'Economic calendar, breaking news, and market sentiment', color: '#A855F7' },
      { name: 'Risk Management', code: 'RISK', description: 'Position sizing, drawdown control, and risk validation', color: '#FF4757' },
      { name: 'Trading Operations', code: 'TRADE', description: 'Order execution, position management, and trade monitoring', color: '#FFA502' },
      { name: 'Data Science', code: 'DATA', description: 'Backtesting, strategy optimization, and performance analytics', color: '#00CED1' },
    ]

    const deptMap = new Map<string, any>()
    for (const dept of departments) {
      const [d] = await models.Department.findOrCreate({
        where: { code: dept.code },
        defaults: dept,
      })
      deptMap.set(dept.code, d)
      console.log('Created department:', d.name)
    }

    // Create employees
    const employees = [
      { name: 'Alexander Sterling', role: 'CEO', department: 'EXEC', room: 'ceo-office', position: [25, 0.5, 22], rotation: [0, -Math.PI/2, 0] },
      { name: 'Sarah Chen', role: 'MARKET_ANALYST', department: 'MKT', room: 'market-analysis-room', position: [-8, 0.5, -25], rotation: [0, Math.PI, 0] },
      { name: 'Marcus Johnson', role: 'MARKET_ANALYST', department: 'MKT', room: 'market-analysis-room', position: [8, 0.5, -25], rotation: [0, Math.PI, 0] },
      { name: 'Elena Rodriguez', role: 'TECHNICAL_ANALYST', department: 'TECH', room: 'technical-analysis-room', position: [20, 0.5, -30], rotation: [0, -Math.PI/4, 0] },
      { name: 'David Park', role: 'TECHNICAL_ANALYST', department: 'TECH', room: 'technical-analysis-room', position: [30, 0.5, -20], rotation: [0, -Math.PI/4, 0] },
      { name: 'Dr. James Wilson', role: 'FUNDAMENTAL_ANALYST', department: 'FUND', room: 'fundamental-analysis-room', position: [-25, 0.5, -25], rotation: [0, Math.PI/4, 0] },
      { name: 'Lisa Thompson', role: 'NEWS_RESEARCHER', department: 'NEWS', room: 'news-monitoring-room', position: [-8, 0.5, 25], rotation: [0, Math.PI/2, 0] },
      { name: 'Kevin O\'Connor', role: 'NEWS_RESEARCHER', department: 'NEWS', room: 'news-monitoring-room', position: [8, 0.5, 25], rotation: [0, Math.PI/2, 0] },
      { name: 'Patricia Davis', role: 'RISK_MANAGER', department: 'RISK', room: 'risk-management-room', position: [-25, 0.5, 25], rotation: [0, Math.PI/2, 0] },
      { name: 'Michael Chang', role: 'TRADER', department: 'TRADE', room: 'trading-floor', position: [-25, 0.5, -8], rotation: [0, 0, 0] },
      { name: 'Amanda Foster', role: 'TRADER', department: 'TRADE', room: 'trading-floor', position: [-25, 0.5, 8], rotation: [0, 0, 0] },
      { name: 'Dr. Rajesh Kumar', role: 'DATA_SCIENTIST', department: 'DATA', room: 'research-development-room', position: [20, 0.5, 30], rotation: [0, -3*Math.PI/4, 0] },
      { name: 'Dr. Yuki Tanaka', role: 'DATA_SCIENTIST', department: 'DATA', room: 'research-development-room', position: [30, 0.5, 20], rotation: [0, -3*Math.PI/4, 0] },
    ]

    for (const emp of employees) {
      const dept = deptMap.get(emp.department)
      if (!dept) continue

      const [e] = await models.Employee.findOrCreate({
        where: { name: emp.name },
        defaults: {
          userId: user.id,
          name: emp.name,
          avatar: '',
          role: emp.role as any,
          departmentId: dept.id,
          roomId: emp.room,
          description: `${emp.role} in ${dept.name}`,
          skills: [],
          status: 'IDLE',
          position: emp.position,
          rotation: emp.rotation,
          animationState: 'IDLE',
          performance: {
            tasksCompleted: 0,
            accuracyRate: 0,
            avgCompletionTime: 0,
            lastActive: new Date(),
          },
        },
      })
      console.log('Created employee:', e.name)
    }

    // Create demo trading account
    const [account] = await models.TradingAccount.findOrCreate({
      where: { login: 12345678 },
      defaults: {
        userId: user.id,
        name: 'VFO Demo Account',
        type: 'STANDARD',
        broker: 'VFO Demo Broker',
        login: 12345678,
        server: 'VFO-Demo',
        password: 'demo123',
        balance: 100000,
        equity: 100000,
        margin: 0,
        freeMargin: 100000,
        marginLevel: 0,
        leverage: 100,
        currency: 'USD',
        isDemo: true,
        isActive: true,
      },
    })
    console.log('Created demo account:', account.name)

    // Create risk settings
    await models.RiskSettings.findOrCreate({
      where: { userId: user.id },
      defaults: {
        userId: user.id,
        riskPerTrade: 1.0,
        maxDailyLoss: 5.0,
        maxDrawdown: 10.0,
        maxOpenPositions: 5,
        maxLeverage: 100,
        defaultStopLoss: 20,
        defaultTakeProfit: 40,
        minRiskReward: 1.5,
        allowedPairs: ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD', 'XAUUSD'],
        blockedPairs: [],
        tradingHours: {
          enabled: true,
          start: '00:00',
          end: '23:59',
          timezone: 'WIB',
          excludeWeekends: true,
        },
      },
    })
    console.log('Created risk settings')

    // Create demo strategies
    const strategies = [
      {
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
      },
      {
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
      },
    ]

    for (const strat of strategies) {
      await models.TradingStrategy.findOrCreate({
        where: { name: strat.name },
        defaults: strat,
      })
    }
    console.log('Created demo strategies')

    console.log('Seeding completed successfully!')
    process.exit(0)
  } catch (error) {
    console.error('Seeding failed:', error)
    process.exit(1)
  }
}

seed()