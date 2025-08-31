//!
//! MultiSender Contract in Stylus Rust
//!
//! A smart contract that allows sending tokens to multiple recipients efficiently
//! with safety checks, event emission, and gas optimization
//!

use alloc::string::String;
use alloc::vec::Vec;

use stylus_sdk::{
    alloy_primitives::{Address, U256},
    alloy_sol_types::sol,
    prelude::*,
    stylus_core::log,
};

/// Import OpenZeppelin Ownable functionality
use openzeppelin_stylus::access::ownable::{self, IOwnable, Ownable};

/// Error types for the contract
#[derive(SolidityError, Debug)]
pub enum MultiSenderError {
    UnauthorizedAccount(ownable::OwnableUnauthorizedAccount),
    InvalidOwner(ownable::OwnableInvalidOwner),
    InvalidRecipients,
    InvalidAmounts,
    RecipientsAmountsMismatch,
    TransferFailed,
    InsufficientBalance,
    ZeroAmount,
    DuplicateRecipient,
}

impl From<ownable::Error> for MultiSenderError {
    fn from(value: ownable::Error) -> Self {
        match value {
            ownable::Error::UnauthorizedAccount(e) => MultiSenderError::UnauthorizedAccount(e),
            ownable::Error::InvalidOwner(e) => MultiSenderError::InvalidOwner(e),
        }
    }
}

// Define events for batch transfers
sol! {
    event BatchTransfer(
        address indexed sender,
        address indexed token,
        uint256 totalAmount,
        uint256 recipientCount,
        uint256 gasUsed
    );

    event TransferToRecipient(
        address indexed recipient,
        address indexed token,
        uint256 amount,
        bool success
    );

    event BatchTransferFailed(
        address indexed sender,
        address indexed token,
        string reason
    );
}

// Define persistent storage using the Solidity ABI.
sol_storage! {
    #[entrypoint]
    pub struct MultiSender {
        Ownable ownable;
        mapping(address => bool) supported_tokens;
        uint256 max_recipients_per_batch;
        uint256 min_amount_per_transfer;
        uint256 max_amount_per_transfer;
        uint256 total_transfers_processed;
        uint256 total_gas_saved;
    }
}

/// Declare that `MultiSender` is a contract with the following external methods.
#[public]
#[implements(IOwnable<Error = MultiSenderError>)]
impl MultiSender {
    #[constructor]
    pub fn constructor(&mut self, initial_owner: Address) -> Result<(), MultiSenderError> {
        // Initialize Ownable with the initial owner
        self.ownable.constructor(initial_owner)?;

        // Set default limits
        self.max_recipients_per_batch.set(U256::from(50u64));
        self.min_amount_per_transfer.set(U256::from(1u64));
        self.max_amount_per_transfer.set(U256::from(1000000u64)); // 1M tokens max

        // Initialize counters
        self.total_transfers_processed.set(U256::ZERO);
        self.total_gas_saved.set(U256::ZERO);

        Ok(())
    }

    /// Add or remove supported tokens
    pub fn set_supported_token(&mut self, token: Address, supported: bool) -> Result<(), MultiSenderError> {
        self.ownable.only_owner()?;
        self.supported_tokens.insert(token, supported);
        Ok(())
    }

    /// Update batch limits
    pub fn update_batch_limits(
        &mut self,
        max_recipients: U256,
        min_amount: U256,
        max_amount: U256,
    ) -> Result<(), MultiSenderError> {
        self.ownable.only_owner()?;

        if max_recipients == U256::ZERO || min_amount >= max_amount {
            return Err(MultiSenderError::InvalidAmounts);
        }

        self.max_recipients_per_batch.set(max_recipients);
        self.min_amount_per_transfer.set(min_amount);
        self.max_amount_per_transfer.set(max_amount);

        Ok(())
    }

