/**
 * CustomerAnalysis.tsx
 * Service-business CRM dashboard — mirrors the Client Analysis sheet from
 * Financial Tracking System v3.0 (appointment tracking, revenue per client,
 * discovery source, loyalty days, days since last appointment).
 */

import React, { useState, useMemo } from 'react';
import { Card, cn } from './ui/Card';
import {
  Users, TrendingUp, Calendar, Clock, Search, Filter,
  Download, Star, UserCheck, UserX, MoreHorizontal,
  ArrowUpRight, ArrowDownRight, Award, PhoneCall,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ClientRecord {
  id: number;
  name: string;
  phone: string;
  email: string;
  discovery: string;
  discoveryDate: string;
  bookedAppts: number;
  canceledAppts: number;
  totalRevenue: number;
  lastApptDate: string;
  loyaltyDays: number;
  daysSinceLastAppt: number;
  status: 'Active' | 'At Risk' | 'Inactive';
}

// ─── Client data (representative sample from Client Analysis sheet) ───────────

const clients: ClientRecord[] = [
  { id: 1,  name: 'Maria Santos',       phone: '+63 917 xxx xxxx', email: 'maria.s@email.com',   discovery: 'Referral',       discoveryDate: '2024-06-12', bookedAppts: 18, canceledAppts: 1, totalRevenue: 2340.00, lastApptDate: '2026-02-18', loyaltyDays: 632, daysSinceLastAppt: 15,  status: 'Active'   },
  { id: 2,  name: 'Jose Reyes',          phone: '+63 918 xxx xxxx', email: 'jose.r@email.com',    discovery: 'Social Media',   discoveryDate: '2024-08-05', bookedAppts: 12, canceledAppts: 2, totalRevenue: 1460.00, lastApptDate: '2026-01-30', loyaltyDays: 577, daysSinceLastAppt: 34,  status: 'Active'   },
  { id: 3,  name: 'Ana Cruz',            phone: '+63 919 xxx xxxx', email: 'ana.c@email.com',     discovery: 'Google',         discoveryDate: '2024-09-20', bookedAppts:  8, canceledAppts: 0, totalRevenue:  960.00, lastApptDate: '2026-02-05', loyaltyDays: 531, daysSinceLastAppt: 28,  status: 'Active'   },
  { id: 4,  name: 'Pedro Villanueva',    phone: '+63 920 xxx xxxx', email: 'pedro.v@email.com',   discovery: 'Referral',       discoveryDate: '2024-07-14', bookedAppts: 22, canceledAppts: 3, totalRevenue: 3180.00, lastApptDate: '2026-02-24', loyaltyDays: 599, daysSinceLastAppt:  9,  status: 'Active'   },
  { id: 5,  name: 'Rosa Fernandez',      phone: '+63 921 xxx xxxx', email: 'rosa.f@email.com',    discovery: 'Word of Mouth',  discoveryDate: '2024-10-01', bookedAppts:  6, canceledAppts: 2, totalRevenue:  560.00, lastApptDate: '2025-12-14', loyaltyDays: 519, daysSinceLastAppt: 81,  status: 'At Risk'  },
  { id: 6,  name: 'Carlos Mendoza',      phone: '+63 922 xxx xxxx', email: 'carlos.m@email.com',  discovery: 'Instagram',      discoveryDate: '2024-11-22', bookedAppts: 15, canceledAppts: 0, totalRevenue: 1950.00, lastApptDate: '2026-02-20', loyaltyDays: 467, daysSinceLastAppt: 13,  status: 'Active'   },
  { id: 7,  name: 'Linda Torres',        phone: '+63 923 xxx xxxx', email: 'linda.t@email.com',   discovery: 'Referral',       discoveryDate: '2025-01-08', bookedAppts: 10, canceledAppts: 1, totalRevenue: 1240.00, lastApptDate: '2026-01-15', loyaltyDays: 420, daysSinceLastAppt: 49,  status: 'Active'   },
  { id: 8,  name: 'Ramon Aquino',        phone: '+63 924 xxx xxxx', email: 'ramon.a@email.com',   discovery: 'Facebook',       discoveryDate: '2025-02-14', bookedAppts:  4, canceledAppts: 3, totalRevenue:  180.00, lastApptDate: '2025-11-10', loyaltyDays: 384, daysSinceLastAppt: 115, status: 'Inactive' },
  { id: 9,  name: 'Teresa Bautista',     phone: '+63 925 xxx xxxx', email: 'teresa.b@email.com',  discovery: 'Google',         discoveryDate: '2025-03-02', bookedAppts: 14, canceledAppts: 1, totalRevenue: 1820.00, lastApptDate: '2026-02-28', loyaltyDays: 368, daysSinceLastAppt:  5,  status: 'Active'   },
  { id: 10, name: 'Fernando Garcia',     phone: '+63 926 xxx xxxx', email: 'fernando.g@email.com',discovery: 'Word of Mouth',  discoveryDate: '2025-04-18', bookedAppts:  9, canceledAppts: 0, totalRevenue: 1080.00, lastApptDate: '2026-02-10', loyaltyDays: 321, daysSinceLastAppt: 23,  status: 'Active'   },
  { id: 11, name: 'Lucia Navarro',       phone: '+63 927 xxx xxxx', email: 'lucia.n@email.com',   discovery: 'Referral',       discoveryDate: '2025-05-25', bookedAppts:  7, canceledAppts: 1, totalRevenue:  840.00, lastApptDate: '2025-12-28', loyaltyDays: 283, daysSinceLastAppt: 67,  status: 'At Risk'  },
  { id: 12, name: 'Miguel Castillo',     phone: '+63 928 xxx xxxx', email: 'miguel.c@email.com',  discovery: 'Instagram',      discoveryDate: '2025-06-10', bookedAppts: 11, canceledAppts: 2, totalRevenue: 1320.00, lastApptDate: '2026-02-22', loyaltyDays: 267, daysSinceLastAppt: 11,  status: 'Active'   },
  { id: 13, name: 'Gloria Morales',      phone: '+63 929 xxx xxxx', email: 'gloria.m@email.com',  discovery: 'Social Media',   discoveryDate: '2025-07-04', bookedAppts:  5, canceledAppts: 0, totalRevenue:  600.00, lastApptDate: '2025-10-20', loyaltyDays: 243, daysSinceLastAppt: 136, status: 'Inactive' },
  { id: 14, name: 'Andres Ramos',        phone: '+63 930 xxx xxxx', email: 'andres.r@email.com',  discovery: 'Referral',       discoveryDate: '2025-08-15', bookedAppts: 16, canceledAppts: 1, totalRevenue: 2040.00, lastApptDate: '2026-02-26', loyaltyDays: 201, daysSinceLastAppt:  7,  status: 'Active'   },
  { id: 15, name: 'Pilar Jimenez',       phone: '+63 931 xxx xxxx', email: 'pilar.j@email.com',   discovery: 'Google',         discoveryDate: '2025-09-01', bookedAppts:  8, canceledAppts: 2, totalRevenue:  840.00, lastApptDate: '2026-01-25', loyaltyDays: 184, daysSinceLastAppt: 39,  status: 'Active'   },
];

// ─── Discovery channel aggregation ───────────────────────────────────────────

const discoveryChannels = [
  { channel: 'Referral',      count: 5, color: '#10b981' },
  { channel: 'Social Media',  count: 2, color: '#3b82f6' },
  { channel: 'Instagram',     count: 2, color: '#ec4899' },
  { channel: 'Google',        count: 3, color: '#f59e0b' },
  { channel: 'Word of Mouth', count: 2, color: '#8b5cf6' },
  { channel: 'Facebook',      count: 1, color: '#6366f1' },
];

// Monthly new client trend (2025)
const clientTrend = [
  { month: 'Jun', clients: 1, revenue: 2340 },
  { month: 'Jul', clients: 1, revenue: 1460 },
  { month: 'Aug', clients: 1, revenue: 960  },
  { month: 'Sep', clients: 2, revenue: 4220 },
  { month: 'Oct', clients: 1, revenue: 1950 },
  { month: 'Nov', clients: 2, revenue: 2480 },
  { month: 'Dec', clients: 1, revenue: 180  },
  { month: 'Jan', clients: 2, revenue: 2900 },
  { month: 'Feb', clients: 4, revenue: 3960 },
];

// ─── Derived stats ────────────────────────────────────────────────────────────

const totalClients   = clients.length;
const activeClients  = clients.filter(c => c.status === 'Active').length;
const atRiskClients  = clients.filter(c => c.status === 'At Risk').length;
const totalRevenue   = clients.reduce((s, c) => s + c.totalRevenue, 0);
const avgRevenue     = totalRevenue / totalClients;
const cancelRate     = (clients.reduce((s, c) => s + c.canceledAppts, 0) /
                        clients.reduce((s, c) => s + c.bookedAppts, 0) * 100).toFixed(1);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const fmtExact = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });

