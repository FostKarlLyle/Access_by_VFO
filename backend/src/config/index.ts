import dotenv from 'dotenv'
dotenv.config()

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'vfo',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    dialect: 'postgres' as const,
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'vfo-super-secret-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },

  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },

  marketData: {
    provider: process.env.MARKET_DATA_PROVIDER || 'demo',
    apiKey: process.env.MARKET_DATA_API_KEY || '',
    baseUrl: process.env.MARKET_DATA_BASE_URL || 'https://api.example.com',
    wsUrl: process.env.MARKET_DATA_WS_URL || 'wss://ws.example.com',
  },

  news: {
    apiKey: process.env.NEWS_API_KEY || '',
    baseUrl: process.env.NEWS_BASE_URL || 'https://newsapi.example.com',
  },

  ai: {
    apiKey: process.env.AI_API_KEY || '',
    baseUrl: process.env.AI_BASE_URL || 'https://api.openai.com/v1',
    model: process.env.AI_MODEL || 'gpt-4',
  },

  broker: {
    apiKey: process.env.BROKER_API_KEY || '',
    apiSecret: process.env.BROKER_API_SECRET || '',
    baseUrl: process.env.BROKER_BASE_URL || 'https://api.broker.example.com',
    wsUrl: process.env.BROKER_WS_URL || 'wss://ws.broker.example.com',
  },

  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/vfo.log',
  },

  demoMode: process.env.DEMO_MODE === 'true' || true,
}