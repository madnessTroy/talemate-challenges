import { useState, useEffect, useCallback, useMemo } from "react";
import { useAccount } from "wagmi";

// Types
export interface ProtocolPosition {
  id: string;
  protocol: string;
  protocolName: string;
  protocolIcon: string;
  protocolColor: string;
  asset: string;
  assetSymbol: string;
  assetDecimals: number;
  balance: bigint;
  balanceUSD: number;
  apy: number;
  apyType: "fixed" | "variable" | "rewards";
  yieldEarned: number;
  yieldEarnedUSD: number;
  lastUpdated: Date;
  isActive: boolean;
}

export interface ProtocolData {
  name: string;
  icon: string;
  color: string;
  totalValue: number;
  totalYield: number;
  positions: ProtocolPosition[];
  isConnected: boolean;
  lastSync: Date;
  error?: string;
}

export interface YieldSummary {
  totalValueLocked: number;
  totalYieldEarned: number;
  averageAPY: number;
  activeProtocols: number;
  totalPositions: number;
  totalGasFees: number;
  netYield: number;
}

export interface CacheStatus {
  lastSync: Date;
  cacheAge: number;
  isStale: boolean;
  requestCount: number;
  errorCount: number;
}

// Cache configuration
const CACHE_CONFIG = {
  DURATION: 5 * 60 * 1000, // 5 minutes
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // 1 second
  STALE_THRESHOLD: 10 * 60 * 1000, // 10 minutes
};

// Mock DeFi Protocol Data (in real implementation, this would come from APIs)
const MOCK_PROTOCOLS = {
  uniswap: {
    name: "Uniswap V3",
    icon: "🦄",
    color: "bg-pink-500",
    basePositions: [
      {
        id: "uni_eth_usdc_1",
        asset: "ETH/USDC LP",
        assetSymbol: "ETH-USDC",
        assetDecimals: 18,
        baseBalance: BigInt("1000000000000000000"), // 1 ETH
        baseBalanceUSD: 3000,
        baseAPY: 12.5,
        apyType: "variable" as const,
      },
      {
        id: "uni_weth_usdt_2",
        asset: "WETH/USDT LP",
        assetSymbol: "WETH-USDT",
        assetDecimals: 18,
        baseBalance: BigInt("500000000000000000"), // 0.5 ETH
        baseBalanceUSD: 1500,
        baseAPY: 15.2,
        apyType: "variable" as const,
      },
    ],
  },
  aave: {
    name: "Aave V3",
    icon: "🦇",
    color: "bg-blue-500",
    basePositions: [
      {
        id: "aave_usdc_supply",
        asset: "USDC",
        assetSymbol: "USDC",
        assetDecimals: 6,
        baseBalance: BigInt("10000000"), // 10 USDC
        baseBalanceUSD: 10,
        baseAPY: 4.2,
        apyType: "variable" as const,
      },
      {
        id: "aave_weth_borrow",
        asset: "WETH",
        assetSymbol: "WETH",
        assetDecimals: 18,
        baseBalance: BigInt("100000000000000000"), // 0.1 ETH
        baseBalanceUSD: 300,
        baseAPY: -2.8,
        apyType: "variable" as const,
      },
    ],
  },
  compound: {
    name: "Compound V3",
    icon: "🏦",
    color: "bg-green-500",
    basePositions: [
      {
        id: "comp_usdc_supply",
        asset: "USDC",
        assetSymbol: "USDC",
        assetDecimals: 6,
        baseBalance: BigInt("5000000"), // 5 USDC
        baseBalanceUSD: 5,
        baseAPY: 3.8,
        apyType: "variable" as const,
      },
    ],
  },
};

