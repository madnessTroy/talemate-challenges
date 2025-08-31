"use client";

import { useState, useMemo } from "react";
import { useAccount } from "wagmi";
import { Address } from "./scaffold-eth/Address/Address";
import { Balance } from "./scaffold-eth/Balance";
import { notification } from "~~/utils/scaffold-eth";
import { useDefiProtocols } from "~~/hooks/useDefiProtocols";

// Simple Card components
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

export const YieldTracker = () => {
  const { address, isConnected } = useAccount();

  // State for UI controls
  const [selectedProtocol, setSelectedProtocol] = useState<string>("all");
  const [showInactive, setShowInactive] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  // Use the DeFi protocols hook
  const {
    protocolsData,
    yieldSummary,
    cacheStatus,
    errors,
    isLoading,
    lastRefresh,
    refreshAllProtocols,
    fetchProtocolData,
  } = useDefiProtocols();

  // Filter positions based on selection
  const filteredPositions = useMemo(() => {
    let positions = Object.values(protocolsData).flatMap(p => p.positions);

    if (selectedProtocol !== "all") {
      positions = positions.filter(p => p.protocol === selectedProtocol);
    }

    if (!showInactive) {
      positions = positions.filter(p => p.isActive);
    }

    return positions;
  }, [protocolsData, selectedProtocol, showInactive]);

  // Get available protocols for filtering
  const availableProtocols = useMemo(() => {
    return Object.entries(protocolsData).map(([key, data]) => ({
      key,
      name: data.name,
      icon: data.icon,
      color: data.color,
      isConnected: data.isConnected,
      hasError: !!errors[key],
    }));
  }, [protocolsData, errors]);

  // Handle refresh with notification
  const handleRefresh = async (forceRefresh: boolean = false) => {
    try {
      await refreshAllProtocols(forceRefresh);
      notification.success("Protocol data refreshed successfully!");
    } catch (error) {
      notification.error("Failed to refresh protocol data");
    }
  };

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Cross-Protocol Yield Tracker</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500">Please connect your wallet to view your yield positions</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Yield Summary Dashboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Yield Summary</span>
            <div className="flex items-center space-x-2">
              <button onClick={() => handleRefresh(false)} disabled={isLoading} className="btn btn-sm btn-primary">
                {isLoading ? (
                  <>
                    <span className="loading loading-spinner loading-sm"></span>
                    Refreshing...
                  </>
                ) : (
                  "Refresh All"
                )}
              </button>
              <button onClick={() => handleRefresh(true)} disabled={isLoading} className="btn btn-sm btn-outline">
                Force Refresh
              </button>
              <span className="text-sm text-gray-500">Last updated: {lastRefresh.toLocaleTimeString()}</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600">Total Value Locked</p>
              <p className="text-2xl font-bold text-blue-800">${yieldSummary.totalValueLocked.toFixed(2)}</p>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600">Total Yield Earned</p>
              <p className="text-2xl font-bold text-green-800">${yieldSummary.totalYieldEarned.toFixed(2)}</p>
            </div>

            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-600">Average APY</p>
              <p className="text-2xl font-bold text-purple-800">{yieldSummary.averageAPY.toFixed(2)}%</p>
            </div>

            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <p className="text-sm text-orange-600">Net Yield</p>
              <p className={`text-2xl font-bold ${yieldSummary.netYield >= 0 ? "text-green-800" : "text-red-800"}`}>
                ${yieldSummary.netYield.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500">After gas fees: ${yieldSummary.totalGasFees.toFixed(2)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="text-center p-4 bg-indigo-50 rounded-lg">
              <p className="text-sm text-indigo-600">Active Protocols</p>
              <p className="text-xl font-bold text-indigo-800">
                {yieldSummary.activeProtocols} / {Object.keys(protocolsData).length}
              </p>
            </div>

            <div className="text-center p-4 bg-teal-50 rounded-lg">
              <p className="text-sm text-teal-600">Total Positions</p>
              <p className="text-xl font-bold text-teal-800">{yieldSummary.totalPositions}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Protocol Status & Cache Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Protocol Status & Cache</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowErrors(!showErrors)}
                className={`btn btn-sm ${showErrors ? "btn-error" : "btn-outline"}`}
              >
                {showErrors ? "Hide Errors" : "Show Errors"}
              </button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {availableProtocols.map(({ key, name, icon, color, isConnected, hasError }) => {
              const status = cacheStatus[key];
              const cacheAge = status?.cacheAge ?? 0;
              const isStale = status?.isStale ?? false;
              const error = errors[key];

              return (
                <div
                  key={key}
                  className={`p-4 border rounded-lg ${
                    hasError
                      ? "border-error bg-error/10"
                      : isConnected
                        ? "border-success bg-success/10"
                        : "border-warning bg-warning/10"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{icon}</span>
                      <span className="font-semibold">{name}</span>
                    </div>
                    <div
                      className={`w-3 h-3 rounded-full ${
                        hasError ? "bg-error" : isConnected ? "bg-success" : "bg-warning"
                      }`}
                    ></div>
                  </div>

                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className={hasError ? "text-error" : isConnected ? "text-success" : "text-warning"}>
                        {hasError ? "Error" : isConnected ? "Connected" : "Disconnected"}
                      </span>
                    </div>

                    {status && (
                      <>
                        <div className="flex justify-between">
                          <span>Last Sync:</span>
                          <span>{status.lastSync.toLocaleTimeString()}</span>
                        </div>

                        <div className="flex justify-between">
                          <span>Cache Age:</span>
                          <span className={isStale ? "text-warning" : "text-success"}>
                            {Math.round(cacheAge / 1000)}s
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span>Requests:</span>
                          <span>{status.requestCount}</span>
                        </div>

                        {status.errorCount > 0 && (
                          <div className="flex justify-between">
                            <span>Errors:</span>
                            <span className="text-error">{status.errorCount}</span>
                          </div>
                        )}
                      </>
                    )}

                    {error && showErrors && (
                      <div className="mt-2 p-2 bg-error/20 rounded text-xs text-error">{error}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Position Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Position Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div>
              <label className="label">
                <span className="label-text">Protocol</span>
              </label>
              <select
                value={selectedProtocol}
                onChange={e => setSelectedProtocol(e.target.value)}
                className="select select-bordered w-full max-w-xs"
              >
                <option value="all">All Protocols</option>
                {availableProtocols.map(({ key, name, icon }) => (
                  <option key={key} value={key}>
                    {icon} {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={e => setShowInactive(e.target.checked)}
                className="checkbox"
              />
              <label className="label">
                <span className="label-text">Show Inactive Positions</span>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Positions List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Positions ({filteredPositions.length})
            {selectedProtocol !== "all" && ` - ${protocolsData[selectedProtocol]?.name}`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredPositions.map(position => (
              <div key={position.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-white ${position.protocolColor}`}
                  >
                    <span className="text-xl">{position.protocolIcon}</span>
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="font-semibold">{position.asset}</p>
                      <span
                        className={`badge badge-sm ${
                          position.apyType === "rewards"
                            ? "badge-warning"
                            : position.apyType === "fixed"
                              ? "badge-success"
                              : "badge-info"
                        }`}
                      >
                        {position.apyType}
                      </span>
                    </div>

                    <div className="text-sm text-gray-500">
                      <span>{position.protocolName}</span>
                      <span className="mx-2">•</span>
                      <span>Last updated: {position.lastUpdated.toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <p className="font-semibold">
                        {Number(position.balance) / Math.pow(10, position.assetDecimals)} {position.assetSymbol}
                      </p>
                      <p className="text-sm text-gray-500">${position.balanceUSD.toFixed(2)}</p>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div>
                        <p className={`text-sm font-semibold ${position.apy >= 0 ? "text-success" : "text-error"}`}>
                          {position.apy >= 0 ? "+" : ""}
                          {position.apy.toFixed(2)}% APY
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Yield:</p>
                        <p className={`font-semibold ${position.yieldEarnedUSD >= 0 ? "text-success" : "text-error"}`}>
                          ${position.yieldEarnedUSD.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filteredPositions.length === 0 && (
              <div className="text-center py-8 text-gray-500">No positions found with the current filters</div>
            )}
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
              <Address address={address!} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Network:</span>
              <span className="font-mono">Arbitrum Stylus</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">ETH Balance:</span>
              <Balance address={address!} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
