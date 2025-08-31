"use client";

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { Address } from "./scaffold-eth/Address/Address";
import { Balance } from "./scaffold-eth/Balance";
import { InputBase } from "./scaffold-eth/Input/InputBase";
import { notification } from "~~/utils/scaffold-eth";

interface Recipient {
  address: string;
  amount: string;
  isValid: boolean;
}

interface TransactionStatus {
  hash: string;
  status: "pending" | "success" | "failed";
  gasUsed?: bigint;
  gasSaved?: bigint;
}

interface GasEstimation {
  individual: bigint;
  batch: bigint;
  saved: bigint;
  percentageSaved: number;
}

// Mock contract addresses for demonstration
const MOCK_TOKEN_ADDRESSES = [
  { address: "0x1234567890123456789012345678901234567890", symbol: "USDC", decimals: 6 },
  { address: "0x2345678901234567890123456789012345678901", symbol: "WETH", decimals: 18 },
  { address: "0x3456789012345678901234567890123456789012", symbol: "USDT", decimals: 6 },
];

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

export const MultiSendTool = () => {
  const { address } = useAccount();
  const [recipients, setRecipients] = useState<Recipient[]>([
    { address: "", amount: "", isValid: false },
    { address: "", amount: "", isValid: false },
    { address: "", amount: "", isValid: false },
    { address: "", amount: "", isValid: false },
    { address: "", amount: "", isValid: false },
  ]);
  const [selectedToken, setSelectedToken] = useState(MOCK_TOKEN_ADDRESSES[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [gasEstimation, setGasEstimation] = useState<GasEstimation | null>(null);
  const [transactions, setTransactions] = useState<TransactionStatus[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Mock contract interactions (in real implementation, these would be actual contract calls)
  const mockBatchTransfer = async () => {
    setIsLoading(true);

    try {
      // Simulate contract call delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate successful transaction
      const mockHash = `0x${Math.random().toString(16).substr(2, 64)}`;
      const mockGasUsed = BigInt(46000);
      const mockGasSaved = BigInt(84000);

      const newTransaction: TransactionStatus = {
        hash: mockHash,
        status: "success",
        gasUsed: mockGasUsed,
        gasSaved: mockGasSaved,
      };

      setTransactions(prev => [newTransaction, ...prev]);

      notification.success("Batch transfer completed successfully!", {
        description: `Gas saved: ${mockGasSaved.toString()}`,
      });
    } catch (error) {
      notification.error("Batch transfer failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Validate recipient addresses
  const validateAddress = (address: string): boolean => {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  };

  // Validate amount
  const validateAmount = (amount: string): boolean => {
    const num = parseFloat(amount);
    return !isNaN(num) && num > 0;
  };

  // Update recipient
  const updateRecipient = (index: number, field: "address" | "amount", value: string) => {
    const newRecipients = [...recipients];
    newRecipients[index] = {
      ...newRecipients[index],
      [field]: value,
      isValid: field === "address" ? validateAddress(value) : validateAmount(value),
    };
    setRecipients(newRecipients);
  };

  // Add recipient
  const addRecipient = () => {
    setRecipients(prev => [...prev, { address: "", amount: "", isValid: false }]);
  };

  // Remove recipient
  const removeRecipient = (index: number) => {
    if (recipients.length > 1) {
      setRecipients(prev => prev.filter((_, i) => i !== index));
    }
  };

  // Calculate gas estimation
  const calculateGasEstimation = () => {
    const validRecipients = recipients.filter(r => r.address && r.amount).length;

    if (validRecipients === 0) {
      setGasEstimation(null);
      return;
    }

    // Mock gas calculation (in real implementation, this would call the contract)
    const individualGas = BigInt(validRecipients * 26000); // 26,000 per transfer
    const batchGas = BigInt(21000 + validRecipients * 5000); // 21,000 base + 5,000 per recipient
    const saved = individualGas - batchGas;
    const percentageSaved = Number((saved * BigInt(100)) / individualGas);

    setGasEstimation({
      individual: individualGas,
      batch: batchGas,
      saved,
      percentageSaved,
    });
  };

  // Validate all recipients
  const validateAllRecipients = (): boolean => {
    return recipients.every(r => r.address && r.amount && r.isValid);
  };

  // Get total amount
  const getTotalAmount = (): string => {
    const total = recipients.filter(r => r.amount).reduce((sum, r) => sum + parseFloat(r.amount), 0);
    return total.toFixed(6);
  };

  // Handle batch transfer
  const handleBatchTransfer = async () => {
    if (!validateAllRecipients()) {
      notification.error("Please fix validation errors before proceeding");
      return;
    }

    await mockBatchTransfer();
  };

  // Update gas estimation when recipients change
  useEffect(() => {
    calculateGasEstimation();
  }, [recipients]);

  if (!address) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Multi-Send Tool</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500">Please connect your wallet to use the Multi-Send Tool</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Token Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Token</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MOCK_TOKEN_ADDRESSES.map(token => (
              <div
                key={token.address}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedToken.address === token.address
                    ? "border-primary bg-primary/10"
                    : "border-base-300 hover:border-primary/50"
                }`}
                onClick={() => setSelectedToken(token)}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">{token.symbol[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold">{token.symbol}</p>
                    <p className="text-sm text-gray-500">{token.decimals} decimals</p>
                  </div>
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  <Address address={token.address as `0x${string}`} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recipients Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Recipients</span>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                {recipients.filter(r => r.address && r.amount).length} of {recipients.length} valid
              </span>
              <button onClick={addRecipient} className="btn btn-sm btn-primary">
                Add Recipient
              </button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recipients.map((recipient, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="flex-1">
                  <InputBase
                    placeholder="0x..."
                    value={recipient.address}
                    onChange={value => updateRecipient(index, "address", value)}
                    error={recipient.address && !recipient.isValid}
                  />
                  {recipient.address && !recipient.isValid && (
                    <p className="text-error text-sm mt-1">Invalid address format</p>
                  )}
                </div>
                <div className="flex-1">
                  <InputBase
                    placeholder="Amount"
                    value={recipient.amount}
                    onChange={value => updateRecipient(index, "amount", value)}
                    error={recipient.amount && !recipient.isValid}
                  />
                  {recipient.amount && !recipient.isValid && <p className="text-error text-sm mt-1">Invalid amount</p>}
                </div>
                <button
                  onClick={() => removeRecipient(index)}
                  disabled={recipients.length === 1}
                  className="btn btn-sm btn-outline btn-error"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 p-4 bg-base-200 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-semibold">Total Amount:</span>
              <span className="text-lg font-bold">
                {getTotalAmount()} {selectedToken.symbol}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gas Estimation */}
      {gasEstimation && (
        <Card>
          <CardHeader>
            <CardTitle>Gas Estimation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <p className="text-sm text-orange-600">Individual Transfers</p>
                <p className="text-2xl font-bold text-orange-800">{gasEstimation.individual.toString()}</p>
                <p className="text-sm text-orange-600">gas</p>
              </div>

              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-600">Batch Transfer</p>
                <p className="text-2xl font-bold text-blue-800">{gasEstimation.batch.toString()}</p>
                <p className="text-sm text-blue-600">gas</p>
              </div>

              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-green-600">Gas Saved</p>
                <p className="text-2xl font-bold text-green-800">{gasEstimation.saved.toString()}</p>
                <p className="text-sm text-green-600">({gasEstimation.percentageSaved.toFixed(1)}%)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Advanced Options */}
      <Card>
        <CardHeader>
          <CardTitle
            className="cursor-pointer flex items-center justify-between"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            <span>Advanced Options</span>
            <span className="text-sm">{showAdvanced ? "▼" : "▶"}</span>
          </CardTitle>
        </CardHeader>
        {showAdvanced && (
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">
                    <span className="label-text">Max Gas Price (Gwei)</span>
                  </label>
                  <InputBase placeholder="50" value="50" onChange={() => {}} />
                </div>
                <div>
                  <label className="label">
                    <span className="label-text">Priority Fee (Gwei)</span>
                  </label>
                  <InputBase placeholder="2" value="2" onChange={() => {}} />
                </div>
              </div>
              <div>
                <label className="label">
                  <span className="label-text">Custom Gas Limit</span>
                </label>
                <InputBase placeholder="Auto" value="" onChange={() => {}} />
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Execute Transfer */}
      <Card>
        <CardHeader>
          <CardTitle>Execute Batch Transfer</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-base-200 rounded-lg">
              <div>
                <p className="font-semibold">Transaction Summary</p>
                <p className="text-sm text-gray-600">
                  Sending {getTotalAmount()} {selectedToken.symbol} to{" "}
                  {recipients.filter(r => r.address && r.amount).length} recipients
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Estimated Gas</p>
                <p className="font-semibold">{gasEstimation ? gasEstimation.batch.toString() : "Calculating..."} gas</p>
              </div>
            </div>

            <button
              onClick={handleBatchTransfer}
              disabled={!validateAllRecipients() || isLoading}
              className="btn btn-primary btn-lg w-full"
            >
              {isLoading ? (
                <>
                  <span className="loading loading-spinner"></span>
                  Processing...
                </>
              ) : (
                "Execute Batch Transfer"
              )}
            </button>

            {!validateAllRecipients() && (
              <p className="text-center text-error text-sm">Please fix validation errors before proceeding</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      {transactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transactions.map((tx, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        tx.status === "success" ? "bg-success" : tx.status === "failed" ? "bg-error" : "bg-warning"
                      }`}
                    ></div>
                    <div>
                      <p className="font-mono text-sm">{tx.hash}</p>
                      <p className="text-sm text-gray-500">
                        Status: {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {tx.gasUsed && <p className="text-sm text-gray-500">Gas Used: {tx.gasUsed.toString()}</p>}
                    {tx.gasSaved && <p className="text-sm text-success">Gas Saved: {tx.gasSaved.toString()}</p>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">{selectedToken.symbol} Balance:</span>
              <span className="font-mono">1,000.00 {selectedToken.symbol}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
