"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { Star } from "lucide-react"

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const router = useRouter()

  const navigateToDetails = (ticker) => {
    router.push(`/company/${ticker}`)
  }

  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

    fetch(`${baseUrl}/watchlist`)
      .then((response) => response.json())
      .then((data) => {
        setWatchlist(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  if (loading) return <div>Loading watchlist...</div>
  if (error) return <div className="text-red-500">Error: {error}</div>

  return (
    <div>
      <h3 className="text-sm font-semibold text-sidebar-foreground mb-3">Watchlist</h3>
      <div className="space-y-1">
        {watchlist.map((stock) => (
          <div
            key={stock.ticker}
            className="flex items-center justify-between p-2 rounded-lg hover:bg-sidebar-primary/50 transition-colors cursor-pointer"
            onClick={() => navigateToDetails(stock.ticker)}
          >
            <div className="flex items-center space-x-2">
              <Star size={12} className="text-warning" />
              <span className="text-sm text-sidebar-foreground">{stock.ticker}</span>
            </div>
            <div className="text-xs text-success">{stock.close ? stock.close.toFixed(2) : "N/A"}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