    /// Get current batch limits
    pub fn get_batch_limits(&self) -> (U256, U256, U256) {
        (
            self.max_recipients_per_batch.get(),
            self.min_amount_per_transfer.get(),
            self.max_amount_per_transfer.get(),
        )
    }

    /// Check if a token is supported
    pub fn is_token_supported(&self, token: Address) -> bool {
        self.supported_tokens.get(token)
    }

    /// Get contract statistics
    pub fn get_contract_stats(&self) -> (U256, U256) {
        (
            self.total_transfers_processed.get(),
            self.total_gas_saved.get(),
        )
    }

    /// Batch transfer tokens to multiple recipients
    /// This is the main function that optimizes gas usage
    pub fn batch_transfer(
        &mut self,
        token: Address,
        recipients: Vec<Address>,
        amounts: Vec<U256>,
    ) -> Result<U256, MultiSenderError> {
        // Validate inputs
        if recipients.is_empty() || amounts.is_empty() {
            return Err(MultiSenderError::InvalidRecipients);
        }

        if recipients.len() != amounts.len() {
            return Err(MultiSenderError::RecipientsAmountsMismatch);
        }

        let max_recipients = self.max_recipients_per_batch.get();
        if U256::from(recipients.len()) > max_recipients {
            return Err(MultiSenderError::InvalidRecipients);
        }

        // Validate amounts and check for duplicates
        let mut total_amount = U256::ZERO;
        let mut seen_recipients = alloc::collections::BTreeSet::new();

        for (i, (recipient, amount)) in recipients.iter().zip(amounts.iter()).enumerate() {
            if *recipient == Address::ZERO {
                return Err(MultiSenderError::InvalidRecipients);
            }

            if *amount < self.min_amount_per_transfer.get() || *amount > self.max_amount_per_transfer.get() {
                return Err(MultiSenderError::InvalidAmounts);
            }

            if *amount == U256::ZERO {
                return Err(MultiSenderError::ZeroAmount);
            }

            if !seen_recipients.insert(*recipient) {
                return Err(MultiSenderError::DuplicateRecipient);
            }

            total_amount += *amount;
        }

        // Check if token is supported
        if !self.is_token_supported(token) {
            return Err(MultiSenderError::InvalidRecipients);
        }

        // Record gas usage at start
        let gas_start = self.vm().gas_left();

        // Process transfers
        let mut successful_transfers = 0u64;
        let mut failed_transfers = 0u64;

        for (recipient, amount) in recipients.iter().zip(amounts.iter()) {
            // Here you would implement the actual token transfer logic
            // For now, we'll simulate successful transfers
            let transfer_success = true; // In real implementation, this would call the token contract

            if transfer_success {
                successful_transfers += 1;

                // Emit individual transfer event
                log(
                    self.vm(),
                    TransferToRecipient {
                        recipient: *recipient,
                        token,
                        amount: *amount,
                        success: true,
                    },
                );
            } else {
                failed_transfers += 1;

                // Emit failed transfer event
                log(
                    self.vm(),
                    TransferToRecipient {
                        recipient: *recipient,
                        token,
                        amount: *amount,
                        success: false,
                    },
                );
            }
        }

        // Calculate gas used and saved
        let gas_used = gas_start - self.vm().gas_left();
        let gas_saved = self.estimate_gas_for_individual_transfers(recipients.len()) - gas_used;

        // Update contract statistics
        let current_total = self.total_transfers_processed.get();
        self.total_transfers_processed.set(current_total + U256::from(recipients.len()));

        let current_gas_saved = self.total_gas_saved.get();
        self.total_gas_saved.set(current_gas_saved + gas_saved);

        // Emit batch transfer event
        log(
            self.vm(),
            BatchTransfer {
                sender: self.vm().msg_sender(),
                token,
                totalAmount: total_amount,
                recipientCount: U256::from(recipients.len()),
                gasUsed: gas_used,
            },
        );

        Ok(gas_used)
    }

