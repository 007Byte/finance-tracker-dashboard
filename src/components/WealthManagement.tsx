import { useState, useMemo } from 'react';
import { Card, Button, cn } from './ui/index.js';
import { PrivacyMask } from './ui/PrivacyMask.js';
import { useToast } from './ui/Toast.js';
import { TrendingUp, TrendingDown, Briefcase, ArrowRight, Plus, Activity, ChevronRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts';

const performanceData = [
  { month: 'Jan', value: 42000 },
  { month: 'Feb', value: 43500 },
  { month: 'Mar', value: 41200 },
  { month: 'Apr', value: 46800 },
  { month: 'May', value: 48900 },
  { month: 'Jun', value: 52100 },
  { month: 'Jul', value: 51000 },
  { month: 'Aug', value: 54200 },
  { month: 'Sep', value: 58500 },
  { month: 'Oct', value: 57200 },
  { month: 'Nov', value: 62400 },
  { month: 'Dec', value: 65758.89 },
];

interface MarketMover {
  symbol: string;
  name: string;
  change: number;
  price: number;
  isPositive: boolean;
  volume?: number;
}

interface Holding {
  symbol: string;
  name: string;
  category: string;
  assetClass?: string;
  shares?: number;
  value: number;
  cost_basis: number;
  gain_loss: number;
  gain_loss_pct: number;
}

// Expanded market movers (11 stocks)
const marketMovers: MarketMover[] = [
  { symbol: 'TSLA', name: 'Tesla', change: -3.43, price: 185.20, isPositive: false, volume: 125000000 },
  { symbol: 'AMZN', name: 'Amazon', change: 3.20, price: 145.12, isPositive: true, volume: 95000000 },
  { symbol: 'AAPL', name: 'Apple', change: 1.15, price: 178.45, isPositive: true, volume: 78000000 },
  { symbol: 'MSFT', name: 'Microsoft', change: 0.59, price: 390.11, isPositive: true, volume: 42000000 },
  { symbol: 'NVDA', name: 'NVIDIA', change: -1.24, price: 850.20, isPositive: false, volume: 38000000 },
  { symbol: 'GOOGL', name: 'Alphabet', change: 2.15, price: 140.85, isPositive: true, volume: 52000000 },
  { symbol: 'META', name: 'Meta Platforms', change: 4.32, price: 325.50, isPositive: true, volume: 65000000 },
  { symbol: 'NFLX', name: 'Netflix', change: -0.87, price: 212.65, isPositive: false, volume: 35000000 },
  { symbol: 'JPM', name: 'JPMorgan Chase', change: 1.85, price: 156.35, isPositive: true, volume: 28000000 },
  { symbol: 'XOM', name: 'Exxon Mobil', change: -2.45, price: 105.30, isPositive: false, volume: 55000000 },
  { symbol: 'PG', name: 'Procter & Gamble', change: 0.75, price: 165.20, isPositive: true, volume: 18000000 },
];

// Expanded holdings (15+ holdings across different asset types)
const holdings: Holding[] = [
  // Stocks
  { symbol: 'AAPL', name: 'Apple Inc.', category: 'Stock', assetClass: 'Stocks', shares: 50, value: 8922.50, cost_basis: 7500.00, gain_loss: 1422.50, gain_loss_pct: 18.97 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', category: 'Stock', assetClass: 'Stocks', shares: 25, value: 9752.75, cost_basis: 8250.00, gain_loss: 1502.75, gain_loss_pct: 18.22 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', category: 'Stock', assetClass: 'Stocks', shares: 40, value: 5804.80, cost_basis: 4800.00, gain_loss: 1004.80, gain_loss_pct: 20.93 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', category: 'Stock', assetClass: 'Stocks', shares: 15, value: 2112.75, cost_basis: 1800.00, gain_loss: 312.75, gain_loss_pct: 17.37 },
  { symbol: 'TSLA', name: 'Tesla Inc.', category: 'Stock', assetClass: 'Stocks', shares: 20, value: 3704.00, cost_basis: 4500.00, gain_loss: -796.00, gain_loss_pct: -17.69 },

  // ETFs
  { symbol: 'VOO', name: 'Vanguard S&P 500 ETF', category: 'ETF', assetClass: 'ETFs', shares: 100, value: 42850.00, cost_basis: 38500.00, gain_loss: 4350.00, gain_loss_pct: 11.30 },
  { symbol: 'VTI', name: 'Vanguard Total Stock Market ETF', category: 'ETF', assetClass: 'ETFs', shares: 80, value: 28560.00, cost_basis: 25000.00, gain_loss: 3560.00, gain_loss_pct: 14.24 },
  { symbol: 'AGG', name: 'iShares Core US Aggregate Bond ETF', category: 'Bond ETF', assetClass: 'Bonds', shares: 200, value: 22400.00, cost_basis: 22000.00, gain_loss: 400.00, gain_loss_pct: 1.82 },
  { symbol: 'VXUS', name: 'Vanguard Total Intl Stock ETF', category: 'ETF', assetClass: 'ETFs', shares: 120, value: 8640.00, cost_basis: 7800.00, gain_loss: 840.00, gain_loss_pct: 10.77 },

  // Bonds
  { symbol: 'BND', name: 'Vanguard Total Bond Market ETF', category: 'Bond', assetClass: 'Bonds', value: 15250.00, cost_basis: 15000.00, gain_loss: 250.00, gain_loss_pct: 1.67 },
  { symbol: 'GOVT', name: 'iShares US Treasury Bond ETF', category: 'Bond', assetClass: 'Bonds', value: 12480.00, cost_basis: 12300.00, gain_loss: 180.00, gain_loss_pct: 1.46 },

  // Crypto (read-only addresses)
  { symbol: 'BTC', name: 'Bitcoin', category: 'Crypto', assetClass: 'Crypto', value: 28500.00, cost_basis: 22000.00, gain_loss: 6500.00, gain_loss_pct: 29.55 },
  { symbol: 'ETH', name: 'Ethereum', category: 'Crypto', assetClass: 'Crypto', value: 18750.00, cost_basis: 15000.00, gain_loss: 3750.00, gain_loss_pct: 25.00 },

  // Real Estate / Alternative
  { symbol: 'REIT', name: 'Real Estate Investment Trust (Index)', category: 'Real Estate', assetClass: 'REIT', value: 9850.00, cost_basis: 9200.00, gain_loss: 650.00, gain_loss_pct: 7.07 },
];

const assetClassColorMap: Record<string, string> = {
  Stocks: 'bg-cyan-400',
  Bonds: 'bg-blue-500',
  ETFs: 'bg-indigo-500',
  Crypto: 'bg-purple-500',
  REIT: 'bg-amber-500',
};

export function WealthManagement() {
  const { addToast } = useToast();
  const [timeframe, setTimeframe] = useState('1Y');
  const [showAllMovers, setShowAllMovers] = useState(false);
  const [showAllHoldings, setShowAllHoldings] = useState(false);
  const [marketFilter, setMarketFilter] = useState<'active' | 'gainers' | 'losers'>('active');

  // Compute allocation percentages from actual holdings
  const allocation = useMemo(() => {
    const totalValue = holdings.reduce((sum, h) => sum + h.value, 0);
    const categoryTotals: Record<string, number> = {};

    holdings.forEach(h => {
      const cat = h.assetClass ?? h.category ?? 'Other';
      categoryTotals[cat] = (categoryTotals[cat] ?? 0) + h.value;
    });

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({
        name,
        percentage: totalValue > 0 ? Math.round((value / totalValue) * 100) : 0,
        amount: value,
        color: assetClassColorMap[name] ?? 'bg-slate-400',
      }))
      .sort((a, b) => b.percentage - a.percentage);
  }, []);

  const filteredPerformanceData = performanceData.slice(
    timeframe === '1M' ? -1 :
    timeframe === '3M' ? -3 :
    timeframe === '6M' ? -6 :
    timeframe === '1Y' ? -12 : 0
  );

  // Filter and sort market movers based on selected filter
  const getFilteredMarketMovers = () => {
    let filtered = [...marketMovers];

    if (marketFilter === 'gainers') {
      filtered = filtered.filter(m => m.isPositive).sort((a, b) => b.change - a.change);
    } else if (marketFilter === 'losers') {
      filtered = filtered.filter(m => !m.isPositive).sort((a, b) => a.change - b.change);
    } else {
      // 'active' - sort by volume
      filtered = filtered.sort((a, b) => (b.volume || 0) - (a.volume || 0));
    }

    return showAllMovers ? filtered : filtered.slice(0, 5);
  };

  const totalPortfolioValue = holdings.reduce((sum, h) => sum + h.value, 0);
  const totalCostBasis = holdings.reduce((sum, h) => sum + h.cost_basis, 0);
  const totalGainLoss = totalPortfolioValue - totalCostBasis;
  const totalGainLossPct = (totalGainLoss / totalCostBasis) * 100;

  const displayedMovers = getFilteredMarketMovers();
  const displayedHoldings = showAllHoldings ? holdings : holdings.slice(0, 8);

  const handleInvestNow = () => {
    addToast({
      type: 'info',
      title: 'Invest Now',
      description: 'Investment execution will be available when brokerage accounts are connected.',
    });
  };

  const handleManagePortfolio = (section: string) => {
    addToast({
      type: 'info',
      title: 'Manage Portfolio',
      description: 'Portfolio management will be available when accounts are connected via Plaid.',
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Wealth Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track your investment portfolio, market trends, and future potential.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={handleInvestNow}>
            Invest Now
          </Button>
        </div>
      </div>

      {/* Top Row: Key Metrics & Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Portfolio Value Card */}
        <Card className="flex flex-col justify-between bg-slate-900 dark:bg-[#121212] border-none text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Briefcase className="w-32 h-32" />
          </div>
          <div className="relative z-10">
            <div className="text-slate-400 text-sm font-medium mb-2">Total Portfolio Value</div>
            <div className="text-4xl font-bold mb-2"><PrivacyMask>${totalPortfolioValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</PrivacyMask></div>
            <div className="flex items-center text-sm">
              <span className="flex items-center text-emerald-400 font-medium bg-emerald-400/10 px-2 py-1 rounded-lg">
                <TrendingUp className="w-4 h-4 mr-1" />
                +{totalGainLossPct.toFixed(2)}%
              </span>
              <span className="text-slate-400 ml-3">Year-to-Date Return</span>
            </div>
          </div>
          <div className="relative z-10 mt-8 pt-6 border-t border-slate-800 flex justify-between items-center">
            <div>
              <div className="text-slate-400 text-xs mb-1">Available Cash</div>
              <div className="font-semibold"><PrivacyMask>$12,450.00</PrivacyMask></div>
            </div>
            <button 
              onClick={() => handleManagePortfolio('cash')}
              className="text-sm font-medium text-cyan-400 hover:text-cyan-300 flex items-center transition-colors" 
              aria-label="Manage available cash"
            >
              Manage <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
            </button>
          </div>
        </Card>

        {/* Net Worth Card */}
        <Card className="flex flex-col justify-between bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/40 dark:to-green-900/30 border-emerald-200 dark:border-emerald-800/50">
          <div>
            <div className="flex items-center gap-2 mb-2 text-emerald-700 dark:text-emerald-400">
              <TrendingUp className="w-5 h-5" />
              <div className="text-slate-600 dark:text-slate-400 text-sm font-medium">Est. Net Worth</div>
            </div>
            <div className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              <PrivacyMask>${totalPortfolioValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</PrivacyMask>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">Portfolio value only. Add cash savings and debts below for full net worth.</p>
          </div>
        </Card>

        {/* Asset Allocation Card */}
        <Card className="bg-white dark:bg-[#1a1a1a] dark:border-slate-800 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900 dark:text-white">Your Investment Portfolio</h3>
            <button 
              onClick={() => handleManagePortfolio('portfolio')}
              className="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors" 
              aria-label="Manage investment portfolio"
            >
              Manage
            </button>
          </div>
          <div className="space-y-6">
            {allocation.map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{item.name}</span>
                  <span className="text-slate-500 dark:text-slate-400">{item.percentage}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5" role="progressbar" aria-valuenow={item.percentage} aria-valuemin={0} aria-valuemax={100} aria-label={`${item.name}: ${item.percentage}%`}>
                  <div
                    className={cn("h-2.5 rounded-full", item.color)}
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Your Potential Card */}
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-900/20 border-emerald-100 dark:border-emerald-900/50">
          <div className="flex items-center gap-2 mb-4 text-emerald-700 dark:text-emerald-400">
            <Activity className="w-5 h-5" />
            <h3 className="font-bold">Your Potential</h3>
          </div>
          <p className="text-slate-700 dark:text-slate-300 text-lg font-medium leading-snug mb-6">
            Hypothetical investment projection of <span className="font-bold text-emerald-600 dark:text-emerald-400"><PrivacyMask>$1,234,950</PrivacyMask></span> at age 65
          </p>
          <div className="grid grid-cols-2 gap-4 mt-auto">
            <div className="bg-white/60 dark:bg-slate-900/50 p-3 rounded-xl">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600"></div>
                Total Invested
              </div>
              <div className="font-semibold text-slate-900 dark:text-white"><PrivacyMask>${totalCostBasis.toLocaleString('en-US', { maximumFractionDigits: 0 })}</PrivacyMask></div>
            </div>
            <div className="bg-white/60 dark:bg-slate-900/50 p-3 rounded-xl">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                Total Return
              </div>
              <div className={cn(
                "font-semibold",
                totalGainLoss >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
              )}>
                <PrivacyMask>{totalGainLoss >= 0 ? '+' : '-'}${Math.abs(totalGainLoss).toLocaleString('en-US', { maximumFractionDigits: 0 })}</PrivacyMask>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Holdings Table */}
      <Card className="dark:bg-[#1a1a1a] dark:border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Your Holdings ({holdings.length})</h2>
          <button 
            onClick={() => setShowAllHoldings(!showAllHoldings)}
            className="text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline transition-colors"
            aria-label={showAllHoldings ? 'Show fewer holdings' : 'View all holdings'}
          >
            {showAllHoldings ? 'Show less' : 'View all'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Symbol</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Category</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">Current Value</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">Cost Basis</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">Gain/Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {displayedHoldings.map((holding) => (
                <tr key={holding.symbol + holding.name} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{holding.symbol}</td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{holding.name}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {holding.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-900 dark:text-white"><PrivacyMask>${holding.value.toLocaleString('en-US', { maximumFractionDigits: 2 })}</PrivacyMask></td>
                  <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-400"><PrivacyMask>${holding.cost_basis.toLocaleString('en-US', { maximumFractionDigits: 2 })}</PrivacyMask></td>
                  <td className={cn(
                    "px-4 py-3 text-right font-medium",
                    holding.gain_loss >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                  )}>
                    <PrivacyMask>{holding.gain_loss >= 0 ? '+' : '-'}${Math.abs(holding.gain_loss).toLocaleString('en-US', { maximumFractionDigits: 2 })} ({holding.gain_loss_pct >= 0 ? '+' : ''}{holding.gain_loss_pct.toFixed(2)}%)</PrivacyMask>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Middle Row: Performance & Market */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <Card className="lg:col-span-2 dark:bg-[#1a1a1a] dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Performance</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">All-Time Return vs. cost basis — not annualized</p>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                <PrivacyMask>${totalPortfolioValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</PrivacyMask>
                <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 ml-2"><PrivacyMask>+${totalGainLoss.toLocaleString('en-US', { maximumFractionDigits: 0 })} ({totalGainLossPct.toFixed(2)}%)</PrivacyMask></span>
              </div>
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
              {['1M', '3M', '6M', '1Y', 'ALL'].map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded-md transition-colors",
                    timeframe === tf 
                      ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" 
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  )}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredPerformanceData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800/50" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  dy={10} 
                  interval={0}
                />
                <YAxis 
                  width={80}
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  tickFormatter={(value) => `$${value >= 1000 ? (value / 1000) + 'k' : value}`}
                  domain={['dataMin - 5000', 'dataMax + 5000']} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontSize: '14px', fontWeight: 500 }}
                  wrapperClassName="dark:!bg-slate-900 dark:!text-white"
                  formatter={(value: number, name: string) => [`$${value.toLocaleString()}`, name.charAt(0).toUpperCase() + name.slice(1)]}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Market Movers */}
        <Card className="dark:bg-[#1a1a1a] dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Market Movers</h2>
            <button 
              onClick={() => setShowAllMovers(!showAllMovers)}
              className="text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline transition-colors" 
              aria-label={showAllMovers ? 'Show less market movers' : 'View all market movers'}
            >
              {showAllMovers ? 'Show less' : 'See all'}
            </button>
          </div>
          
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
            <button 
              onClick={() => setMarketFilter('active')}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                marketFilter === 'active' 
                  ? "bg-slate-900 dark:bg-slate-700 text-white" 
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              )}
            >
              Most Active
            </button>
            <button 
              onClick={() => setMarketFilter('gainers')}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                marketFilter === 'gainers' 
                  ? "bg-emerald-600 dark:bg-emerald-700 text-white" 
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              )}
            >
              Top Gainers
            </button>
            <button 
              onClick={() => setMarketFilter('losers')}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                marketFilter === 'losers' 
                  ? "bg-red-600 dark:bg-red-700 text-white" 
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              )}
            >
              Top Losers
            </button>
          </div>

          <div className="space-y-4">
            {displayedMovers.map((stock) => (
              <div key={stock.symbol} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 text-sm">
                    {stock.symbol[0]}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{stock.symbol}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{stock.name}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-slate-900 dark:text-white"><PrivacyMask>${stock.price.toFixed(2)}</PrivacyMask></div>
                  <div className={cn(
                    "text-xs font-medium flex items-center justify-end gap-0.5",
                    stock.isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"
                  )}>
                    {stock.isPositive ? <TrendingUp className="w-3 h-3" aria-hidden="true" /> : <TrendingDown className="w-3 h-3" aria-hidden="true" />}
                    {stock.isPositive ? '+' : ''}{stock.change}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
