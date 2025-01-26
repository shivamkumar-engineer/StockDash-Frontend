'use client';
import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { FinancialChart, CandlestickController, CandlestickElement } from 'chartjs-chart-financial';
import { useParams } from 'next/navigation';

// Register required components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  CandlestickController,
  CandlestickElement
);

const ChartComponent = () => {
  const [historicalData, setHistoricalData] = useState([]);
  const [timeFrame, setTimeFrame] = useState('5yr'); // Default time frame
  const [chartType, setChartType] = useState('line'); // Default chart type
  const { ticker } = useParams(); // Get ticker from the URL
  const [loading, setLoading] = useState(true); // State to handle loading
  const [error, setError] = useState(null); // State to handle errors

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:5000/historical/${ticker}?timeFrame=${timeFrame}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to fetch data for ${ticker}`);
        }
        return response.json();
      })
      .then((data) => {
        setHistoricalData(data.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, [ticker, timeFrame]);

  const lineChartData = {
    labels: historicalData.map((entry) =>
      new Date(entry.Date).toLocaleDateString()
    ),
    datasets: [
      {
        label: 'Close Price',
        data: historicalData.map((entry) => entry.Close),
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.4, // Adds a smooth curve
      },
    ],
  };

  const candlestickChartData = {
    datasets: [
      {
        label: 'Candlestick Data',
        data: historicalData.map((entry) => ({
          x: new Date(entry.Date).toLocaleDateString(),
          o: entry.Open,
          h: entry.High,
          l: entry.Low,
          c: entry.Close,
        })),
        borderColor: 'rgba(192, 75, 75, 1)',
        backgroundColor: 'rgba(192, 75, 75, 0.5)',
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: true, position: 'top' },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Date',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Price',
        },
      },
    },
  };

  const handleTimeFrameChange = (frame) => {
    setTimeFrame(frame);
  };

  const toggleChartType = () => {
    setChartType(chartType === 'line' ? 'candlestick' : 'line');
  };

  if (loading) {
    return <p className="text-center">Loading data for {ticker}...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500">Error: {error}</p>;
  }

  return (
    <div className="h-screen w-screen bg-gray-100 flex flex-col">
      <header className="p-4 flex justify-between items-center">
        <h1 className="text-xl font-semibold">Stock Data Viewer: {ticker}</h1>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            {['1d', '5d', '1m', '1yr', '5yr'].map((frame) => (
              <button
                key={frame}
                onClick={() => handleTimeFrameChange(frame)}
                className={`px-4 py-2 rounded ${
                  timeFrame === frame
                    ? 'bg-white text-blue-500'
                    : 'bg-blue-400 text-white'
                }`}
              >
                {frame}
              </button>
            ))}
          </div>
          <button
            onClick={toggleChartType}
            className="px-4 py-2 bg-green-500 text-white rounded"
          >
            {chartType === 'line' ? 'Switch to Candle' : 'Switch to Line'}
          </button>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center">
        <div className="w-full h-full p-4 bg-white shadow-md">
          {chartType === 'line' ? (
            <Line data={lineChartData} options={options} />
          ) : (
            <FinancialChart data={candlestickChartData} options={options} />
          )}
        </div>
      </main>
    </div>
  );
};

export default ChartComponent;
