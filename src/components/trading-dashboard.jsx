"use client"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  TrendingUp,
  TrendingDown,
  Search,
  Bell,
  Settings,
  User,
  BarChart3,
  Activity,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Star,
} from "lucide-react"
import Watchlist from "./watchlist"

const TradingDashboard = () => {
  const [stocks, setStocks] = useState([])
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState("all") // "all", "gainers", "losers"
  const router = useRouter()

  const navigateToDetails = (ticker) => {
    router.push(`/company/${ticker}`)
  }

  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

    fetch(`${baseUrl}/stocks`)
      .then((response) => response.json())
      .then((data) => {
        setStocks(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  const filteredStocks = stocks.filter((stock) => {
    const matchesSearch = stock.ticker.toLowerCase().includes(searchTerm.toLowerCase())

    if (filterType === "all") {
      return matchesSearch
    }

    const priceChange = stock.close - stock.open
    const isGainer = priceChange > 0

    if (filterType === "gainers") {
      return matchesSearch && isGainer
    }

    if (filterType === "losers") {
      return matchesSearch && !isGainer
    }

    return matchesSearch
  })

  const marketStats = [
    { label: "Market Cap", value: "₹2.4T", change: "+2.4%", positive: true },
    { label: "Volume", value: "1.2B", change: "+5.1%", positive: true },
    { label: "Active Stocks", value: stocks.length.toString(), change: "+12", positive: true },
    { label: "Avg P/E", value: "18.5", change: "-0.8%", positive: false },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Navigation */}
      <nav className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <div className="text-2xl font-bold neon-text">StockDash</div>
            <div className="hidden md:flex items-center space-x-6">
              <a href="#" className="text-primary font-medium">
                Dashboard
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Markets
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Portfolio
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Analytics
              </a>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
              <input
                type="text"
                placeholder="Search stocks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-input border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent w-64"
              />
            </div>
            <button className="p-2 rounded-lg bg-secondary/20 text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors">
              <Bell size={18} />
            </button>
            <button className="p-2 rounded-lg bg-secondary/20 text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors">
              <Settings size={18} />
            </button>
            <button className="p-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 transition-colors">
              <User size={18} />
            </button>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-sidebar border-r border-sidebar-border min-h-[calc(100vh-73px)] p-4">
          <div className="space-y-6">
            {/* Market Overview */}
            <div>
              <h3 className="text-sm font-semibold text-sidebar-foreground mb-3">Market Overview</h3>
              <div className="space-y-2">
                {marketStats.map((stat, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-sidebar-primary/50">
                    <div>
                      <div className="text-xs text-muted-foreground">{stat.label}</div>
                      <div className="text-sm font-medium text-sidebar-foreground">{stat.value}</div>
                    </div>
                    <div
                      className={`text-xs font-medium flex items-center ${
                        stat.positive ? "text-success" : "text-destructive"
                      }`}
                    >
                      {stat.positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                      {stat.change}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div>
              <h3 className="text-sm font-semibold text-sidebar-foreground mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <button className="w-full flex items-center space-x-3 p-2 rounded-lg text-left hover:bg-sidebar-primary/50 transition-colors">
                  <BarChart3 size={16} className="text-sidebar-accent" />
                  <span className="text-sm text-sidebar-foreground">Market Analysis</span>
                </button>
                {/* <button className="w-full flex items-center space-x-3 p-2 rounded-lg text-left hover:bg-sidebar-primary/50 transition-colors">
                  <PieChart size={16} className="text-sidebar-accent" />
                  <span className="text-sm text-sidebar-foreground">Portfolio View</span>
                </button> */}
                <button className="w-full flex items-center space-x-3 p-2 rounded-lg text-left hover:bg-sidebar-primary/50 transition-colors">
                  <Activity size={16} className="text-sidebar-accent" />
                  <span className="text-sm text-sidebar-foreground">Live Trading</span>
                </button>
              </div>
            </div>

            {/* Watchlist */}
            <Watchlist/>
            {/* <div>
              <h3 className="text-sm font-semibold text-sidebar-foreground mb-3">Watchlist</h3>
              <div className="space-y-1">
                {["AAPL", "GOOGL", "MSFT", "TSLA"].map((ticker) => (
                  <div
                    key={ticker}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-sidebar-primary/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center space-x-2">
                      <Star size={12} className="text-warning" />
                      <span className="text-sm text-sidebar-foreground">{ticker}</span>
                    </div>
                    <div className="text-xs text-success"></div>
                  </div>
                ))}
              </div>
            </div> */}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 max-h-screen overflow-y-scroll scrollbar-hide ">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Market Dashboard</h1>
              <p className="text-muted-foreground">Real-time market data and analytics</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setFilterType("gainers")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  filterType === "gainers"
                    ? "bg-success/20 text-success border border-success/30"
                    : "bg-secondary/20 text-muted-foreground hover:text-foreground hover:bg-secondary/40"
                }`}
              >
                <TrendingUp size={16} />
                <span>Gainers</span>
              </button>
              <button
                onClick={() => setFilterType("losers")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  filterType === "losers"
                    ? "bg-destructive/20 text-destructive border border-destructive/30"
                    : "bg-secondary/20 text-muted-foreground hover:text-foreground hover:bg-secondary/40"
                }`}
              >
                <TrendingDown size={16} />
                <span>Losers</span>
              </button>
              {filterType !== "all" && (
                <button
                  onClick={() => setFilterType("all")}
                  className="px-3 py-2 text-sm bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-card rounded-lg border border-border p-6 animate-pulse">
                  <div className="h-4 bg-muted rounded w-1/3 mb-4"></div>
                  <div className="h-8 bg-muted rounded w-2/3 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 text-center">
              <div className="text-destructive font-medium">Error loading market data</div>
              <div className="text-muted-foreground text-sm mt-1">{error}</div>
            </div>
          )}

          {/* Stock Grid */}
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStocks.map((stock) => {
                console.log(stock)
                const priceChange = stock.close - stock.open
                const priceChangePercent = (priceChange / stock.open) * 100
                const isPositive = priceChange >= 0

                return (
                  <div
                    key={stock.ticker}
                    className="bg-card rounded-lg border border-border p-6 hover-lift cursor-pointer neon-border group"
                    onClick={() => navigateToDetails(stock.ticker)}
                  >
                    {/* Stock Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                          {stock.ticker}
                        </h3>
                        <p className="text-sm text-muted-foreground">Stock Symbol</p>
                      </div>
                      <div className="p-2 rounded-lg bg-primary/10">
                        <DollarSign size={20} className="text-primary" />
                      </div>
                    </div>

                    {/* Price Information */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Current Price</span>
                        <span className="text-xl font-mono font-bold text-foreground">₹{stock.close?.toFixed(2)}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Change</span>
                        <div
                          className={`flex items-center space-x-1 px-2 py-1 rounded text-sm font-medium ${
                            isPositive ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"
                          }`}
                        >
                          {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                          <span>
                            {isPositive ? "+" : ""}₹{priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-3 border-t border-border">
                        <div>
                          <div className="text-xs text-muted-foreground">High</div>
                          <div className="text-sm font-medium text-success">₹{stock.high?.toFixed(2)}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Low</div>
                          <div className="text-sm font-medium text-destructive">₹{stock.low?.toFixed(2)}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-xs text-muted-foreground">Volume</div>
                          <div className="text-sm font-medium text-foreground">
                            {(stock.volume / 1000000).toFixed(1)}M
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Open</div>
                          <div className="text-sm font-medium text-foreground">₹{stock.open?.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-2 mt-4 pt-4 border-t border-border">
                      <button className="flex-1 py-2 px-3 bg-success/20 text-success rounded-lg text-sm font-medium hover:bg-success/30 transition-colors">
                        Buy
                      </button>
                      <button className="flex-1 py-2 px-3 bg-destructive/20 text-destructive rounded-lg text-sm font-medium hover:bg-destructive/30 transition-colors">
                        Sell
                      </button>
                      <button className="p-2 bg-secondary/20 text-muted-foreground rounded-lg hover:text-foreground hover:bg-secondary/40 transition-colors">
                        <Star size={16} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* No Results */}
          {!loading && !error && filteredStocks.length === 0 && searchTerm && (
            <div className="text-center py-12">
              <div className="text-muted-foreground">No stocks found matching "{searchTerm}"</div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default TradingDashboard
