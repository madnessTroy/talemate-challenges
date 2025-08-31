"use client";

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { Address } from "./scaffold-eth/Address/Address";
import { Balance } from "./scaffold-eth/Balance";

interface TokenBalance {
  symbol: string;
  balance: bigint;
  decimals: number;
  usdValue: number;
  address: string;
}

interface PortfolioData {
  totalValueUSD: number;
  tokenBalances: TokenBalance[];
  lastUpdated: Date;
  rpcCalls: number;
}

// Simple Card components for the portfolio
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-base-100 border border-base-300 rounded-lg shadow-sm ${className}`}>{children}</div>
);

const CardHeader = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`px-6 py-4 border-b border-base-300 ${className}`}>{children}</div>
);

const CardTitle = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <h3 className={`text-lg font-semibold ${className}`}>{children}</h3>
);

const CardContent = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`px-6 py-4 ${className}`}>{children}</div>
);

export const PortfolioDashboard = () => {
  const { address } = useAccount();
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [rpcCallCount, setRpcCallCount] = useState(0);
  const [useBatchReading, setUseBatchReading] = useState(true);

  // Mock token addresses for demonstration
  const mockTokens = [
    { address: "0x1234567890123456789012345678901234567890", symbol: "USDC", decimals: 6 },
    { address: "0x2345678901234567890123456789012345678901", symbol: "WETH", decimals: 18 },
    { address: "0x3456789012345678901234567890123456789012", symbol: "USDT", decimals: 1 },
  ];

  // Mock USD prices for demonstration
  const mockPrices = {
    USDC: 1.0,
    WETH: 3000.0,
    USDT: 1.0,
  };

  // Calculate portfolio data
  const calculatePortfolioData = (): PortfolioData => {
    let totalValueUSD = 0;
    let rpcCalls = 0;
    const tokenBalances: TokenBalance[] = [];

    if (useBatchReading) {
      // Batch reading - more efficient
      rpcCalls = 1; // Single call to get_contract_summary

      // Mock token balances for demonstration
      mockTokens.forEach((token, index) => {
        const mockBalance = BigInt(1000 + index * 500); // Mock balance
        const usdValue =
          (Number(mockBalance) / Math.pow(10, token.decimals)) * mockPrices[token.symbol as keyof typeof mockPrices];
        totalValueUSD += usdValue;
        tokenBalances.push({
          symbol: token.symbol,
          balance: mockBalance,
          decimals: token.decimals,
          usdValue,
          address: token.address,
        });
      });
    } else {
      // Individual reading - less efficient
      rpcCalls = mockTokens.length; // One call per token

      // Mock individual token balances
      mockTokens.forEach((token, index) => {
        const mockBalance = BigInt(1000 + index * 500);
        const usdValue =
          (Number(mockBalance) / Math.pow(10, token.decimals)) * mockPrices[token.symbol as keyof typeof mockPrices];
        totalValueUSD += usdValue;

        tokenBalances.push({
          symbol: token.symbol,
          balance: mockBalance,
          decimals: token.decimals,
          usdValue,
          address: token.address,
        });
      });
    }

    console.log("Calculated portfolio data:", {
      totalValueUSD,
      tokenBalances: tokenBalances.map(t => ({
        symbol: t.symbol,
        balance: t.balance.toString(),
        usdValue: t.usdValue,
      })),
      rpcCalls,
    });

    return {
      totalValueUSD,
      tokenBalances,
      lastUpdated: new Date(),
      rpcCalls,
    };
  };

  // Refresh portfolio data
  const refreshPortfolio = async () => {
    setIsLoading(true);
    setRpcCallCount(0);

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      const newData = calculatePortfolioData();
      setPortfolioData(newData);
      setRpcCallCount(newData.rpcCalls);

      // Simulate success notification
      console.log("Portfolio refreshed successfully!");
    } catch (error) {
      console.error("Failed to refresh portfolio:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize portfolio data when component mounts or dependencies change
  useEffect(() => {
    if (address) {
      const newData = calculatePortfolioData();
      setPortfolioData(newData);
      setRpcCallCount(newData.rpcCalls);
    }
  }, [address, useBatchReading]);

  // Initialize portfolio data immediately when address is available
  useEffect(() => {
    console.log("useEffect triggered:", { address: !!address, portfolioData: !!portfolioData });
    if (address && !portfolioData) {
      console.log("Calculating initial portfolio data...");
      const newData = calculatePortfolioData();
      setPortfolioData(newData);
      setRpcCallCount(newData.rpcCalls);
    }
  }, [address, portfolioData]);

  if (!address) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500">Please connect your wallet to view your portfolio</p>
        </CardContent>
      </Card>
    );
  }

  // Ensure we have portfolio data for display
  const displayData = portfolioData || calculatePortfolioData();

  console.log("Display data:", {
    totalValueUSD: displayData.totalValueUSD,
    tokenCount: displayData.tokenBalances.length,
    rpcCalls: displayData.rpcCalls,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Portfolio Dashboard</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setUseBatchReading(!useBatchReading)}
                className={`btn btn-sm ${useBatchReading ? "btn-primary" : "btn-outline"}`}
              >
                {useBatchReading ? "Batch Reading" : "Individual Reading"}
              </button>
              <button onClick={refreshPortfolio} disabled={isLoading} className="btn btn-sm btn-secondary">
                {isLoading ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-sm text-gray-500">Total Portfolio Value</p>
              <p className="text-2xl font-bold">${displayData.totalValueUSD.toFixed(2)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">RPC Calls Made</p>
              <p className="text-xl font-semibold text-blue-600">{rpcCallCount}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Last Updated</p>
              <p className="text-sm">{displayData.lastUpdated.toLocaleTimeString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Token Balances */}
      <Card>
        <CardHeader>
          <CardTitle>Token Balances</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {displayData.tokenBalances.map((token, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">{token.symbol[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold">{token.symbol}</p>
                    <div className="text-sm text-gray-500">
                      <Address address={token.address as `0x${string}`} />
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    {Number(token.balance) / Math.pow(10, token.decimals)} {token.symbol}
                  </p>
                  <p className="text-sm text-gray-500">${token.usdValue.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Contract Data Demo */}
      <Card>
        <CardHeader>
          <CardTitle>Contract Data (Batch Reading Demo)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Contract Greeting</p>
              <p className="font-semibold">Building Unstoppable Apps!!!</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Counter</p>
              <p className="font-semibold">0</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Premium Status</p>
              <p className="font-semibold">No</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Your Greeting Count</p>
              <p className="font-semibold">0</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <p className="font-semibold text-blue-800">Batch Reading</p>
                <p className="text-sm text-blue-600">Single RPC call for multiple data points</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-800">1</p>
                <p className="text-sm text-blue-600">RPC calls</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
              <div>
                <p className="font-semibold text-orange-800">Individual Reading</p>
                <p className="text-sm text-orange-600">Separate RPC call for each data point</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-orange-800">{mockTokens.length}</p>
                <p className="text-sm text-orange-600">RPC calls</p>
              </div>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600">
                <strong>Efficiency Gain:</strong> {useBatchReading ? "Using batch reading" : "Using individual reading"}
                {useBatchReading &&
                  ` (${Math.round(((mockTokens.length - 1) / mockTokens.length) * 100)}% fewer RPC calls)`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Connected Account Info */}
      <Card>
        <CardHeader>
          <CardTitle>Connected Account</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Address:</span>
              <Address address={address} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">ETH Balance:</span>
              <Balance address={address} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
