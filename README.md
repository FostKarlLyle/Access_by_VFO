# VFO - Virtual Forex Office

A 3D AI-powered Forex Trading Command Center with virtual employees, real-time market analysis, and trading execution capabilities.

## 🏗️ Architecture

```
VFO/
├── frontend/          # React + TypeScript + Three.js + Vite
├── backend/           # Node.js + Express + PostgreSQL + Socket.IO
├── shared/            # Shared TypeScript types
├── database/          # SQL migrations and seeds
└── docker-compose.yml # Full stack orchestration
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Docker & Docker Compose (optional)

### Using Docker Compose (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Setup

#### Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your configuration
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 📁 Project Structure

### Frontend (`/frontend`)
```
src/
├── components/
│   ├── 3d/              # Three.js components (OfficeCanvas, EmployeeCharacters, etc.)
│   ├── charts/          # Trading charts (CandlestickChart, IndicatorPanel)
│   ├── employee/        # Employee UI components
│   ├── layout/          # Layout components (Sidebar, Header, Panels)
│   ├── trading/         # Trading UI components
│   └── ui/              # Reusable UI components
├── pages/               # Page components (Dashboard, Office3D, TradingTerminal, etc.)
├── stores/              # Zustand state management
├── services/            # API services
├── hooks/               # Custom React hooks
├── types/               # TypeScript types
├── utils/               # Utility functions
└── constants/           # Application constants
```

### Backend (`/backend`)
```
src/
├── config/              # Configuration
├── controllers/         # Request handlers
├── middleware/          # Express middleware
├── models/              # Sequelize models
├── routes/              # API routes
├── services/            # Business logic
├── utils/               # Utilities
├── database/            # Database connection & migrations
└── index.ts             # Entry point
```

## 🎯 Features

### 3D Virtual Office
- 11 interconnected rooms (Lobby, CEO Office, Trading Floor, Analysis Rooms, etc.)
- Real-time employee avatars with procedural animations
- Interactive objects (trading terminals, monitors, whiteboards)
- Smooth camera transitions between rooms

### AI Employee System
- 13 specialized roles (CEO, Analysts, Researchers, Risk Manager, Traders, Data Scientists)
- Task assignment and tracking
- Inter-employee communication
- Meeting system with recording

### Trading Features
- Real-time market data (8 major pairs + Gold)
- Technical analysis with 6+ indicators
- Fundamental analysis (calendar, rates, news)
- Risk management with pre-trade validation
- Paper trading and AI-assisted modes

### Dashboard & Analytics
- Real-time equity curve
- Performance metrics (Win Rate, Profit Factor, Expectancy)
- Monthly/Pair/Strategy breakdowns
- Trade history with filtering

## 🔧 Development

### Frontend Commands
```bash
cd frontend
npm run dev          # Start dev server
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Backend Commands
```bash
cd backend
npm run dev          # Start with hot reload
npm run build        # Compile TypeScript
npm run start        # Run compiled JS
npm run db:migrate   # Run migrations
npm run db:seed      # Seed database
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/profile` - Get profile

### Market Data
- `GET /api/market/pairs` - All pairs
- `GET /api/market/pairs/:symbol` - Single pair
- `GET /api/market/candles/:symbol` - Candlestick data
- `GET /api/market/tick/:symbol` - Real-time tick

### Trading
- `GET /api/trading/accounts` - List accounts
- `GET /api/trading/accounts/:id/positions` - Open positions
- `GET /api/trading/accounts/:id/orders` - Orders
- `POST /api/trading/accounts/:id/orders` - Create order
- `POST /api/trading/accounts/:id/positions/:id/close` - Close position

### Analysis
- `GET /analysis/reports` - Analysis reports
- `POST /analysis/reports` - Create report
- `GET /analysis/calendar` - Economic calendar
- `GET /analysis/news` - Market news

### Risk Management
- `GET /risk/settings` - Risk settings
- `PUT /risk/settings` - Update settings
- `POST /risk/validate` - Validate order
- `GET /risk/metrics/:accountId` - Risk metrics

## 🎨 Customization

### Graphics Quality
Three presets available:
- **Low**: No shadows, minimal effects
- **Medium**: Basic shadows, post-processing
- **High**: Full shadows, bloom, high DPI

### Themes
- Dark (default)
- Light
- System preference

## 🔐 Security

- JWT authentication with refresh tokens
- Role-based access control (Owner, Admin, Manager, Viewer)
- API key encryption
- Input validation with Zod
- Rate limiting (configure in production)

## 📦 Deployment

### Production Build
```bash
# Frontend
cd frontend && npm run build

# Backend
cd backend && npm run build && npm start
```

### Environment Variables
See `.env.example` for all configuration options.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open Pull Request

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

- Check existing issues
- Create new issue with details
- Join Discord community (link in repo)

---

**VFO** - Virtual Forex Office  
*Building the future of algorithmic trading*