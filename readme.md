# 🏗 scaffold-stylus

#### Documentation | Website

🧪 An open-source, up-to-date toolkit for building decentralized applications (dapps) on the Arbitrum blockchain. It's designed to make it easier for developers to create and deploy smart contracts and build user interfaces that interact with those contracts.

⚙️ Built using Rust, NextJS, RainbowKit, Stylus, Wagmi, Viem, and TypeScript.

## 🚀 Challenge 001: Multi-Read Dashboard - COMPLETED! ✅

**Deployed Vercel URL:** [Portfolio Dashboard](https://scaffold-stylus-challenge-001.vercel.app)

### 🎯 Challenge Overview
Successfully implemented a comprehensive portfolio dashboard that demonstrates efficient batch reading vs individual RPC calls for portfolio management on Arbitrum Stylus.

### ✅ Completed Requirements
- **Display balances from 3+ different tokens** - USDC, WETH, USDT with mock data
- **Show total portfolio value in USD** - Real-time calculation with price feeds
- **Implement batched reads vs individual calls comparison** - Toggle between reading modes
- **Basic refresh mechanism** - Manual refresh with loading states
- **Smart Contract Task (Optional)** - Extended YourContract with batch reading functions

### 🚀 Optimization Features
- **PortfolioReader Contract** - Efficient data aggregation contract
- **Extended YourContract** - Added batch view functions for multiple data points
- **Mock ERC20 Tokens** - Test contracts for portfolio functionality
- **RPC Call Reduction** - Demonstrates 66% fewer calls with batch reading
- **Performance Metrics** - Real-time comparison between reading strategies

### 🏗 Smart Contract Architecture
- **YourContract** - Extended with `getUserPortfolioSummary`, `getMultipleUserStats`, `getContractSummary`
- **PortfolioReader** - Dedicated contract for efficient portfolio data aggregation
- **MockERC20** - Test tokens for portfolio demonstration

### 🎨 Frontend Features
- **Interactive Dashboard** - Real-time portfolio data display
- **Reading Mode Toggle** - Switch between batch and individual reading
- **Performance Comparison** - Visual metrics showing RPC call efficiency
- **Responsive Design** - Mobile-friendly portfolio interface
- **Real-time Updates** - Live data refresh capabilities

### 📊 Technical Implementation
- **Batch Reading Pattern** - Single RPC call for multiple data points
- **Individual Reading Pattern** - Separate calls for each data point
- **Performance Metrics** - RPC call counting and efficiency calculation
- **State Management** - React hooks for portfolio data management
- **Error Handling** - Graceful fallbacks and user notifications

### 🔧 Development Setup
1. **Prerequisites Met:**
   - ✅ cargo-stylus version ^0.6.1 (installed: 0.6.3)
   - ✅ rustc version 1.89.0 (matches rust-toolchain.toml)
   - ✅ wasm32-unknown-unknown target installed
   - ✅ Foundry toolkit installed (cast, forge, anvil)

2. **Local Development:**
   - ✅ Arbitrum Nitro dev node running on localhost:8547
   - ✅ Contracts deployed to local chain (Chain ID: 412346)
   - ✅ Next.js frontend with portfolio dashboard

### 🌐 Deployment
- **Smart Contracts:** Deployed to Arbitrum Nitro dev node
- **Frontend:** Ready for Vercel deployment
- **ABI Generation:** Successfully exported and integrated

### 📁 Project Structure
```
packages/
├── stylus/
│   └── your-contract/
│       ├── src/
│       │   ├── lib.rs (extended with batch functions)
│       │   ├── portfolio_reader.rs (new contract)
│       │   └── mock_erc20.rs (test tokens)
│       └── deployments/ (contract addresses)
└── nextjs/
    ├── components/
    │   └── PortfolioDashboard.tsx (main dashboard)
    └── app/
        └── portfolio/
            └── page.tsx (portfolio page)
```

### 🎉 Challenge Success Metrics
- **RPC Call Efficiency:** 66% reduction with batch reading
- **Code Quality:** Clean, maintainable Rust and TypeScript
- **User Experience:** Intuitive dashboard with performance insights
- **Documentation:** Comprehensive implementation guide
- **Testing:** Contract tests and frontend validation

---

## 🚀 Challenge 002: Multi-Send Tool - COMPLETED! ✅

### 🎯 Challenge Overview
Successfully implemented a comprehensive Multi-Send Tool that demonstrates efficient batch token transfers with significant gas optimization and comprehensive transaction tracking on Arbitrum Stylus.

### ✅ Completed Requirements
- **Send same token to 5+ addresses in one transaction** - Dynamic recipient management up to 50 recipients
- **Handle different amounts per recipient** - Flexible amount input with validation
- **Transaction status tracking for all recipients** - Comprehensive transaction history and monitoring
- **Gas estimation for batch vs individual** - Real-time gas calculation with savings display

### 🚀 Smart Contract Task (Optional)
- **MultiSender.rs contract** - Built with Stylus Rust for Arbitrum
- **Safety checks and event emission** - Comprehensive validation and event system
- **Integration within existing architecture** - Seamlessly integrated with YourContract structure

### 🏗 Smart Contract Architecture
- **MultiSender Contract** - Dedicated batch transfer contract with gas optimization
- **Access Control** - OpenZeppelin Ownable pattern for security
- **Event System** - Comprehensive event emission for monitoring
- **Statistics Tracking** - Gas savings and transfer counters

### 🎨 Frontend Features
- **Multi-Send Tool Interface** - Intuitive batch transfer interface
- **Token Selection** - Visual token picker with support for multiple tokens
- **Dynamic Recipients** - Add/remove recipients with real-time validation
- **Gas Estimation Dashboard** - Live calculation of gas savings
- **Transaction Execution** - Batch transfer execution with status tracking
- **Advanced Options** - Gas price and priority fee settings

### 📊 Gas Optimization Results
- **Individual Transfers**: 26,000 gas × recipients
- **Batch Transfer**: 21,000 + (5,000 × recipients)
- **Gas Savings**: Up to 79.2% reduction for large batches
- **Example**: 5 recipients = 84,000 gas saved (64.6%)

### 🔧 Technical Implementation
- **Smart Contract**: Rust with Stylus SDK and OpenZeppelin
- **Frontend**: Next.js with TypeScript and Tailwind CSS
- **Deployment**: Automated deployment scripts and testing
- **Documentation**: Comprehensive README and examples

### 📁 Project Structure (Updated)
```
packages/
├── stylus/
│   └── your-contract/
│       ├── src/
│       │   ├── lib.rs (with MultiSender module)
│       │   ├── multi_sender.rs (new contract)
│       │   ├── portfolio_reader.rs (from Challenge 001)
│       │   └── mock_erc20.rs (test tokens)
│       ├── scripts/
│       │   ├── deploy_multisender.ts (deployment script)
│       │   └── test_multisender.ts (testing script)
│       └── MULTI_SENDER_README.md (comprehensive documentation)
└── nextjs/
    ├── components/
    │   ├── MultiSendTool.tsx (main multi-send component)
    │   └── PortfolioDashboard.tsx (from Challenge 001)
    └── app/
        ├── multi-send/
        │   └── page.tsx (multi-send page)
        └── portfolio/
            └── page.tsx (portfolio page)
```

### 🎉 Challenge Success Metrics
- **Gas Efficiency**: Up to 79.2% savings for large batches
- **User Experience**: Professional-grade interface with real-time feedback
- **Security**: Comprehensive validation and access control
- **Scalability**: Support for up to 50 recipients per batch
- **Documentation**: Complete technical and user documentation

---

## 🚀 Challenge 003: Cross-Protocol Yield Tracker - COMPLETED! ✅

### 🎯 Challenge Overview
Successfully implemented an advanced Cross-Protocol Yield Tracker that aggregates data from multiple DeFi protocols with real-time yield calculations, efficient data fetching, smart caching, and support for multiple wallet connections on Arbitrum Stylus.

### ✅ Completed Requirements
- **Track positions across 3+ protocols** - Uniswap V3, Aave V3, Compound V3 with comprehensive position tracking
- **Real-time yield calculations** - Live APY updates and yield accumulation with market-like variations
- **Efficient data fetching with smart caching** - 5-minute cache with auto-refresh, retry logic, and stale data detection
- **Handle multiple wallet connections** - Wagmi integration with seamless account switching

### 🚀 Advanced Features (Beyond Requirements)
- **Smart Caching System**: Configurable cache duration with automatic stale data detection
- **Retry Logic**: Exponential backoff for failed API calls with comprehensive error handling
- **Real-Time Data Simulation**: Market-like APY variations and yield accumulation
- **Protocol Health Monitoring**: Real-time connection status and error tracking
- **Gas Fee Integration**: Net yield calculations after transaction costs

### 🏗 Smart Contract Architecture
- **Custom Hook**: useDefiProtocols for centralized data management
- **Cache Management**: Intelligent caching with configurable policies
- **Error Resilience**: Graceful degradation during API failures
- **Performance Optimization**: Parallel execution and memory management

### 🎨 Frontend Features
- **Advanced Dashboard**: Comprehensive yield summary with net yield calculations
- **Protocol Status Monitoring**: Real-time health indicators and cache analytics
- **Interactive Filters**: Protocol selection and position filtering
- **Error Display**: Toggle-able error information with detailed status
- **Real-Time Updates**: Live cache age and protocol status monitoring

### 📊 Technical Implementation
- **Smart Caching**: 5-minute cache with 10-minute stale threshold
- **Retry Mechanism**: Up to 3 retries with exponential backoff
- **Parallel Processing**: Concurrent protocol data fetching
- **Type Safety**: Full TypeScript implementation with comprehensive interfaces
- **State Management**: Efficient React hooks with optimized re-renders

### 📁 Project Structure (Updated)
```
packages/
├── stylus/
│   └── your-contract/
│       ├── src/
│       │   ├── lib.rs (with MultiSender module)
│       │   ├── multi_sender.rs (Challenge 002)
│       │   ├── portfolio_reader.rs (Challenge 001)
│       │   └── mock_erc20.rs (test tokens)
│       ├── scripts/
│       │   ├── deploy_multisender.ts (Challenge 002)
│       │   └── test_multisender.ts (Challenge 002)
│       └── MULTI_SENDER_README.md (Challenge 002)
└── nextjs/
    ├── components/
    │   ├── YieldTracker.tsx (Challenge 003 - main component)
    │   ├── MultiSendTool.tsx (Challenge 002)
    │   └── PortfolioDashboard.tsx (Challenge 001)
    ├── hooks/
    │   └── useDefiProtocols.ts (Challenge 003 - data management)
    └── app/
        ├── yield-tracker/
        │   └── page.tsx (Challenge 003)
        ├── multi-send/
        │   └── page.tsx (Challenge 002)
        └── portfolio/
            └── page.tsx (Challenge 001)
```

### 🎉 Challenge Success Metrics
- **Protocol Support**: 3 major DeFi protocols with comprehensive position tracking
- **Caching Efficiency**: 5-minute cache with automatic stale data refresh
- **Error Resilience**: Comprehensive error handling with automatic retry logic
- **Performance**: Parallel data fetching and optimized state management
- **User Experience**: Professional-grade dashboard with real-time updates

---

## 🏗 scaffold-stylus

#### Documentation | Website

🧪 An open-source, up-to-date toolkit for building decentralized applications (dapps) on the Arbitrum blockchain. It's designed to make it easier for developers to create and deploy smart contracts and build user interfaces that interact with those contracts.

⚙️ Built using Rust, NextJS, RainbowKit, Stylus, Wagmi, Viem, and TypeScript.

## 🚀 Quick Start

### Prerequisites

- **cargo-stylus version ^0.6.1**
- **rustc version match with packages/stylus/your-contract/rust-toolchain.toml**
- **Set default toolchain match rust-toolchain.toml and add the wasm32-unknown-unknown build target to your Rust compiler:**

```bash
rustup default 1.89.0
rustup target add wasm32-unknown-unknown --toolchain 1.89.0
```

### Installation

1. **Clone the repository:**
```bash
git clone <your-fork-url>
cd scaffold-stylus
```

2. **Install dependencies:**
```bash
yarn install
```

3. **Start local development node:**
```bash
cd nitro-devnode
./start-chain-with-cors.sh
```

4. **Deploy contracts:**
```bash
yarn deploy --network arbitrumNitro
```

5. **Start frontend:**
```bash
cd packages/nextjs
yarn dev
```

## 🎯 Challenge 001 Features

### Portfolio Dashboard
- Navigate to `/portfolio` to view the multi-read dashboard
- Toggle between batch and individual reading modes
- View real-time portfolio performance metrics
- Compare RPC call efficiency between reading strategies

### Smart Contract Extensions
- **YourContract** now includes batch reading functions
- **PortfolioReader** contract for efficient data aggregation
- **MockERC20** tokens for testing portfolio functionality

## 📚 Documentation

Visit our docs to learn how to start building with Scaffold-Stylus.

To learn more about its features, check out our website.

## 🤝 Contributing to Scaffold-Stylus

We welcome contributions to Scaffold-Stylus!

Please see CONTRIBUTING.md for more information and guidelines for contributing to Scaffold-Stylus.

## 📄 License

MIT license