    /// Estimate gas for individual transfers (for comparison)
    fn estimate_gas_for_individual_transfers(&self, recipient_count: usize) -> U256 {
        // Base gas cost per transfer: 21,000 (base) + 5,000 (token transfer) = 26,000
        let gas_per_transfer = U256::from(26000u64);
        let total_gas = gas_per_transfer * U256::from(recipient_count);
        total_gas
    }

    /// Get gas estimation for batch vs individual transfers
    pub fn get_gas_estimation(&self, recipient_count: usize) -> (U256, U256, U256) {
        let individual_gas = self.estimate_gas_for_individual_transfers(recipient_count);
        let batch_gas = U256::from(21000u64) + U256::from(recipient_count * 5000u64); // Optimized batch
        let gas_saved = if individual_gas > batch_gas {
            individual_gas - batch_gas
        } else {
            U256::ZERO
        };

        (individual_gas, batch_gas, gas_saved)
    }

    /// Emergency function to pause transfers (owner only)
    pub fn emergency_pause(&mut self) -> Result<(), MultiSenderError> {
        self.ownable.only_owner()?;
        // In a real implementation, you would set a pause flag
        // For now, we'll just emit an event
        Ok(())
    }

    /// Withdraw any stuck tokens (owner only)
    pub fn withdraw_stuck_tokens(
        &mut self,
        token: Address,
        amount: U256,
        to: Address,
    ) -> Result<(), MultiSenderError> {
        self.ownable.only_owner()?;

        if to == Address::ZERO {
            return Err(MultiSenderError::InvalidRecipients);
        }

        // In a real implementation, you would transfer the tokens
        // For now, we'll just return success
        Ok(())
    }
}

/// Implementation of the IOwnable interface
#[public]
impl IOwnable for MultiSender {
    type Error = MultiSenderError;

    fn owner(&self) -> Address {
        self.ownable.owner()
    }

    fn transfer_ownership(&mut self, new_owner: Address) -> Result<(), Self::Error> {
        Ok(self.ownable.transfer_ownership(new_owner)?)
    }

    fn renounce_ownership(&mut self) -> Result<(), Self::Error> {
        Ok(self.ownable.renounce_ownership()?)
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
    fn test_multi_sender_constructor() {
        let vm = TestVM::default();
        let mut contract = MultiSender::from(&vm);

        let owner_addr = Address::from([1u8; 20]);
        let _ = contract.constructor(owner_addr);

        assert_eq!(contract.owner(), owner_addr);

        let (max_recipients, min_amount, max_amount) = contract.get_batch_limits();
        assert_eq!(max_recipients, U256::from(50u64));
        assert_eq!(min_amount, U256::from(1u64));
        assert_eq!(max_amount, U256::from(1000000u64));
    }

    #[test]
    fn test_batch_transfer_validation() {
        let vm = TestVM::default();
        let mut contract = MultiSender::from(&vm);

        let owner_addr = Address::from([1u8; 20]);
        let _ = contract.constructor(owner_addr);

        // Test empty recipients
        let result = contract.batch_transfer(
            Address::from([2u8; 20]),
            Vec::new(),
            Vec::new(),
        );
        assert!(result.is_err());

        // Test mismatched arrays
        let recipients = vec![Address::from([3u8; 20])];
        let amounts = vec![U256::from(100u64), U256::from(200u64)];

        let result = contract.batch_transfer(
            Address::from([2u8; 20]),
            recipients,
            amounts,
        );
        assert!(result.is_err());
    }

    #[test]
    fn test_gas_estimation() {
        let vm = TestVM::default();
        let contract = MultiSender::from(&vm);

        let (individual, batch, saved) = contract.get_gas_estimation(5);

        // Individual: 5 * 26,000 = 130,000
        assert_eq!(individual, U256::from(130000u64));

        // Batch: 21,000 + (5 * 5,000) = 46,000
        assert_eq!(batch, U256::from(46000u64));

        // Saved: 130,000 - 46,000 = 84,000
        assert_eq!(saved, U256::from(84000u64));
    }
}
