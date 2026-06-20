/**
 * src/components/crypto/CryptoScreen.tsx
 * Main Crypto & Digital Assets screen with tab navigation.
 * Tabs: Portfolio | Cost Basis | Tax Report
 */

import React, { useState } from 'react';
import { Wallet, Calculator, FileText } from 'lucide-react';
import { Tabs, type TabItem } from '../ui/index.js';
import { CryptoDashboard } from './CryptoDashboard.js';
import { CostBasisTracker } from './CostBasisTracker.js';
import { CryptoTaxReport } from './CryptoTaxReport.js';

type CryptoTab = 'portfolio' | 'basis' | 'taxes';

const TABS: TabItem[] = [
  { id: 'portfolio', label: 'Portfolio',    icon: Wallet },
  { id: 'basis',     label: 'Cost Basis',   icon: Calculator },
  { id: 'taxes',     label: 'Tax Report',   icon: FileText },
];

export function CryptoScreen() {
  const [activeTab, setActiveTab] = useState<CryptoTab>('portfolio');

  const renderTab = () => {
    switch (activeTab) {
      case 'portfolio': return <CryptoDashboard />;
      case 'basis':     return <CostBasisTracker />;
      case 'taxes':     return <CryptoTaxReport />;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl" aria-hidden="true">₿</span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Crypto & Digital Assets</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Track wallets · Monitor gains · Report taxes
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <Tabs
          tabs={TABS}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as CryptoTab)}
          variant="button"
          activeColor="bg-purple-600 text-white shadow-md"
          ariaLabel="Crypto sections"
          panelIdPrefix="crypto-panel"
        />
      </div>

      {renderTab()}
    </div>
  );
}
