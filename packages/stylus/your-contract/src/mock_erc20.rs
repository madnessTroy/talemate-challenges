//!
//! Mock ERC20 Token Contract for Portfolio Testing
//!
//! A simple ERC20 implementation for testing portfolio dashboard functionality
//!

#![cfg_attr(not(any(test, feature = "export-abi")), no_main)]
#![cfg_attr(not(any(test, feature = "export-abi")), no_std)]

#[macro_use]
extern crate alloc;

use alloc::string::String;
use stylus_sdk::{
    alloy_primitives::{Address, U256},
    alloy_sol_types::sol,
    prelude::*,
};

/// Mock ERC20 token contract
sol_storage! {
    #[entrypoint]
    pub struct MockERC20 {
        string name;
        string symbol;
        uint8 decimals;
        uint256 total_supply;
        mapping(address => uint256) balance_of;
        mapping(address => mapping(address => uint256)) allowance;
        address owner;
    }
}

/// Declare that `MockERC20` is a contract with the following external methods.
#[public]
impl MockERC20 {
    #[constructor]
    pub fn constructor(&mut self, token_name: String, token_symbol: String, token_decimals: u8, initial_supply: U256) {
        self.name.set_str(&token_name);
        self.symbol.set_str(&token_symbol);
        self.decimals.set(token_decimals);
        self.total_supply.set(initial_supply);

        let deployer = self.vm().msg_sender();
        self.owner.set(deployer);
        self.balance_of.insert(deployer, initial_supply);
    }

    /// Get token name
    pub fn name(&self) -> String {
        self.name.get_string()
    }

    /// Get token symbol
    pub fn symbol(&self) -> String {
        self.symbol.get_string()
    }

    /// Get token decimals
    pub fn decimals(&self) -> u8 {
        self.decimals.get()
    }

    /// Get total supply
    pub fn total_supply(&self) -> U256 {
        self.total_supply.get()
    }

    /// Get balance of address
    pub fn balance_of(&self, account: Address) -> U256 {
        self.balance_of.get(account)
    }

    /// Transfer tokens
    pub fn transfer(&mut self, to: Address, amount: U256) -> bool {
        let sender = self.vm().msg_sender();
        let sender_balance = self.balance_of.get(sender);

        require!(sender_balance >= amount, "Insufficient balance");
        require!(to != Address::ZERO, "Transfer to zero address");

        self.balance_of.insert(sender, sender_balance - amount);
        let to_balance = self.balance_of.get(to);
        self.balance_of.insert(to, to_balance + amount);

        true
    }

    /// Mint tokens (owner only)
    pub fn mint(&mut self, to: Address, amount: U256) -> bool {
        require!(self.vm().msg_sender() == self.owner.get(), "Only owner can mint");

        let to_balance = self.balance_of.get(to);
        self.balance_of.insert(to, to_balance + amount);

        let current_supply = self.total_supply.get();
        self.total_supply.set(current_supply + amount);

        true
    }

    /// Get allowance
    pub fn allowance(&self, owner: Address, spender: Address) -> U256 {
        self.allowance.get(owner, spender)
    }

    /// Approve spender
    pub fn approve(&mut self, spender: Address, amount: U256) -> bool {
        let owner = self.vm().msg_sender();
        self.allowance.insert(owner, spender, amount);
        true
    }

    /// Transfer from (using allowance)
    pub fn transfer_from(&mut self, from: Address, to: Address, amount: U256) -> bool {
        let spender = self.vm().msg_sender();
        let current_allowance = self.allowance.get(from, spender);

        require!(current_allowance >= amount, "Insufficient allowance");
        require!(from != Address::ZERO, "Transfer from zero address");
        require!(to != Address::ZERO, "Transfer to zero address");

        let from_balance = self.balance_of.get(from);
        require!(from_balance >= amount, "Insufficient balance");

        self.balance_of.insert(from, from_balance - amount);
        let to_balance = self.balance_of.get(to);
        self.balance_of.insert(to, to_balance + amount);

        self.allowance.insert(from, spender, current_allowance - amount);

        true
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
    fn test_mock_erc20() {
        let vm = TestVM::default();
        let mut contract = MockERC20::from(&vm);

        // Test initialization
        let deployer = vm.msg_sender();
        let initial_supply = U256::from(1000000);

        contract.constructor("Mock USDC".to_string(), "USDC".to_string(), 6, initial_supply);

        assert_eq!(contract.name(), "Mock USDC");
        assert_eq!(contract.symbol(), "USDC");
        assert_eq!(contract.decimals(), 6);
        assert_eq!(contract.total_supply(), initial_supply);
        assert_eq!(contract.balance_of(deployer), initial_supply);

        // Test minting
        let recipient = Address::from([2u8; 20]);
        contract.mint(recipient, U256::from(1000));

        assert_eq!(contract.balance_of(recipient), U256::from(1000));
        assert_eq!(contract.total_supply(), initial_supply + U256::from(1000));
    }
}
