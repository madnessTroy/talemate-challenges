import { MultiSendTool } from "~~/components/MultiSendTool";

export default function MultiSendPage() {
  return (
    <>
      <div className="flex-grow bg-base-300 w-full px-8 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-center mb-4">Multi-Send Tool</h1>
            <p className="text-center text-lg text-gray-600 max-w-3xl mx-auto">
              Challenge 002: Multi-Send Tool - Efficiently send tokens to multiple recipients in a single transaction
              with gas optimization and transaction status tracking on Arbitrum Stylus.
            </p>
          </div>

          <MultiSendTool />
        </div>
      </div>
    </>
  );
}
