import { PortfolioDashboard } from "~~/components/PortfolioDashboard";

export default function PortfolioPage() {
  return (
    <>
      <div className="flex-grow bg-base-300 w-full px-8 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-center mb-4">Portfolio Dashboard</h1>
            <p className="text-center text-lg text-gray-600 max-w-3xl mx-auto">
              Challenge 001: Multi-Read Dashboard - Demonstrating efficient batch reading vs individual RPC calls
              for portfolio management on Arbitrum Stylus.
            </p>
          </div>

          <PortfolioDashboard />
        </div>
      </div>
    </>
  );
}
