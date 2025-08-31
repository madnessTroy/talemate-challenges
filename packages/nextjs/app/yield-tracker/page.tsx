import { YieldTracker } from "~~/components/YieldTracker";

export default function YieldTrackerPage() {
  return (
    <>
      <div className="flex-grow bg-base-300 w-full px-8 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-center mb-4">Cross-Protocol Yield Tracker</h1>
            <p className="text-center text-lg text-gray-600 max-w-3xl mx-auto">
              Challenge 003: Advanced dashboard aggregating data from multiple DeFi protocols with real-time yield calculations,
              efficient data fetching, and smart caching on Arbitrum Stylus.
            </p>
          </div>

          <YieldTracker />
        </div>
      </div>
    </>
  );
}