export const useDefiProtocols = () => {
  const { address, isConnected } = useAccount();

  // State
  const [protocolsData, setProtocolsData] = useState<Record<string, ProtocolData>>({});
  const [cache, setCache] = useState<Record<string, { data: any; timestamp: number; retries: number }>>({});
  const [cacheStatus, setCacheStatus] = useState<Record<string, CacheStatus>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Smart caching functions
  const getCachedData = useCallback((key: string) => {
    const cached = cache[key];
    if (cached && Date.now() - cached.timestamp < CACHE_CONFIG.DURATION) {
      return cached.data;
    }
    return null;
  }, [cache]);

  const setCachedData = useCallback((key: string, data: any, retries: number = 0) => {
    setCache(prev => ({
      ...prev,
      [key]: {
        data,
        timestamp: Date.now(),
        retries
      }
    }));
  }, []);

  const updateCacheStatus = useCallback((protocolKey: string, updates: Partial<CacheStatus>) => {
    setCacheStatus(prev => ({
      ...prev,
      [protocolKey]: {
        ...prev[protocolKey],
        ...updates,
        lastSync: new Date(),
        cacheAge: 0,
      }
    }));
  }, []);

  // Simulate real-time data updates with market-like variations
  const generateRealTimeData = useCallback((basePosition: any, timestamp: number) => {
    const timeVariation = Math.sin(timestamp / 10000) * 0.1; // Cyclical variation
    const randomVariation = (Math.random() - 0.5) * 0.02; // ±1% random variation

    const apyVariation = timeVariation + randomVariation;
    const newAPY = basePosition.baseAPY + (basePosition.baseAPY * apyVariation);

    // Simulate yield accumulation
    const hoursSinceLastUpdate = (Date.now() - timestamp) / (1000 * 60 * 60);
    const yieldIncrease = (newAPY / 100) * (hoursSinceLastUpdate / 8760); // Annual rate

    return {
      apy: newAPY,
      yieldEarned: yieldIncrease,
      yieldEarnedUSD: yieldIncrease * basePosition.baseBalanceUSD,
      lastUpdated: new Date(),
    };
  }, []);

  // Fetch protocol data with retry logic and caching
  const fetchProtocolData = useCallback(async (protocolKey: string, forceRefresh: boolean = false) => {
    const cacheKey = `protocol_${protocolKey}_${address}`;
    const cached = getCachedData(cacheKey);

    if (!forceRefresh && cached) {
      console.log(`Using cached data for ${protocolKey}`);
      return cached;
    }

    const protocol = MOCK_PROTOCOLS[protocolKey as keyof typeof MOCK_PROTOCOLS];
    if (!protocol) return null;

    // Update cache status
    updateCacheStatus(protocolKey, { requestCount: (cacheStatus[protocolKey]?.requestCount || 0) + 1 });

    try {
      // Simulate API call with variable delay
      const delay = 800 + Math.random() * 1200; // 800ms - 2s
      await new Promise(resolve => setTimeout(resolve, delay));

      // Simulate occasional failures
      if (Math.random() < 0.05) { // 5% failure rate
        throw new Error("Simulated API failure");
      }

      const timestamp = Date.now();
      const updatedPositions = protocol.basePositions.map(basePos => {
        const realTimeData = generateRealTimeData(basePos, timestamp);

        return {
          id: basePos.id,
          protocol: protocolKey,
          protocolName: protocol.name,
          protocolIcon: protocol.icon,
          protocolColor: protocol.color,
          asset: basePos.asset,
          assetSymbol: basePos.assetSymbol,
          assetDecimals: basePos.assetDecimals,
          balance: basePos.baseBalance,
          balanceUSD: basePos.baseBalanceUSD,
          apy: realTimeData.apy,
          apyType: basePos.apyType,
          yieldEarned: realTimeData.yieldEarned,
          yieldEarnedUSD: realTimeData.yieldEarnedUSD,
          lastUpdated: realTimeData.lastUpdated,
          isActive: true,
        };
      });

      const protocolData: ProtocolData = {
        name: protocol.name,
        icon: protocol.icon,
        color: protocol.color,
        totalValue: updatedPositions.reduce((sum, p) => sum + p.balanceUSD, 0),
        totalYield: updatedPositions.reduce((sum, p) => sum + p.yieldEarnedUSD, 0),
        positions: updatedPositions,
        isConnected: true,
        lastSync: new Date(),
      };

      // Cache the data
      setCachedData(cacheKey, protocolData);

      // Update cache status
      updateCacheStatus(protocolKey, {
        errorCount: 0,
        isStale: false
      });

      // Clear any previous errors
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[protocolKey];
        return newErrors;
      });

      return protocolData;

    } catch (error) {
      const currentRetries = cache[cacheKey]?.retries || 0;

      if (currentRetries < CACHE_CONFIG.MAX_RETRIES) {
        // Retry with exponential backoff
        const retryDelay = CACHE_CONFIG.RETRY_DELAY * Math.pow(2, currentRetries);

        setTimeout(() => {
          fetchProtocolData(protocolKey, true);
        }, retryDelay);

        setCachedData(cacheKey, cache[cacheKey]?.data || null, currentRetries + 1);
      } else {
        // Max retries reached, mark as failed
        updateCacheStatus(protocolKey, {
          errorCount: (cacheStatus[protocolKey]?.errorCount || 0) + 1,
          isStale: true
        });

        setErrors(prev => ({
          ...prev,
          [protocolKey]: error instanceof Error ? error.message : "Unknown error"
        }));

        // Return cached data if available, otherwise return failed protocol
        if (cache[cacheKey]?.data) {
          return {
            ...cache[cacheKey].data,
            isConnected: false,
            error: error instanceof Error ? error.message : "Unknown error"
          };
        }

        return {
          ...protocol,
          positions: [],
          totalValue: 0,
          totalYield: 0,
          isConnected: false,
          lastSync: new Date(),
          error: error instanceof Error ? error.message : "Unknown error"
        };
      }
    }
  }, [address, getCachedData, setCachedData, updateCacheStatus, cacheStatus, cache, generateRealTimeData]);

  // Refresh all protocols with parallel execution
  const refreshAllProtocols = useCallback(async (forceRefresh: boolean = false) => {
    if (!address || !isConnected) return;

    setIsLoading(true);

    try {
      const protocolKeys = Object.keys(MOCK_PROTOCOLS);

      // Execute all protocol fetches in parallel
      const results = await Promise.allSettled(
        protocolKeys.map(key => fetchProtocolData(key, forceRefresh))
      );

      const newProtocolsData: Record<string, ProtocolData> = {};

      results.forEach((result, index) => {
        const protocolKey = protocolKeys[index];

        if (result.status === "fulfilled" && result.value) {
          newProtocolsData[protocolKey] = result.value;
        } else {
          // Handle failed protocols
          const failedProtocol = MOCK_PROTOCOLS[protocolKey as keyof typeof MOCK_PROTOCOLS];
          newProtocolsData[protocolKey] = {
            ...failedProtocol,
            positions: [],
            totalValue: 0,
            totalYield: 0,
            isConnected: false,
            lastSync: new Date(),
            error: "Failed to fetch data"
          };
        }
      });

      setProtocolsData(newProtocolsData);
      setLastRefresh(new Date());

    } catch (error) {
      console.error("Failed to refresh protocol data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [address, isConnected, fetchProtocolData]);

  // Auto-refresh cache status and detect stale data
  useEffect(() => {
    const interval = setInterval(() => {
      setCacheStatus(prev => {
        const now = Date.now();
        return Object.fromEntries(
          Object.entries(prev).map(([key, status]) => {
            const cacheAge = now - status.lastSync.getTime();
            const isStale = cacheAge > CACHE_CONFIG.STALE_THRESHOLD;

            return [
              key,
              {
                ...status,
                cacheAge,
                isStale,
              }
            ];
          })
        );
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Auto-refresh stale data
  useEffect(() => {
    const staleProtocols = Object.entries(cacheStatus)
      .filter(([_, status]) => status.isStale)
      .map(([key, _]) => key);

    if (staleProtocols.length > 0 && !isLoading) {
      console.log(`Auto-refreshing stale protocols: ${staleProtocols.join(", ")}`);
      staleProtocols.forEach(key => {
        fetchProtocolData(key, true);
      });
    }
  }, [cacheStatus, isLoading, fetchProtocolData]);

  // Initial data fetch
  useEffect(() => {
    if (address && isConnected) {
      refreshAllProtocols();
    }
  }, [address, isConnected, refreshAllProtocols]);

  // Calculate yield summary
  const yieldSummary = useMemo((): YieldSummary => {
    const allPositions = Object.values(protocolsData).flatMap(p => p.positions);
    const activePositions = allPositions.filter(p => p.isActive);

    const totalValueLocked = activePositions.reduce((sum, p) => sum + p.balanceUSD, 0);
    const totalYieldEarned = activePositions.reduce((sum, p) => sum + p.yieldEarnedUSD, 0);
    const averageAPY = activePositions.length > 0
      ? activePositions.reduce((sum, p) => sum + p.apy, 0) / activePositions.length
      : 0;

    // Simulate gas fees (in real implementation, this would come from transaction history)
    const totalGasFees = activePositions.length * 0.5; // $0.50 per position
    const netYield = totalYieldEarned - totalGasFees;

    return {
      totalValueLocked,
      totalYieldEarned,
      averageAPY,
      activeProtocols: Object.values(protocolsData).filter(p => p.isConnected).length,
      totalPositions: activePositions.length,
      totalGasFees,
      netYield,
    };
  }, [protocolsData]);

  return {
    // Data
    protocolsData,
    yieldSummary,
    cacheStatus,
    errors,

    // State
    isLoading,
    lastRefresh,

    // Actions
    refreshAllProtocols,
    fetchProtocolData,

    // Utilities
    getCachedData,
    setCachedData,
  };
};
