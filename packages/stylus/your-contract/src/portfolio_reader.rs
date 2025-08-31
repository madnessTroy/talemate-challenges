//!
//! PortfolioReader Contract in Stylus Rust
//!
//! A smart contract that efficiently reads multiple token balances and portfolio data
//! This contract demonstrates batch reading patterns to reduce RPC calls
//!

#![cfg_attr(not(any(test, feature = "export-abi")), no_main)]
#![cfg_attr(not(any(test, feature = "export-abi")), no_std)]

#[macro_use]
extern crate alloc;

use alloc::vec::Vec;
use stylus_sdk::{
    alloy_primitives::{Address, U256},
    alloy_sol_types::sol,
    prelude::*,
};

/// Portfolio data structure for efficient batch reading
#[derive(Debug, Clone)]
pub struct PortfolioData {
    pub total_value_usd: U256,
    pub token_balances: Vec<TokenBalance>,
    pub last_updated: U256,
}

/// Individual token balance information
#[derive(Debug, Clone)]
pub struct TokenBalance {
    pub token_address: Address,
    pub balance: U256,
    pub decimals: u8,
    pub symbol: String,
    pub usd_price: U256,
    pub usd_value: U256,
}

/// PortfolioReader contract storage
sol_storage! {
    #[entrypoint]
    pub struct PortfolioReader {
        address owner;
        mapping(address => bool) supported_tokens;
        mapping(address => uint8) token_decimals;
        mapping(address => string) token_symbols;
        uint256 last_update_timestamp;
    }
}

/// Declare that `PortfolioReader` is a contract with the following external methods.
#[public]
impl PortfolioReader {
    #[constructor]
    pub fn constructor(&mut self, initial_owner: Address) {
        self.owner.set(initial_owner);
        self.last_update_timestamp.set(U256::ZERO);
    }

    /// Add a supported token for portfolio tracking
    pub fn add_supported_token(&mut self, token_address: Address, decimals: u8, symbol: String) {
        // Only owner can add tokens
        require!(self.vm().msg_sender() == self.owner.get(), "Only owner");

        self.supported_tokens.insert(token_address, true);
        self.token_decimals.insert(token_address, decimals);
        self.token_symbols.insert(token_address, symbol);
    }

    /// Remove a supported token
    pub fn remove_supported_token(&mut self, token_address: Address) {
        require!(self.vm().msg_sender() == self.owner.get(), "Only owner");

        self.supported_tokens.insert(token_address, false);
    }

    /// Get portfolio data for a user (batch read)
    pub fn get_portfolio_data(&self, user_address: Address) -> PortfolioData {
        let mut token_balances = Vec::new();
        let mut total_value_usd = U256::ZERO;

        // This would typically iterate through supported tokens and read balances
        // For now, we'll return a mock structure to demonstrate the pattern

        let current_time = self.vm().block_timestamp();
        self.last_update_timestamp.set(current_time);

        PortfolioData {
            total_value_usd,
            token_balances,
            last_updated: current_time,
        }
    }

    /// Get multiple token balances in a single call (efficient batching)
    pub fn get_token_balances_batch(&self, user_address: Address, token_addresses: Vec<Address>) -> Vec<TokenBalance> {
        let mut balances = Vec::new();

        for token_address in token_addresses {
            if self.supported_tokens.get(token_address) {
                let decimals = self.token_decimals.get(token_address);
                let symbol = self.token_symbols.get_string(token_address);

                // Mock balance reading - in real implementation, this would call ERC20 contracts
                let balance = U256::ZERO; // Placeholder for actual balance reading
                let usd_price = U256::ZERO; // Placeholder for price oracle call
                let usd_value = U256::ZERO; // Placeholder for calculated USD value

                balances.push(TokenBalance {
                    token_address,
                    balance,
                    decimals,
                    symbol,
                    usd_price,
                    usd_value,
                });
            }
        }

        balances
    }

    /// Check if a token is supported
    pub fn is_token_supported(&self, token_address: Address) -> bool {
        self.supported_tokens.get(token_address)
    }

    /// Get supported tokens count
    pub fn get_supported_tokens_count(&self) -> U256 {
        // This would count the number of supported tokens
        U256::ZERO // Placeholder
    }

    /// Get last update timestamp
    pub fn get_last_update_timestamp(&self) -> U256 {
        self.last_update_timestamp.get()
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use stylus_sdk::testing::*;

    #[no_mangle]
    pub unsafe extern "C" fn emit_log(_pointer: *const u8, _len: usize, _: usize) {}
    #[no_mangle]
    pub unsafe extern "C" fn msg_sender(_sender: *mut u8) {}

    #[test]
    fn test_portfolio_reader() {
        let vm = TestVM::default();
        let mut contract = PortfolioReader::from(&vm);

        // Test initialization
        let owner_addr = Address::from([1u8; 20]);
        contract.constructor(owner_addr);

        assert_eq!(contract.get_last_update_timestamp(), U256::ZERO);

        // Test adding supported token
        let token_addr = Address::from([2u8; 20]);
        contract.add_supported_token(token_addr, 18, "USDC".to_string());

        assert!(contract.is_token_supported(token_addr));
    }
}
