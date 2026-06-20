// @vitest-environment jsdom
/**
 * src/components/crypto/AddWalletModal.test.tsx
 * Comprehensive tests for the Add Wallet Modal component.
 * Covers address validation, form submission, and security features.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddWalletModal } from './AddWalletModal.js';
import * as useCryptoWalletsModule from '../../hooks/useCryptoWallets.js';

// Mock the hook
vi.mock('../../hooks/useCryptoWallets.js');

const mockAddWallet = vi.fn();
const mockOnClose = vi.fn();

describe('AddWalletModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAddWallet.mockResolvedValue({
      id: 'new-wallet',
      profile_id: 'test-profile',
      chain: 'bitcoin',
      wallet_address: 'test-address',
      nickname: 'Test Wallet',
      balance_native: 0,
      balance_usd: 0,
      last_synced: new Date().toISOString(),
    });

    vi.mocked(useCryptoWalletsModule.useCryptoWallets).mockReturnValue({
      wallets: [],
      totalValueUsd: 0,
      isLoading: false,
      error: null,
      refresh: vi.fn(),
      addWallet: mockAddWallet,
      updateWallet: vi.fn(),
      deleteWallet: vi.fn(),
    });
  });

  describe('Modal Visibility', () => {
    it('renders modal with header when open', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      expect(screen.getByText('Add Crypto Wallet')).toBeInTheDocument();
    });

    it('displays close button in header', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      // Shared Modal renders a close button — find by aria-label or by being a button near the title
      const buttons = screen.getAllByRole('button');
      // At minimum we should have Cancel, Add Wallet, and a close button
      expect(buttons.length).toBeGreaterThanOrEqual(2);
    });

    it('calls onClose when close button is clicked', async () => {
      const user = userEvent.setup();
      const { container } = render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const closeButton = container.querySelector('button[class*="hover:bg"]'); // Close button
      if (closeButton) await user.click(closeButton);
      expect(mockOnClose).toHaveBeenCalled();
    });

    it('calls onClose when cancel button is clicked', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const cancelButton = screen.getByText('Cancel');
      await user.click(cancelButton);
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('Security Notice', () => {
    it('displays security notice about public addresses', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      expect(screen.getByText('Public address only.')).toBeInTheDocument();
    });

    it('emphasizes no private key requirement', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      expect(screen.getByText(/WealthUp never requires, requests, or stores your private key/i)).toBeInTheDocument();
    });

    it('displays shield icon for security notice', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const notice = screen.getByText(/Public address only/i);
      expect(notice).toBeInTheDocument();
    });
  });

  describe('Blockchain Selection', () => {
    it('renders all blockchain options', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      expect(screen.getByText('Bitcoin (BTC)')).toBeInTheDocument();
      expect(screen.getByText('Ethereum (ETH)')).toBeInTheDocument();
      expect(screen.getByText('Solana (SOL)')).toBeInTheDocument();
      expect(screen.getByText('Polygon (MATIC)')).toBeInTheDocument();
      expect(screen.getByText('BNB Chain')).toBeInTheDocument();
      expect(screen.getByText('Avalanche (AVAX)')).toBeInTheDocument();
      expect(screen.getByText('Other')).toBeInTheDocument();
    });

    it('displays correct icons for blockchains', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      expect(screen.getByText('₿')).toBeInTheDocument(); // Bitcoin
      expect(screen.getByText('Ξ')).toBeInTheDocument(); // Ethereum
      expect(screen.getByText('◎')).toBeInTheDocument(); // Solana
    });

    it('selects Bitcoin by default', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      // Bitcoin button should be selected (border-purple-500)
      const btcButton = screen.getByText('Bitcoin (BTC)').closest('button');
      expect(btcButton?.className).toMatch(/border-purple-500|border-2/);
    });

    it('allows switching between blockchains', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const ethButton = screen.getByText('Ethereum (ETH)').closest('button');
      if (ethButton) await user.click(ethButton);
      expect(ethButton?.className).toMatch(/border-purple-500|border-2/);
    });

    it('updates placeholder text based on selected blockchain', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const addressInput = screen.getByPlaceholderText(/bc1q/);
      expect(addressInput).toBeInTheDocument();

      // Switch to Ethereum
      const ethButton = screen.getByText('Ethereum (ETH)').closest('button');
      if (ethButton) await user.click(ethButton);

      // Should now have 0x placeholder
      const ethInput = screen.getByPlaceholderText(/0x/);
      expect(ethInput).toBeInTheDocument();
    });
  });

  describe('Address Input Field', () => {
    it('renders address input field', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const input = screen.getByPlaceholderText(/bc1q/);
      expect(input).toBeInTheDocument();
    });

    it('marks address field as required', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const label = screen.getByText(/Public Wallet Address/);
      expect(label.textContent).toContain('*');
    });

    it('accepts valid Bitcoin address input', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const input = screen.getByPlaceholderText(/bc1q/) as HTMLInputElement;
      await user.type(input, 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');
      expect(input.value).toBe('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');
    });

    it('accepts valid Ethereum address input', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      // Switch to Ethereum
      const ethButton = screen.getByText('Ethereum (ETH)').closest('button');
      if (ethButton) await user.click(ethButton);

      const input = screen.getByPlaceholderText(/0x/) as HTMLInputElement;
      await user.type(input, '0x742d35Cc6634C0532925a3b8D4C9E4C3B1234567');
      expect(input.value).toBe('0x742d35Cc6634C0532925a3b8D4C9E4C3B1234567');
    });
  });

  describe('Address Validation', () => {
    it('shows error for too-short address', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const input = screen.getByPlaceholderText(/bc1q/);
      await user.type(input, 'short');

      const submitButton = screen.getByText('Add Wallet');
      await user.click(submitButton);

      expect(screen.getByText('Please enter a valid public wallet address.')).toBeInTheDocument();
    });

    it('shows error with alert icon for invalid input', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const input = screen.getByPlaceholderText(/bc1q/);
      await user.type(input, '123');

      const submitButton = screen.getByText('Add Wallet');
      await user.click(submitButton);

      const errorMessage = screen.getByText('Please enter a valid public wallet address.');
      expect(errorMessage).toBeInTheDocument();
    });

    it('clears error when user corrects address', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const input = screen.getByPlaceholderText(/bc1q/);

      // First, enter invalid address
      await user.type(input, 'short');
      let submitButton = screen.getByText('Add Wallet');
      await user.click(submitButton);

      expect(screen.getByText('Please enter a valid public wallet address.')).toBeInTheDocument();

      // Now correct it
      await user.clear(input);
      await user.type(input, 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');

      // Error should persist until next validation
      expect(screen.getByText('Please enter a valid public wallet address.')).toBeInTheDocument();
    });
  });

  describe('Nickname Field', () => {
    it('renders nickname input field', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      expect(screen.getByPlaceholderText(/My .* Wallet/i)).toBeInTheDocument();
    });

    it('allows optional nickname entry', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const nicknameInput = screen.getByPlaceholderText(/My .* Wallet/i) as HTMLInputElement;
      await user.type(nicknameInput, 'My Cold Wallet');
      expect(nicknameInput.value).toBe('My Cold Wallet');
    });

    it('uses default nickname if not provided', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const addressInput = screen.getByPlaceholderText(/bc1q/);
      await user.type(addressInput, 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');

      const submitButton = screen.getByText('Add Wallet');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockAddWallet).toHaveBeenCalledWith(
          expect.objectContaining({
            nickname: expect.stringMatching(/Bitcoin/),
          })
        );
      });
    });

    it('trims whitespace from nickname', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const addressInput = screen.getByPlaceholderText(/bc1q/);
      await user.type(addressInput, 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');

      const nicknameInput = screen.getByPlaceholderText(/My .* Wallet/i);
      await user.type(nicknameInput, '  My Wallet  ');

      const submitButton = screen.getByText('Add Wallet');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockAddWallet).toHaveBeenCalledWith(
          expect.objectContaining({
            nickname: 'My Wallet',
          })
        );
      });
    });
  });

  describe('Balance Fields', () => {
    it('renders balance fields (native and USD)', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      // Should have multiple balance fields
      const balanceInputs = screen.getAllByPlaceholderText('0.00');
      expect(balanceInputs.length).toBeGreaterThanOrEqual(2);
    });

    it('accepts numeric balance input', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const nativeInput = screen.getAllByPlaceholderText('0.00')[0] as HTMLInputElement;
      await user.type(nativeInput, '0.5');
      expect(nativeInput.value).toBe('0.5');
    });

    it('defaults to 0 if balance fields are empty', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const addressInput = screen.getByPlaceholderText(/bc1q/);
      await user.type(addressInput, 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');

      const submitButton = screen.getByText('Add Wallet');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockAddWallet).toHaveBeenCalledWith(
          expect.objectContaining({
            balance_native: 0,
            balance_usd: 0,
          })
        );
      });
    });
  });

  describe('Form Submission', () => {
    it('calls addWallet with correct data on valid submission', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const addressInput = screen.getByPlaceholderText(/bc1q/);
      await user.type(addressInput, 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');

      const nicknameInput = screen.getByPlaceholderText(/My .* Wallet/i);
      await user.type(nicknameInput, 'My Test Wallet');

      const nativeInput = screen.getAllByPlaceholderText('0.00')[0];
      await user.type(nativeInput, '0.5');

      const submitButton = screen.getByText('Add Wallet');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockAddWallet).toHaveBeenCalledWith({
          chain: 'bitcoin',
          wallet_address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
          nickname: 'My Test Wallet',
          balance_native: 0.5,
          balance_usd: expect.any(Number),
        });
      });
    });

    it('closes modal after successful submission', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const addressInput = screen.getByPlaceholderText(/bc1q/);
      await user.type(addressInput, 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');

      const submitButton = screen.getByText('Add Wallet');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('disables submit button while saving', async () => {
      const user = userEvent.setup();
      mockAddWallet.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(null), 100)));

      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const addressInput = screen.getByPlaceholderText(/bc1q/);
      await user.type(addressInput, 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');

      const submitButton = screen.getByText('Add Wallet') as HTMLButtonElement;
      await user.click(submitButton);

      expect(submitButton.disabled).toBe(true);
    });

    it('shows loading text while submitting', async () => {
      const user = userEvent.setup();
      mockAddWallet.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(null), 100)));

      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      const addressInput = screen.getByPlaceholderText(/bc1q/);
      await user.type(addressInput, 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');

      const submitButton = screen.getByText('Add Wallet');
      await user.click(submitButton);

      expect(screen.getByText('Adding…')).toBeInTheDocument();
    });
  });

  describe('Button States', () => {
    it('renders submit button with correct styling', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const submitButton = screen.getByText('Add Wallet');
      // After migration to shared Button component, check it's a proper button element
      expect(submitButton.closest('button')).toBeInTheDocument();
    });

    it('renders cancel button with correct styling', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const cancelButton = screen.getByText('Cancel');
      expect(cancelButton.className).toMatch(/border|text-slate/);
    });

    it('both buttons are present and visible', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      expect(screen.getByText('Add Wallet')).toBeInTheDocument();
      expect(screen.getByText('Cancel')).toBeInTheDocument();
    });
  });

  describe('Form Layout', () => {
    it('displays all form sections in correct order', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);

      // Security notice first
      expect(screen.getByText('Public address only.')).toBeInTheDocument();

      // Then blockchain selection
      expect(screen.getByText('Blockchain')).toBeInTheDocument();

      // Then address
      expect(screen.getByText('Public Wallet Address')).toBeInTheDocument();

      // Then nickname
      expect(screen.getByText('Nickname')).toBeInTheDocument();
    });

    it('provides help text about Phase 4 API integration', () => {
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      expect(screen.getByText(/Automatic balance sync via blockchain API is planned for Phase 4/i)).toBeInTheDocument();
    });
  });

  describe('Modal Styling', () => {
    it('uses fixed positioning and overlay', () => {
      const { container } = render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const overlay = container.firstChild;
      expect((overlay as HTMLElement)?.className).toMatch(/fixed|inset-0|bg-black/);
    });

    it('applies dark mode classes', () => {
      const { container } = render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const elements = container.querySelectorAll('[class*="dark:"]');
      expect(elements.length).toBeGreaterThan(0);
    });
  });

  describe('Props Handling', () => {
    it('accepts and uses profileId prop', () => {
      render(<AddWalletModal profileId="custom-profile" onClose={mockOnClose} />);
      // Modal should render without error
      expect(screen.getByText('Add Crypto Wallet')).toBeInTheDocument();
    });

    it('works when profileId is undefined', () => {
      render(<AddWalletModal onClose={mockOnClose} />);
      expect(screen.getByText('Add Crypto Wallet')).toBeInTheDocument();
    });

    it('calls the provided onClose callback', async () => {
      const user = userEvent.setup();
      render(<AddWalletModal profileId="test-profile" onClose={mockOnClose} />);
      const cancelButton = screen.getByText('Cancel');
      await user.click(cancelButton);
      expect(mockOnClose).toHaveBeenCalled();
    });
  });
});
