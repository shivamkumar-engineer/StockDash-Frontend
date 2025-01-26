'use client';
import { useRouter } from 'next/navigation'; // Keep only this import
import React, { useEffect, useState } from 'react';

const App = () => {
  const [stocks, setStocks] = useState([]);
  const [error, setError] = useState(null);

  const router = useRouter();  // Use this hook for navigation

  const navigateToDetails = (ticker) => {
    router.push(`/company/${ticker}`);
  };
  

  useEffect(() => {
    fetch('http://localhost:5000/stocks')
      .then((response) => response.json())
      .then((data) => setStocks(data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 font-sans flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md flex-shrink-0">
        <div className="p-4 text-blue-600 font-bold text-2xl">StockDash</div>
        <nav className="mt-6">
          <ul className="space-y-2">
            <li>
              <a
                href="#"
                className="block px-4 py-2 text-gray-700 hover:bg-blue-100 hover:text-blue-600 rounded-md"
              >
                Dashboard
              </a>
            </li>
            <li>
              <a
                href="#"
                className="block px-4 py-2 text-gray-700 hover:bg-blue-100 hover:text-blue-600 rounded-md"
              >
                Stocks
              </a>
            </li>
            <li>
              <a
                href="#"
                className="block px-4 py-2 text-gray-700 hover:bg-blue-100 hover:text-blue-600 rounded-md"
              >
                Analytics
              </a>
            </li>
            <li>
              <a
                href="#"
                className="block px-4 py-2 text-gray-700 hover:bg-blue-100 hover:text-blue-600 rounded-md"
              >
                Settings
              </a>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Navbar */}
        <header className="bg-white shadow-md py-4 px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-gray-700">Dashboard</h1>
            <div className="text-sm text-gray-500">Welcome, User</div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6">
          {error ? (
            <div className="text-red-500 text-center">Error: {error}</div>
          ) : (
            <div>
              <h2 className="text-lg font-semibold mb-4 text-gray-700">Market Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stocks.map((stock) => (
                  <div
                    key={stock.ticker}
                    className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => navigateToDetails(stock.ticker)}
                  > 
                    <h3 className="text-gray-700 font-semibold text-lg">{stock.ticker}</h3>
                    <p className="text-sm text-gray-500 mt-2">
                      Open: <span className="text-gray-800">₹{stock.open?.toFixed(2)}</span>
                    </p>
                    <p className="text-sm text-gray-500 mt-2 flex justify-between">
                    <div>Last Close: <span className="text-gray-800">₹{stock.close?.toFixed(2)}</span></div>
                    <div>Volume: <span className="text-gray-800">₹{stock.volume?.toFixed(2)}</span></div>
                    </p>
                    <p className="text-sm text-gray-500 mt-2 flex justify-between">
                    <div>High: <span className="text-gray-800">₹{stock.high?.toFixed(2)}</span></div>
                    <div>Low: <span className="text-gray-800">₹{stock.low?.toFixed(2)}</span></div>
                    </p>
                    
                    
                    
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="text-center py-4 bg-gray-50 text-gray-500 text-sm">
          © 2025 StockDash. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default App;