const daysBadgeColor = (days: number) =>
  days <= 30  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' :
  days <= 60  ? 'bg-amber-50   text-amber-700   dark:bg-amber-500/10   dark:text-amber-400'   :
                'bg-red-50     text-red-700      dark:bg-red-500/10     dark:text-red-400';

// ─── KPI Card ─────────────────────────────────────────────────────────────────

interface KpiCardProps {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  badge?: string;
  badgeColor?: string;
}

function KpiCard({ icon: Icon, label, value, sub, badge, badgeColor }: KpiCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <Icon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
        </div>
        {badge && (
          <span className={cn('text-xs font-semibold px-2 py-1 rounded-full', badgeColor)}>{badge}</span>
        )}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{value}</p>
      {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{sub}</p>}
    </Card>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function CustomerAnalysis() {
  const [searchTerm, setSearchTerm]   = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'At Risk' | 'Inactive'>('All');
  const [sortBy, setSortBy]           = useState<'revenue' | 'loyalty' | 'lastAppt'>('revenue');

  const filtered = useMemo(() => {
    return clients
      .filter(c => {
        const matchSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            c.discovery.toLowerCase().includes(searchTerm.toLowerCase());
        const matchStatus = statusFilter === 'All' || c.status === statusFilter;
        return matchSearch && matchStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'revenue')   return b.totalRevenue - a.totalRevenue;
        if (sortBy === 'loyalty')   return b.loyaltyDays - a.loyaltyDays;
        if (sortBy === 'lastAppt')  return a.daysSinceLastAppt - b.daysSinceLastAppt;
        return 0;
      });
  }, [searchTerm, statusFilter, sortBy]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Client Analysis</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Service business CRM — appointments, revenue, loyalty &amp; engagement tracking
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm">
          <Download className="w-4 h-4" /> Export Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Users}    label="Total Clients"    value={totalClients.toString()}  sub={`${activeClients} active`} badge={`${activeClients} Active`} badgeColor="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" />
        <KpiCard icon={TrendingUp} label="Total Revenue"  value={fmt(totalRevenue)}         sub={`Avg ${fmt(avgRevenue)}/client`} />
        <KpiCard icon={UserX}    label="At Risk / Inactive" value={(atRiskClients + clients.filter(c => c.status === 'Inactive').length).toString()} sub={`${atRiskClients} at risk`} badge={atRiskClients > 0 ? `${atRiskClients} Need Attention` : undefined} badgeColor="bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400" />
        <KpiCard icon={UserX}    label="Cancellation Rate" value={`${cancelRate}%`}          sub="Across all appointments" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client + Revenue Trend */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Monthly New Clients &amp; Revenue</h2>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={clientTrend} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.6} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis yAxisId="left"  tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} width={25} />
              <YAxis yAxisId="right" orientation="right" tickFormatter={v => `$${(v/1000).toFixed(0)}k`} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} width={40} />
              <Tooltip
                formatter={(val: number, name: string) =>
                  name === 'revenue' ? [`$${val.toLocaleString()}`, 'Revenue'] : [val, 'New Clients']
                }
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar yAxisId="left"  dataKey="clients" name="New Clients" fill="#6366f1" radius={[3, 3, 0, 0]} maxBarSize={30} />
              <Bar yAxisId="right" dataKey="revenue" name="Revenue"     fill="#10b981" radius={[3, 3, 0, 0]} maxBarSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Discovery Channels */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-blue-500" />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Discovery Channels</h2>
          </div>
          <PieChart width={160} height={140} className="mx-auto">
            <Pie data={discoveryChannels} cx={75} cy={65} innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="count">
              {discoveryChannels.map((d, i) => <Cell key={i} fill={d.color} />)}
            </Pie>
            <Tooltip formatter={(v: number) => [v, 'Clients']} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
          </PieChart>
          <div className="mt-3 space-y-1.5">
            {discoveryChannels.map(d => (
              <div key={d.channel} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="text-slate-600 dark:text-slate-400">{d.channel}</span>
                </div>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{d.count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Client Table */}
      <Card className="p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Client Roster</h2>
          <div className="flex flex-wrap gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name or source…"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-48 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:text-white"
              />
            </div>
            {/* Status filter */}
            {(['All', 'Active', 'At Risk', 'Inactive'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                  statusFilter === s
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                )}
              >{s}</button>
            ))}
            {/* Sort */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="revenue">Sort: Revenue</option>
              <option value="loyalty">Sort: Loyalty Days</option>
              <option value="lastAppt">Sort: Recent Appt</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50">
                {['Client', 'Booked', 'Canceled', 'Visits', 'Revenue', 'Discovery', 'Loyalty Days', 'Last Appt', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-sm text-slate-400">No clients match your filters.</td>
                </tr>
              ) : filtered.map(c => (
                <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{c.name}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{c.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300 font-medium">{c.bookedAppts}</td>
                  <td className="px-4 py-3 text-red-500 font-medium">{c.canceledAppts}</td>
                  <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400 font-semibold">{c.bookedAppts - c.canceledAppts}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">{fmtExact(c.totalRevenue)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {c.discovery}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                      <Award className="w-3 h-3 text-amber-500" />
                      {c.loyaltyDays} days
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', daysBadgeColor(c.daysSinceLastAppt))}>
                      <Clock className="w-2.5 h-2.5 mr-1" />
                      {c.daysSinceLastAppt}d ago
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      'inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full',
                      c.status === 'Active'   ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' :
                      c.status === 'At Risk'  ? 'bg-amber-50   text-amber-700   dark:bg-amber-500/10   dark:text-amber-400'   :
                                                'bg-red-50     text-red-700     dark:bg-red-500/10     dark:text-red-400'
                    )}>
                      <span className={cn('w-1.5 h-1.5 rounded-full',
                        c.status === 'Active'  ? 'bg-emerald-500' :
                        c.status === 'At Risk' ? 'bg-amber-500'   : 'bg-red-500'
                      )} />
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs text-slate-400">
          <span>{filtered.length} of {clients.length} clients shown</span>
          <span>{activeClients} active · {atRiskClients} at risk · {clients.filter(c => c.status === 'Inactive').length} inactive</span>
        </div>
      </Card>
    </div>
  );
}
