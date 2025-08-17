"use client"
import { useEffect, useState } from "react"
import { Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js"
import { FinancialChart, CandlestickController, CandlestickElement } from "chartjs-chart-financial"
import { useParams } from "next/navigation"
import { TrendingUp, TrendingDown, BarChart3, LineChart, Maximize2, Settings, Volume2 } from "lucide-react"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  CandlestickController,
  CandlestickElement,
)

const ProfessionalChart = () => {
  const [historicalData, setHistoricalData] = useState([])
  const [timeFrame, setTimeFrame] = useState("5y")
  const [chartType, setChartType] = useState("line")
  const [isFullscreen, setIsFullscreen] = useState(false)
  const { ticker } = useParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPrice, setCurrentPrice] = useState(null)
  const [priceChange, setPriceChange] = useState(null)

  useEffect(() => {
    setLoading(true)
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

    fetch(`${baseUrl}/historical/${ticker}?timeFrame=${timeFrame}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to fetch data for ${ticker}`)
        }
        return response.json()
      })
      .then((data) => {
        console.log(data); 
        const chartData = data.data || []
        setHistoricalData(chartData)

        if (chartData.length > 0) {
          const latest = chartData[chartData.length - 1]
          const previous = chartData[chartData.length - 2]
          setCurrentPrice(latest.Close)
          if (previous) {
            setPriceChange(((latest.Close - previous.Close) / previous.Close) * 100)
          }
        }
        setLoading(false)
      })
      .catch((err) => {
        console.error(err)
        setError(err.message)
        setLoading(false)
      })
  }, [ticker, timeFrame])

  const lineChartData = {
    labels: historicalData.map((entry) => new Date(entry.Date).toLocaleDateString()),
    datasets: [
      {
        label: "Price",
        data: historicalData.map((entry) => entry.Close),
        borderColor: "rgb(0, 212, 255)",
        backgroundColor: (context) => {
          const chart = context.chart
          const { ctx, chartArea } = chart
          if (!chartArea) return null

          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
          gradient.addColorStop(0, "rgba(0, 212, 255, 0.3)")
          gradient.addColorStop(1, "rgba(0, 212, 255, 0.01)")
          return gradient
        },
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
    ],
  }

  const candlestickChartData = {
    datasets: [
      {
        label: "OHLC",
        data: historicalData.map((entry) => ({
          x: new Date(entry.Date).toLocaleDateString(),
          o: entry.Open,
          h: entry.High,
          l: entry.Low,
          c: entry.Close,
        })),
        borderColor: {
          up: "#00ff88", // Bright green for bullish candles
          down: "#ff4757", // Bright red for bearish candles
        },
        backgroundColor: {
          up: "rgba(0, 255, 136, 0.8)", // Semi-transparent green
          down: "rgba(255, 71, 87, 0.8)", // Semi-transparent red
        },
        borderWidth: 2,
        borderSkipped: false,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1000,
      easing: "easeInOutQuart",
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.95)",
        titleColor: "#00d4ff",
        bodyColor: "#ffffff",
        borderColor: "rgba(0, 212, 255, 0.5)",
        borderWidth: 2,
        cornerRadius: 12,
        displayColors: false,
        titleFont: {
          size: 14,
          weight: "bold",
        },
        bodyFont: {
          size: 13,
        },
        padding: 12,
        callbacks: {
          title: (context) => `${ticker} - ${context[0].label}`,
          beforeBody: () => "",
          body: (context) => {
            const data = context[0].raw
            if (data && typeof data === "object" && "o" in data) {
              const change = (((data.c - data.o) / data.o) * 100).toFixed(2)
              const changeColor = data.c >= data.o ? "📈" : "📉"
              return [
                `${changeColor} Open: ₹${data.o.toFixed(2)}`,
                `📊 High: ₹${data.h.toFixed(2)}`,
                `📉 Low: ₹${data.l.toFixed(2)}`,
                `💰 Close: ₹${data.c.toFixed(2)}`,
                `📈 Change: ${change >= 0 ? "+" : ""}${change}%`,
              ]
            }
            return [`Price: ₹${context[0].parsed.y?.toFixed(2) || "N/A"}`]
          },
        },
      },
    },
    scales: {
      x: {
        type: "category",
        grid: {
          color: "rgba(0, 212, 255, 0.15)",
          drawBorder: false,
          lineWidth: 1,
        },
        ticks: {
          color: "#94a3b8",
          font: {
            size: 11,
            family: "Inter, system-ui, sans-serif",
          },
          maxTicksLimit: 10,
        },
        border: {
          display: false,
        },
      },
      y: {
        type: "linear",
        grid: {
          color: "rgba(0, 212, 255, 0.15)",
          drawBorder: false,
          lineWidth: 1,
        },
        ticks: {
          color: "#94a3b8",
          font: {
            size: 11,
            family: "Inter, system-ui, sans-serif",
          },
          callback: (value) => `₹${value.toFixed(0)}`,
        },
        position: "right",
        border: {
          display: false,
        },
      },
    },
    interaction: {
      intersect: false,
      mode: "index",
    },
    hover: {
      animationDuration: 200,
    },
    elements: {
      point: {
        hoverRadius: 8,
        hoverBorderWidth: 3,
      },
    },
  }

  const timeFrames = [

    { label: "5D", value: "5d" },
    { label: "1Y", value: "1y" },
    { label: "5Y", value: "5y" },
  ]

  if (loading) {
    return (
      <div className="h-full bg-card rounded-lg border border-border p-6 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Loading {ticker} data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-full bg-card rounded-lg border border-destructive/20 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive font-medium">Error loading data</p>
          <p className="text-muted-foreground text-sm mt-1">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`${isFullscreen ? "fixed inset-0 z-50" : "h-full"} bg-card rounded-lg border border-border overflow-hidden shadow-2xl`}
    >
      {/* Chart Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-card/50 to-card/80 backdrop-blur-sm">
        <div className="flex items-center space-x-4">
          <div>
            <h2 className="text-xl font-bold text-foreground neon-text flex items-center gap-2">
              {ticker}
              <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded-full font-mono">LIVE</span>
            </h2>
            <div className="flex items-center space-x-2 mt-1">
              {currentPrice && (
                <span className="text-2xl font-mono text-primary glow-text">₹{currentPrice.toFixed(2)}</span>
              )}
              {priceChange !== null && (
                <div
                  className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold shadow-lg ${
                    priceChange >= 0
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : "bg-red-500/20 text-red-400 border border-red-500/30"
                  }`}
                >
                  {priceChange >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  <span>
                    {priceChange >= 0 ? "+" : ""}
                    {priceChange.toFixed(2)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Time Frame Selector */}
          <div className="flex bg-secondary/30 rounded-xl p-1 backdrop-blur-sm border border-border/50">
            {timeFrames.map((frame) => (
              <button
                key={frame.value}
                onClick={() => setTimeFrame(frame.value)}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-300 ${
                  timeFrame === frame.value
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-105"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60 hover:scale-105"
                }`}
              >
                {frame.label}
              </button>
            ))}
          </div>

          {/* Chart Type Toggle */}
          {/* <button
            onClick={() => setChartType(chartType === "line" ? "candlestick" : "line")}
            className={`p-3 rounded-xl transition-all duration-300 border ${
              chartType === "candlestick"
                ? "bg-primary/20 text-primary border-primary/30 shadow-lg shadow-primary/25"
                : "bg-secondary/30 text-muted-foreground border-border/50 hover:text-foreground hover:bg-secondary/60"
            } hover:scale-105`}
            title={`Switch to ${chartType === "line" ? "Candlestick" : "Line"} Chart`}
          >
            {chartType === "line" ? <BarChart3 size={18} /> : <LineChart size={18} />}
          </button> */}

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-3 rounded-xl bg-secondary/30 text-muted-foreground border border-border/50 hover:text-foreground hover:bg-secondary/60 transition-all duration-300 hover:scale-105"
            title="Toggle Fullscreen"
          >
            <Maximize2 size={18} />
          </button>

          {/* Settings */}
          <button className="p-3 rounded-xl bg-secondary/30 text-muted-foreground border border-border/50 hover:text-foreground hover:bg-secondary/60 transition-all duration-300 hover:scale-105">
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Chart Container */}
      <div className={`${isFullscreen ? "h-[calc(100vh-160px)]" : "h-[500px]"} p-6 trading-grid relative`}>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-card/20 pointer-events-none rounded-lg"></div>
        <div className="h-full w-full relative z-10 bg-card/30 rounded-xl border border-border/30 backdrop-blur-sm p-4">
            <Line data={lineChartData} options={chartOptions} />
        </div>
      </div>

      {/* Chart Footer with Enhanced Stats */}
      <div className="p-4 border-t border-border bg-gradient-to-r from-card/50 to-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Volume2 size={16} className="text-primary" />
              <span className="font-mono">
                Volume: <span className="text-foreground font-bold">2.4M</span>
              </span>
            </div>
            <div className="text-muted-foreground">
              Market Cap: <span className="text-foreground font-bold font-mono">₹1.2T</span>
            </div>
            <div className="text-muted-foreground">
              P/E Ratio: <span className="text-foreground font-bold font-mono">24.5</span>
            </div>
            <div className="text-muted-foreground">
              52W Range: <span className="text-green-400 font-mono">₹180</span> -{" "}
              <span className="text-red-400 font-mono">₹320</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfessionalChart
