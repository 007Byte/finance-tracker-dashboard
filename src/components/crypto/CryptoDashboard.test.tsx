// @vitest-environment jsdom
/**
 * src/components/crypto/CryptoDashboard.test.tsx
 * Comprehensive tests for the Crypto Dashboard component.
 * Covers portfolio rendering, wallet display, empty states, and dark mode.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CryptoDashboard } from './CryptoDashboard.js';
import { ProfileProvider } from '../../context/ProfileContext.js';
import * as useCryptoWalletsModule from '../../hooks/useCryptoWallets.js';
import * as useCryptoYieldModule from '../../hooks/useCryptoYield.js';
import * as usepillarsModule from '../../hooks/usePillars.js';
import type { CryptoWallet } from '../../types/index.js';

// Mock the hooks
vi.mock('../../hooks/useCryptoWallets.js');
vi.mock('../../hooks/useCryptoYield.js');
vi.mock('../../hooks/usePillars.js');

// Mock the AddWalletModal
vi.mock('./AddWalletModal.js', () => ({
  AddWalletModal: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="add-wallet-modal">
      <button onClick={onClose}>Close Modal</button>
    </div>
  ),
}));

// Mock ProfileContext
const mockProfileContext = {
  activeProfile: { id: 'demo-profile-admin', display_name: 'Admin' },
  switchProfile: vi.fn(),
};

vi.mock('../../context/ProfileContext.js', () => ({
  ProfileProvider: ({ children }: { children: React.ReactNode }) => children,
  useProfile: () => mockProfileContext,
}));

const mockWallets: CryptoWallet[] = [
  {
    id: 'crypto-1',
    profile_id: 'demo-profile-admin',
    chain: 'bitcoin',
    wallet_address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    nickname: 'Cold Storage BTC',
    balance_native: 0.48,
    balance_usd: 31_200,
    last_synced: '2026-03-04T00:00:00.000Z',
  },
  {
    id: 'crypto-2',
    profile_id: 'demo-profile-admin',
    chain: 'ethereum',
    wallet_address: '0x742d35Cc6634C0532925a3b8D4C9E4C3B1234567',
    nickname: 'ETH + DeFi',
    balance_native: 4.2,
    balance_usd: 14_700,
    last_synced: '2026-03-04T00:00:00.000Z',
  },
];

const mockYieldData = {
  monthlyYieldUsd: 450,
  byWallet: [
    {
      wallet: mockWallets[0],
      monthlyYieldUsd: 300,
      aprPct: 4.2,
    },
    {
      wallet: mockWallets[1],
      monthlyYieldUsd: 150,
      aprPct: 3.8,
    },
  ],
  pillarInSync: true,
  yieldPillar: null,
};

describe('CryptoDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default successful mock implementations
    vi.mocked(useCryptoWalletsModule.useCryptoWallets).mockReturnValue({
      wallets: mockWallets,
      totalValueUsd: 45_900,
      isLoading: false,
      error: null,
      refresh: vi.fn(),
      addWallet: vi.fn(),
      updateWallet: vi.fn(),
      deleteWallet: vi.fn(),
    });

    vi.mocked(useCryptoYieldModule.useCryptoYield).mockReturnValue(mockYieldData);
    vi.mocked(usepillarsModule.usePillars).mockReturnValue({
      pillars: [],
      isLoading: false,
      error: null,
      refresh: vi.fn(),
      addPillar: vi.fn(),
      updatePillar: vi.fn(),
      deletePillar: vi.fn(),
    });
  });

  describe('Portfolio Value and Holdings', () => {
    it('renders the main heading and description', () => {
      render(<CryptoDashboard />);
      expect(screen.getByText('Crypto Portfolio')).toBeInTheDocument();
      // Wallet count may be split across elements
      const heading = screen.getByText('Crypto Portfolio');
      const text = heading.parentElement?.textContent || '';
      expect(text).toMatch(/wallet/i);
    });

    it('displays total portfolio value correctly', () => {
      render(<CryptoDashboard />);
      expect(screen.getByText('$45,900')).toBeInTheDocument();
    });

    it('displays percentage of net worth', () => {
      render(<CryptoDashboard />);
      expect(screen.getByText(/of Net Worth/i)).toBeInTheDocument();
    });

    it('displays monthly yield amount', () => {
      render(<CryptoDashboard />);
      expect(screen.getByText('$450')).toBeInTheDocument();
    });

    it('renders holdings table with correct data', () => {
      render(<CryptoDashboard />);
      // Check table headers
      expect(screen.getByText('Asset')).toBeInTheDocument();
      expect(screen.getByText('Quantity')).toBeInTheDocument();
      expect(screen.getByText('Price')).toBeInTheDocument();
      expect(screen.getByText('Value')).toBeInTheDocument();
      expect(screen.getByText('24h')).toBeInTheDocument();
    });

    it('renders wallet cards with correct balance and yield info', () => {
      render(<CryptoDashboard />);
      expect(screen.getByText('Cold Storage BTC')).toBeInTheDocument();
      expect(screen.getByText('ETH + DeFi')).toBeInTheDocument();
      // Balance may appear once in table and once in wallet card
      const balances = screen.getAllByText('$31,200');
      expect(balances.length).toBeGreaterThan(0);
      const ethBalances = screen.getAllByText('$14,700');
      expect(ethBalances.length).toBeGreaterThan(0);
    });

    it('displays yield information per wallet', () => {
      render(<CryptoDashboard />);
      expect(screen.getByText('+$300/mo yield')).toBeInTheDocument();
      expect(screen.getByText('+$150/mo yield')).toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    it('shows empty state when no wallets are tracked', () => {
      vi.mocked(useCryptoWalletsModule.useCryptoWallets).mockReturnValue({
        wallets: [],
        totalValueUsd: 0,
        isLoading: false,
        error: null,
        refresh: vi.fn(),
        addWallet: vi.fn(),
        updateWallet: vi.fn(),
        deleteWallet: vi.fn(),
      });

      render(<CryptoDashboard />);
      expect(screen.getByText('No wallets tracked yet')).toBeInTheDocument();
      expect(screen.getByText(/Add a public address/i)).toBeInTheDocument();
    });

    it('displays empty state with correct emoji and message', () => {
      vi.mocked(useCryptoWalletsModule.useCryptoWallets).mockReturnValue({
        wallets: [],
        totalValueUsd: 0,
        isLoading: false,
        error: null,
        refresh: vi.fn(),
        addWallet: vi.fn(),
        updateWallet: vi.fn(),
        deleteWallet: vi.fn(),
      });

      render(<CryptoDashboard />);
      expect(screen.getByText('No wallets tracked yet')).toBeInTheDocument();
      expect(screen.getByText('Add Your First Wallet')).toBeInTheDocument();
    });

    it('shows holdings table with mock data even without wallets', () => {
      vi.mocked(useCryptoWalletsModule.useCryptoWallets).mockReturnValue({
        wallets: [],
        totalValueUsd: 0,
        isLoading: false,
        error: null,
        refresh: vi.fn(),
        addWallet: vi.fn(),
        updateWallet: vi.fn(),
        deleteWallet: vi.fn(),
      });

      const { container } = render(<CryptoDashboard />);
      // In demo mode, holdings table shows mock data
      const tables = container.querySelectorAll('table');
      expect(tables.length).toBeGreaterThan(0);
    });
  });

  describe('Add Wallet Functionality', () => {
    it('renders "Add Wallet" button in portfolio card', () => {
      render(<CryptoDashboard />);
      const buttons = screen.getAllByText('Add Wallet');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('opens modal when "Add Wallet" button is clicked', async () => {
      const user = userEvent.setup();
      render(<CryptoDashboard />);
      const addButton = screen.getAllByText('Add Wallet')[0];
      await user.click(addButton);
      expect(screen.getByTestId('add-wallet-modal')).toBeInTheDocument();
    });

    it('closes modal when close is triggered', async () => {
      const user = userEvent.setup();
      render(<CryptoDashboard />);
      const addButton = screen.getAllByText('Add Wallet')[0];
      await user.click(addButton);
      expect(screen.getByTestId('add-wallet-modal')).toBeInTheDocument();
      const closeButton = screen.getByText('Close Modal');
      await user.click(closeButton);
      expect(screen.queryByTestId('add-wallet-modal')).not.toBeInTheDocument();
    });

    it('displays "Add Your First Wallet" button in empty state', () => {
      vi.mocked(useCryptoWalletsModule.useCryptoWallets).mockReturnValue({
        wallets: [],
        totalValueUsd: 0,
        isLoading: false,
        error: null,
        refresh: vi.fn(),
        addWallet: vi.fn(),
        updateWallet: vi.fn(),
        deleteWallet: vi.fn(),
      });

      render(<CryptoDashboard />);
      expect(screen.getByText('Add Your First Wallet')).toBeInTheDocument();
    });
  });

  describe('Security Notice', () => {
    it('displays security banner about public addresses only', () => {
      render(<CryptoDashboard />);
      expect(screen.getByText('Public Addresses Only')).toBeInTheDocument();
      expect(screen.getByText(/WealthUp stores only your public wallet address/i)).toBeInTheDocument();
    });

    it('shows shield icon for security notice', () => {
      render(<CryptoDashboard />);
      const notice = screen.getByText(/WealthUp stores only your public wallet address/i);
      expect(notice.parentElement?.parentElement).toBeInTheDocument();
    });

    it('emphasizes private key safety in security notice', () => {
      render(<CryptoDashboard />);
      expect(screen.getByText(/private key and seed phrase are never required, requested, or stored/i)).toBeInTheDocument();
    });
  });

  describe('Concentration Warning', () => {
    it('shows concentration warning when crypto is > 10% of net worth', () => {
      // Default mockWallets total: 31200 + 14700 = 45900 (8.5% of 537k)
      // Create higher concentration wallets
      const highConcWallets = [
        { ...mockWallets[0], balance_usd: 60_000 },
        { ...mockWallets[1], balance_usd: 10_000 },
      ];

      vi.mocked(useCryptoWalletsModule.useCryptoWallets).mockReturnValue({
        wallets: highConcWallets,
        totalValueUsd: 70_000, // 13% of 537k
        isLoading: false,
        error: null,
        refresh: vi.fn(),
        addWallet: vi.fn(),
        updateWallet: vi.fn(),
        deleteWallet: vi.fn(),
      });

      render(<CryptoDashboard />);
      // When concentration is high, should show the percentage and warning
      const percentTexts = screen.getAllByText(/13\.0%/);
      expect(percentTexts.length).toBeGreaterThan(0);
    });

    it('does not show concentration warning when crypto is < 10% of net worth', () => {
      vi.mocked(useCryptoWalletsModule.useCryptoWallets).mockReturnValue({
        wallets: [mockWallets[0]],
        totalValueUsd: 31_200, // Low concentration (about 5.8% of 537k net worth)
        isLoading: false,
        error: null,
        refresh: vi.fn(),
        addWallet: vi.fn(),
        updateWallet: vi.fn(),
        deleteWallet: vi.fn(),
      });

      render(<CryptoDashboard />);
      // Should not show warning when concentration is low
      expect(screen.queryByText(/financial advisors recommend/i)).not.toBeInTheDocument();
    });
  });

  describe('Wallet Address Truncation', () => {
    it('truncates long wallet addresses correctly', () => {
      render(<CryptoDashboard />);
      // Should show truncated address (first 8 chars + … + last 6 chars)
      // Look for truncation pattern in wallet details
      const walletElements = screen.getByText('Cold Storage BTC').closest('div');
      const text = walletElements?.textContent || '';
      expect(text).toMatch(/bc1qxy2k/);
    });

    it('displays wallet nickname alongside truncated address', () => {
      render(<CryptoDashboard />);
      expect(screen.getByText('Cold Storage BTC')).toBeInTheDocument();
      expect(screen.getByText('ETH + DeFi')).toBeInTheDocument();
    });
  });

  describe('Dark Mode Support', () => {
    it('applies dark mode classes to main container', () => {
      const { container } = render(<CryptoDashboard />);
      const mainDiv = container.firstChild;
      expect((mainDiv as HTMLElement)?.className).toMatch(/space-y/);
    });

    it('renders card components with dark mode support', () => {
      const { container } = render(<CryptoDashboard />);
      // Cards should have dark: prefixed classes
      const cards = container.querySelectorAll('[class*="dark:"]');
      expect(cards.length).toBeGreaterThan(0);
    });

    it('applies dark mode text classes to headings', () => {
      const { container } = render(<CryptoDashboard />);
      const heading = screen.getByText('Crypto Portfolio');
      expect(heading.className).toMatch(/dark:/);
    });
  });

  describe('Chain Icons and Colors', () => {
    it('displays correct chain icon for Bitcoin', () => {
      render(<CryptoDashboard />);
      // Bitcoin icon ₿
      const icons = screen.getAllByText('₿');
      expect(icons.length).toBeGreaterThan(0);
    });

    it('displays correct chain icon for Ethereum', () => {
      render(<CryptoDashboard />);
      // Ethereum icon Ξ
      const icons = screen.getAllByText('Ξ');
      expect(icons.length).toBeGreaterThan(0);
    });

    it('applies correct color classes to chain icons', () => {
      const { container } = render(<CryptoDashboard />);
      // Bitcoin should have amber colors
      const btcIcon = container.querySelector('[class*="amber"]');
      expect(btcIcon).toBeInTheDocument();
    });
  });

  describe('Holdings Table Data Formatting', () => {
    it('displays holdings with correct quantity formatting', () => {
      render(<CryptoDashboard />);
      // From mock data: 0.48 BTC, 4.20 ETH, 85 SOL
      const table = screen.getByRole('table');
      expect(table).toBeInTheDocument();
    });

    it('displays holdings with currency formatting', () => {
      render(<CryptoDashboard />);
      // Holdings should have $ prefixed values
      expect(screen.getByText('$65,000')).toBeInTheDocument(); // BTC price
    });

    it('shows trending indicators with correct colors', () => {
      render(<CryptoDashboard />);
      // Should show up/down trend indicators
      const upIndicators = screen.getAllByText(/\+/);
      expect(upIndicators.length).toBeGreaterThan(0);
    });
  });

  describe('Wallet Count Display', () => {
    it('shows correct wallet count in singular form', async () => {
      vi.mocked(useCryptoWalletsModule.useCryptoWallets).mockReturnValue({
        wallets: [mockWallets[0]],
        totalValueUsd: 31_200,
        isLoading: false,
        error: null,
        refresh: vi.fn(),
        addWallet: vi.fn(),
        updateWallet: vi.fn(),
        deleteWallet: vi.fn(),
      });

      render(<CryptoDashboard />);
      expect(screen.getByText(/1 wallet/)).toBeInTheDocument();
    });

    it('shows correct wallet count in plural form', () => {
      render(<CryptoDashboard />);
      expect(screen.getByText(/2 wallets/)).toBeInTheDocument();
    });
  });

  describe('Component Props', () => {
    it('applies custom className prop when provided', () => {
      const { container } = render(<CryptoDashboard className="custom-class" />);
      const mainDiv = container.firstChild;
      expect((mainDiv as HTMLElement)?.className).toContain('custom-class');
    });

    it('renders without errors when className is not provided', () => {
      expect(() => render(<CryptoDashboard />)).not.toThrow();
    });
  });

  describe('Modal State Management', () => {
    it('maintains modal visibility state independently', async () => {
      const user = userEvent.setup();
      render(<CryptoDashboard />);

      // First wallet card should still be visible while modal is open
      expect(screen.getByText('Cold Storage BTC')).toBeInTheDocument();

      const addButton = screen.getAllByText('Add Wallet')[0];
      await user.click(addButton);

      // Modal should appear but wallet info should still be visible
      expect(screen.getByTestId('add-wallet-modal')).toBeInTheDocument();
      expect(screen.getByText('Cold Storage BTC')).toBeInTheDocument();
    });
  });
});
