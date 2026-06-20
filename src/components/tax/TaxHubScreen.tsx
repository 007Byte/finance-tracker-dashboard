/**
 * src/components/tax/TaxHubScreen.tsx
 * Main Tax Strategy Hub screen — assembles all tax components.
 * Tabs: Vehicles | Entity Advisor | Beneficiary Audit | Calendar | Year-End
 */

import React, { useState } from 'react';
import { Building2, ShieldCheck, Calendar, TrendingDown, Calculator } from 'lucide-react';
import { Tabs, type TabItem } from '../ui/index.js';
import { TaxVehicleDashboard } from './TaxVehicleDashboard.js';
import { TaxEfficiencyScore } from './TaxEfficiencyScore.js';
import { EntityAdvisor } from './EntityAdvisor.js';
import { BeneficiaryAudit } from './BeneficiaryAudit.js';
import { TaxCalendar } from './TaxCalendar.js';
import { YearEndOptimizer } from './YearEndOptimizer.js';
import { useTaxVehicles } from '../../hooks/useTaxVehicles.js';
import { useProfile } from '../../context/ProfileContext.js';

type TaxTab = 'vehicles' | 'entity' | 'beneficiary' | 'calendar' | 'yearend';

const TABS: TabItem[] = [
  { id: 'vehicles',    label: 'Tax Vehicles',       icon: Building2 },
  { id: 'entity',      label: 'Entity Advisor',     icon: Calculator },
  { id: 'beneficiary', label: 'Beneficiary Audit',  icon: ShieldCheck },
  { id: 'calendar',    label: 'Tax Calendar',       icon: Calendar },
  { id: 'yearend',     label: 'Year-End',           icon: TrendingDown },
];

export function TaxHubScreen() {
  const [activeTab, setActiveTab] = useState<TaxTab>('vehicles');
  const { activeProfile }         = useProfile();
  const { vehicles }              = useTaxVehicles(activeProfile?.id);

  const renderTab = () => {
    switch (activeTab) {
      case 'vehicles':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <TaxVehicleDashboard profileId={activeProfile?.id} />
            </div>
            <div>
              <TaxEfficiencyScore vehicles={vehicles} />
            </div>
          </div>
        );
      case 'entity':
        return (
          <div className="max-w-2xl mx-auto">
            <EntityAdvisor />
          </div>
        );
      case 'beneficiary':
        return (
          <div className="max-w-2xl mx-auto">
            <BeneficiaryAudit />
          </div>
        );
      case 'calendar':
        return (
          <div className="max-w-2xl mx-auto">
            <TaxCalendar />
          </div>
        );
      case 'yearend':
        return (
          <div className="max-w-2xl mx-auto">
            <YearEndOptimizer vehicles={vehicles} />
          </div>
        );
    }
  };

  const currentMonth = new Date().getMonth() + 1;
  const isYearEnd    = currentMonth >= 11;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl" role="img" aria-label="Tax and legal matters">🏛️</span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tax Strategy Hub</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Maximize tax efficiency · Protect your wealth · Plan for the future
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <Tabs
          tabs={TABS.map((tab) => ({
            ...tab,
            badge: tab.id === 'yearend' && isYearEnd ? (
              <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
            ) : undefined,
          }))}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as TaxTab)}
          variant="button"
          activeColor="bg-amber-600 text-white shadow-md"
          ariaLabel="Tax strategy sections"
          panelIdPrefix="tax-panel"
        />
      </div>

      {/* Active tab content */}
      {renderTab()}
    </div>
  );
}
