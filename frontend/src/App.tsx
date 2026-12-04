import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { OfficeProvider } from '@stores/officeStore'
import { EmployeeProvider } from '@stores/employeeStore'
import { TradingProvider } from '@stores/tradingStore'
import { UIProvider } from '@stores/uiStore'
import Layout from '@components/layout/Layout'
import Dashboard from '@pages/Dashboard'
import Office3D from '@pages/Office3D'
import MarketOverview from '@pages/MarketOverview'
import TechnicalAnalysis from '@pages/TechnicalAnalysis'
import FundamentalAnalysis from '@pages/FundamentalAnalysis'
import TradingTerminal from '@pages/TradingTerminal'
import RiskManagement from '@pages/RiskManagement'
import Portfolio from '@pages/Portfolio'
import Settings from '@pages/Settings'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <OfficeProvider>
          <EmployeeProvider>
            <TradingProvider>
              <UIProvider>
                <Routes>
                  <Route path="/" element={<Layout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="office" element={<Office3D />} />
                    <Route path="market" element={<MarketOverview />} />
                    <Route path="technical" element={<TechnicalAnalysis />} />
                    <Route path="fundamental" element={<FundamentalAnalysis />} />
                    <Route path="trading" element={<TradingTerminal />} />
                    <Route path="risk" element={<RiskManagement />} />
                    <Route path="portfolio" element={<Portfolio />} />
                    <Route path="settings" element={<Settings />} />
                  </Route>
                </Routes>
              </UIProvider>
            </TradingProvider>
          </EmployeeProvider>
        </OfficeProvider>
        <ReactQueryDevtools initialIsOpen={false} />
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App