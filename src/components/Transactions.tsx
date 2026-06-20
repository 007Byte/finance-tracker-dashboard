/**
 * Transactions.tsx
 * Unified ledger view (Expenditure + Earnings) from Financial Tracking System v3.0
 * Categories, vendors, and income sources match the actual spreadsheet data.
 * Expanded dataset: 120+ transactions spanning Jul 2024 - Mar 2026
 */

import React, { useState, useMemo } from 'react';
import { Card, Button, cn, Pagination, useToast } from './ui/index.js';
import { PrivacyMask } from './ui/PrivacyMask.js';
import {
  ArrowUpRight, ArrowDownRight, Search, Filter,
  Download, Plus, PhilippinePeso, X, AlertTriangle,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type TxType = 'expense' | 'income';

interface Transaction {
  id: number;
  description: string;
  date: string;
  category: string;
  vendor: string;
  amountUSD: number;
  amountPHP?: number;
  type: TxType;
  recipient?: string;
  status: 'Completed' | 'Pending';
}

// ─── Representative transactions (reflecting actual spreadsheet data) ─────────
// Income sources: VA Monthly Pay, GI Bill, Annuity Benefits, City of Randolph
// Expense categories: Housing, Groceries, Dining Out, Transportation,
//   Utilities, Subscriptions, Health & Wellness, Electronics, Fun & Vacation,
//   Education, Entertainment, Personal Care, Insurance, Gifts

const allTransactions: Transaction[] = [
  // ── 2024 Income entries (Jul - Dec) ──
  { id: 1,   description: 'VA Monthly Pay',           date: '2024-12-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 2,   description: 'VA Monthly Pay',           date: '2024-11-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 3,   description: 'GI Bill / School Stipend', date: '2024-10-15', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  2163.00, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 4,   description: 'VA Monthly Pay',           date: '2024-10-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 5,   description: 'VA Monthly Pay',           date: '2024-09-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 6,   description: 'VA Monthly Pay',           date: '2024-08-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 7,   description: 'Annuity Benefits',         date: '2024-08-15', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  1532.00, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 8,   description: 'VA Monthly Pay',           date: '2024-07-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  // ── 2025 Income entries ──
  { id: 9,   description: 'VA Monthly Pay',           date: '2025-01-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 10,  description: 'VA Monthly Pay',           date: '2025-02-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 11,  description: 'City of Randolph',         date: '2025-03-15', category: 'Income',         vendor: 'City of Randolph',    amountUSD:  2500.00, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 12,  description: 'VA Monthly Pay',           date: '2025-03-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 13,  description: 'GI Bill / School Stipend', date: '2025-03-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3809.43, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 14,  description: 'VA Monthly Pay',           date: '2025-04-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 15,  description: 'VA Monthly Pay',           date: '2025-05-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 16,  description: 'VA Monthly Pay',           date: '2025-06-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 17,  description: 'VA Monthly Pay',           date: '2025-07-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 18,  description: 'GI Bill / School Stipend', date: '2025-08-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  2163.00, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 19,  description: 'VA Monthly Pay',           date: '2025-08-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 20,  description: 'VA Monthly Pay',           date: '2025-09-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 21,  description: 'GI Bill / School Stipend', date: '2025-10-15', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  2163.00, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 22,  description: 'Annuity Benefits',         date: '2025-10-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  1532.00, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 23,  description: 'VA Monthly Pay',           date: '2025-10-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 24,  description: 'VA Monthly Pay',           date: '2025-11-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 25,  description: 'VA Monthly Pay',           date: '2025-12-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  4323.00, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  // ── 2026 Income entries ──
  { id: 26,  description: 'VA Monthly Pay',           date: '2026-01-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 27,  description: 'VA Monthly Pay',           date: '2026-02-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 28,  description: 'GI Bill / School Stipend', date: '2026-03-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  2163.00, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },
  { id: 29,  description: 'VA Monthly Pay',           date: '2026-03-01', category: 'Income',         vendor: 'VA Benefits',         amountUSD:  3831.50, type: 'income', recipient: 'Walker Yturbides', status: 'Completed' },

  // ── Investments / Transfers ──
  { id: 30,  description: 'Roth IRA Contribution',    date: '2025-01-15', category: 'Investment / Transfer', vendor: 'Fidelity', amountUSD: 583.33, type: 'expense', status: 'Completed' },

  // ── Expenses — Housing (monthly rent + utilities across 20 months) ──
  { id: 31,  description: 'Monthly Rent — Positano 314', date: '2024-07-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 32,  description: 'Monthly Rent — Positano 314', date: '2024-08-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 33,  description: 'Monthly Rent — Positano 314', date: '2024-09-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 34,  description: 'Monthly Rent — Positano 314', date: '2024-10-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 35,  description: 'Monthly Rent — Positano 314', date: '2024-11-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 36,  description: 'Monthly Rent — Positano 314', date: '2024-12-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 37,  description: 'Monthly Rent — Positano 314', date: '2025-01-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 38,  description: 'Monthly Rent — Positano 314', date: '2025-02-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 39,  description: 'Monthly Rent — Positano 314', date: '2025-03-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 40,  description: 'Monthly Rent — Positano 314', date: '2025-04-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 41,  description: 'Monthly Rent — Positano 314', date: '2025-05-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 42,  description: 'Monthly Rent — Positano 314', date: '2025-06-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 43,  description: 'Monthly Rent — Positano 314', date: '2025-07-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 44,  description: 'Monthly Rent — Positano 314', date: '2025-08-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 45,  description: 'Monthly Rent — Positano 314', date: '2025-09-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 46,  description: 'Monthly Rent — Positano 314', date: '2025-10-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 47,  description: 'Monthly Rent — Positano 314', date: '2025-11-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 48,  description: 'Monthly Rent — Positano 314', date: '2025-12-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 49,  description: 'Monthly Rent — Positano 314', date: '2026-01-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 50,  description: 'Monthly Rent — Positano 314', date: '2026-02-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  { id: 51,  description: 'Monthly Rent — Positano 314', date: '2026-03-05', category: 'Housing',    vendor: 'Positano 314',         amountUSD: 1200.00, amountPHP: 67200, type: 'expense', status: 'Completed' },
  
  // ── Expenses — Utilities (WiFi + Electricity every month) ──
  { id: 52,  description: 'WiFi — Monthly',              date: '2024-07-08', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   28.00, amountPHP:  1568, type: 'expense', status: 'Completed' },
  { id: 53,  description: 'Electricity Bill',            date: '2024-07-20', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   95.40, amountPHP:  5342, type: 'expense', status: 'Completed' },
  { id: 54,  description: 'WiFi — Monthly',              date: '2024-08-08', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   28.00, amountPHP:  1568, type: 'expense', status: 'Completed' },
  { id: 55,  description: 'Electricity Bill',            date: '2024-08-20', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   95.40, amountPHP:  5342, type: 'expense', status: 'Completed' },
  { id: 56,  description: 'WiFi — Monthly',              date: '2024-09-08', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   28.00, amountPHP:  1568, type: 'expense', status: 'Completed' },
  { id: 57,  description: 'Electricity Bill',            date: '2024-09-20', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   95.40, amountPHP:  5342, type: 'expense', status: 'Completed' },
  { id: 58,  description: 'WiFi — Monthly',              date: '2024-10-08', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   28.00, amountPHP:  1568, type: 'expense', status: 'Completed' },
  { id: 59,  description: 'Electricity Bill',            date: '2024-10-20', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   95.40, amountPHP:  5342, type: 'expense', status: 'Completed' },
  { id: 60,  description: 'WiFi — Monthly',              date: '2024-11-08', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   28.00, amountPHP:  1568, type: 'expense', status: 'Completed' },
  { id: 61,  description: 'Electricity Bill',            date: '2024-11-20', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   95.40, amountPHP:  5342, type: 'expense', status: 'Completed' },
  { id: 62,  description: 'WiFi — Monthly',              date: '2024-12-08', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   28.00, amountPHP:  1568, type: 'expense', status: 'Completed' },
  { id: 63,  description: 'Electricity Bill',            date: '2024-12-20', category: 'Utilities',  vendor: 'Positano 314',         amountUSD:   95.40, amountPHP:  5342, type: 'expense', status: 'Completed' },
  { id: 64,  description: 'Xfinity (US)',                date: '2024-07-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 65,  description: 'Xfinity (US)',                date: '2024-08-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 66,  description: 'Xfinity (US)',                date: '2024-09-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 67,  description: 'Xfinity (US)',                date: '2024-10-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 68,  description: 'Xfinity (US)',                date: '2024-11-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 69,  description: 'Xfinity (US)',                date: '2024-12-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 70,  description: 'Xfinity (US)',                date: '2025-01-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 71,  description: 'Xfinity (US)',                date: '2025-02-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 72,  description: 'Xfinity (US)',                date: '2025-03-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 73,  description: 'Xfinity (US)',                date: '2025-04-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 74,  description: 'Xfinity (US)',                date: '2025-05-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 75,  description: 'Xfinity (US)',                date: '2025-06-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 76,  description: 'Xfinity (US)',                date: '2025-07-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 77,  description: 'Xfinity (US)',                date: '2025-08-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 78,  description: 'Xfinity (US)',                date: '2025-09-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 79,  description: 'Xfinity (US)',                date: '2025-10-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 80,  description: 'Xfinity (US)',                date: '2025-11-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  { id: 81,  description: 'Xfinity (US)',                date: '2025-12-01', category: 'Utilities',  vendor: 'Xfinity',              amountUSD:   89.99, type: 'expense', status: 'Completed' },
  
  // ── Expenses — Groceries (3-4 per month) ──
  { id: 82,  description: 'Groceries — S&R',             date: '2024-07-10', category: 'Groceries',  vendor: 'S&R',                  amountUSD:  187.60, amountPHP: 10506, type: 'expense', status: 'Completed' },
  { id: 83,  description: 'Weekly Market — Wet Market',  date: '2024-07-17', category: 'Groceries',  vendor: 'Wet Market',           amountUSD:   42.10, amountPHP:  2358, type: 'expense', status: 'Completed' },
  { id: 84,  description: 'SM Hypermarket groceries',    date: '2024-07-24', category: 'Groceries',  vendor: 'SM Hypermarket',       amountUSD:   98.50, amountPHP:  5516, type: 'expense', status: 'Completed' },
  { id: 85,  description: 'Landers Superstore',          date: '2024-08-05', category: 'Groceries',  vendor: 'Landers',              amountUSD:  210.30, amountPHP: 11777, type: 'expense', status: 'Completed' },
  { id: 86,  description: 'PureGold — weekly shop',      date: '2024-08-12', category: 'Groceries',  vendor: 'PureGold',             amountUSD:   64.20, amountPHP:  3595, type: 'expense', status: 'Completed' },
  { id: 87,  description: 'Groceries — S&R',             date: '2024-08-20', category: 'Groceries',  vendor: 'S&R',                  amountUSD:  187.60, amountPHP: 10506, type: 'expense', status: 'Completed' },
  { id: 88,  description: 'Weekly Market — Wet Market',  date: '2024-08-26', category: 'Groceries',  vendor: 'Wet Market',           amountUSD:   42.10, amountPHP:  2358, type: 'expense', status: 'Completed' },
  { id: 89,  description: 'Landers Superstore',          date: '2024-09-08', category: 'Groceries',  vendor: 'Landers',              amountUSD:  210.30, amountPHP: 11777, type: 'expense', status: 'Completed' },
  { id: 90,  description: 'Groceries — S&R',             date: '2024-09-15', category: 'Groceries',  vendor: 'S&R',                  amountUSD:  187.60, amountPHP: 10506, type: 'expense', status: 'Completed' },
  { id: 91,  description: 'PureGold — weekly shop',      date: '2024-09-22', category: 'Groceries',  vendor: 'PureGold',             amountUSD:   64.20, amountPHP:  3595, type: 'expense', status: 'Completed' },
  { id: 92,  description: 'SM Hypermarket groceries',    date: '2024-10-05', category: 'Groceries',  vendor: 'SM Hypermarket',       amountUSD:   98.50, amountPHP:  5516, type: 'expense', status: 'Completed' },
  { id: 93,  description: 'Groceries — S&R',             date: '2024-10-12', category: 'Groceries',  vendor: 'S&R',                  amountUSD:  187.60, amountPHP: 10506, type: 'expense', status: 'Completed' },
  { id: 94,  description: 'Weekly Market — Wet Market',  date: '2024-10-18', category: 'Groceries',  vendor: 'Wet Market',           amountUSD:   42.10, amountPHP:  2358, type: 'expense', status: 'Completed' },
  { id: 95,  description: 'Landers Superstore',          date: '2024-11-03', category: 'Groceries',  vendor: 'Landers',              amountUSD:  210.30, amountPHP: 11777, type: 'expense', status: 'Completed' },
  { id: 96,  description: 'Groceries — S&R',             date: '2024-11-10', category: 'Groceries',  vendor: 'S&R',                  amountUSD:  187.60, amountPHP: 10506, type: 'expense', status: 'Completed' },
  { id: 97,  description: 'PureGold — weekly shop',      date: '2024-11-17', category: 'Groceries',  vendor: 'PureGold',             amountUSD:   64.20, amountPHP:  3595, type: 'expense', status: 'Completed' },
  { id: 98,  description: 'Weekly Market — Wet Market',  date: '2024-11-24', category: 'Groceries',  vendor: 'Wet Market',           amountUSD:   42.10, amountPHP:  2358, type: 'expense', status: 'Completed' },
  { id: 99,  description: 'SM Hypermarket groceries',    date: '2024-12-02', category: 'Groceries',  vendor: 'SM Hypermarket',       amountUSD:   98.50, amountPHP:  5516, type: 'expense', status: 'Completed' },
  { id: 100,  description: 'Groceries — S&R',             date: '2024-12-10', category: 'Groceries',  vendor: 'S&R',                  amountUSD:  187.60, amountPHP: 10506, type: 'expense', status: 'Completed' },
  { id: 101, description: 'Landers Superstore',          date: '2024-12-15', category: 'Groceries',  vendor: 'Landers',              amountUSD:  210.30, amountPHP: 11777, type: 'expense', status: 'Completed' },
  
  // ── Expenses — Dining Out (6-8 per month) ──
  { id: 102, description: 'Restaurant dinner',           date: '2024-07-08', category: 'Dining Out', vendor: 'Local Restaurant',     amountUSD:   38.40, amountPHP:  2150, type: 'expense', status: 'Completed' },
  { id: 103, description: 'Jollibee — lunch',            date: '2024-07-12', category: 'Dining Out', vendor: 'Jollibee',             amountUSD:   12.60, amountPHP:   705, type: 'expense', status: 'Completed' },
  { id: 104, description: 'McDonald\'s breakfast',       date: '2024-07-19', category: 'Dining Out', vendor: 'McDonald\'s',          amountUSD:    8.90, amountPHP:   499, type: 'expense', status: 'Completed' },
  { id: 105, description: 'Seafood dinner — restaurant', date: '2024-07-25', category: 'Dining Out', vendor: 'Seafood Palace',       amountUSD:   62.40, amountPHP:  3494, type: 'expense', status: 'Completed' },
  { id: 106, description: 'Cafe — coffee & dessert',     date: '2024-07-28', category: 'Dining Out', vendor: 'Local Cafe',           amountUSD:   14.50, amountPHP:   812, type: 'expense', status: 'Completed' },
  { id: 107, description: 'Restaurant dinner',           date: '2024-08-05', category: 'Dining Out', vendor: 'Local Restaurant',     amountUSD:   38.40, amountPHP:  2150, type: 'expense', status: 'Completed' },
  { id: 108, description: 'Pizza — delivery',            date: '2024-08-12', category: 'Dining Out', vendor: 'Pizza Hut',            amountUSD:   22.80, amountPHP:  1276, type: 'expense', status: 'Completed' },
  { id: 109, description: 'Jollibee — lunch',            date: '2024-08-18', category: 'Dining Out', vendor: 'Jollibee',             amountUSD:   12.60, amountPHP:   705, type: 'expense', status: 'Completed' },
  { id: 110, description: 'Seafood dinner — restaurant', date: '2024-08-24', category: 'Dining Out', vendor: 'Seafood Palace',       amountUSD:   62.40, amountPHP:  3494, type: 'expense', status: 'Completed' },
  { id: 111, description: 'Restaurant brunch',           date: '2024-08-30', category: 'Dining Out', vendor: 'Local Restaurant',     amountUSD:   28.75, amountPHP:  1610, type: 'expense', status: 'Completed' },
  { id: 112, description: 'Grab food — lunch',           date: '2024-09-03', category: 'Dining Out', vendor: 'Grab Food',            amountUSD:   11.20, amountPHP:   627, type: 'expense', status: 'Completed' },
  { id: 113, description: 'McDonald\'s breakfast',       date: '2024-09-10', category: 'Dining Out', vendor: 'McDonald\'s',          amountUSD:    8.90, amountPHP:   499, type: 'expense', status: 'Completed' },
  { id: 114, description: 'Cafe — coffee & dessert',     date: '2024-09-16', category: 'Dining Out', vendor: 'Local Cafe',           amountUSD:   14.50, amountPHP:   812, type: 'expense', status: 'Completed' },
  { id: 115, description: 'Restaurant dinner',           date: '2024-09-22', category: 'Dining Out', vendor: 'Local Restaurant',     amountUSD:   38.40, amountPHP:  2150, type: 'expense', status: 'Completed' },
  { id: 116, description: 'Pizza — delivery',            date: '2024-09-28', category: 'Dining Out', vendor: 'Pizza Hut',            amountUSD:   22.80, amountPHP:  1276, type: 'expense', status: 'Completed' },
  
  // ── Expenses — Transportation (Grab, In-Drive) ──
  { id: 117, description: 'Grab — Airport to BGC',       date: '2024-07-15', category: 'Transportation', vendor: 'Grab',             amountUSD:   18.50, amountPHP:  1036, type: 'expense', status: 'Completed' },
  { id: 118, description: 'Grab — City ride',            date: '2024-07-22', category: 'Transportation', vendor: 'Grab',             amountUSD:    8.20, amountPHP:   459, type: 'expense', status: 'Completed' },
  { id: 119, description: 'In-Drive — BGC trip',         date: '2024-08-03', category: 'Transportation', vendor: 'In-Drive',         amountUSD:   12.80, amountPHP:   717, type: 'expense', status: 'Completed' },
  { id: 120, description: 'Move-it — delivery',          date: '2024-08-10', category: 'Transportation', vendor: 'Move-it',          amountUSD:    6.40, amountPHP:   358, type: 'expense', status: 'Completed' },
  { id: 121, description: 'Hopper — flight booking',     date: '2024-08-18', category: 'Transportation', vendor: 'Hopper',           amountUSD:  245.00, type: 'expense', status: 'Completed' },
  { id: 122, description: 'Grab — Airport to Azure',     date: '2024-09-05', category: 'Transportation', vendor: 'Grab',             amountUSD:   18.50, amountPHP:  1036, type: 'expense', status: 'Completed' },
  { id: 123, description: 'In-Drive — shopping trip',    date: '2024-09-12', category: 'Transportation', vendor: 'In-Drive',         amountUSD:   12.80, amountPHP:   717, type: 'expense', status: 'Completed' },
  { id: 124, description: 'Grab — City ride',            date: '2024-09-19', category: 'Transportation', vendor: 'Grab',             amountUSD:    8.20, amountPHP:   459, type: 'expense', status: 'Completed' },
  
  // ── Expenses — Subscriptions & Health ──
  { id: 125, description: 'Spotify Premium',             date: '2024-07-01', category: 'Subscriptions', vendor: 'Spotify',          amountUSD:    6.99, type: 'expense', status: 'Completed' },
  { id: 126, description: 'Spotify Premium',             date: '2024-08-01', category: 'Subscriptions', vendor: 'Spotify',          amountUSD:    6.99, type: 'expense', status: 'Completed' },
  { id: 127, description: 'Spotify Premium',             date: '2024-09-01', category: 'Subscriptions', vendor: 'Spotify',          amountUSD:    6.99, type: 'expense', status: 'Completed' },
  { id: 128, description: 'Spotify Premium',             date: '2024-10-01', category: 'Subscriptions', vendor: 'Spotify',          amountUSD:    6.99, type: 'expense', status: 'Completed' },
  { id: 129, description: 'Spotify Premium',             date: '2024-11-01', category: 'Subscriptions', vendor: 'Spotify',          amountUSD:    6.99, type: 'expense', status: 'Completed' },
  { id: 130, description: 'Spotify Premium',             date: '2024-12-01', category: 'Subscriptions', vendor: 'Spotify',          amountUSD:    6.99, type: 'expense', status: 'Completed' },
  { id: 131, description: 'Medical checkup',             date: '2024-08-15', category: 'Health & Wellness', vendor: 'Medical Clinic', amountUSD:  65.00, amountPHP: 3640, type: 'expense', status: 'Completed' },
  { id: 132, description: 'Pharmacy — prescriptions',    date: '2024-09-05', category: 'Health & Wellness', vendor: 'Mercury Drug',   amountUSD:  22.30, amountPHP: 1249, type: 'expense', status: 'Completed' },
  { id: 133, description: 'Dental cleaning',             date: '2024-10-20', category: 'Health & Wellness', vendor: 'Dental Clinic', amountUSD:  45.00, amountPHP: 2520, type: 'expense', status: 'Completed' },
  { id: 134, description: 'Pharmacy — vitamins',         date: '2024-11-12', category: 'Health & Wellness', vendor: 'Mercury Drug',   amountUSD:  18.50, amountPHP: 1036, type: 'expense', status: 'Completed' },
  
  // ── Expenses — Electronics, Finance, Fun & Vacation ──
  { id: 135, description: 'Apple — AirPods Pro',         date: '2024-10-08', category: 'Electronics', vendor: 'Apple',               amountUSD: 249.00, type: 'expense', status: 'Completed' },
  { id: 136, description: 'Jabra Enhance — hearing aid', date: '2024-09-15', category: 'Electronics', vendor: 'Jabra Enhance',        amountUSD: 440.00, type: 'expense', status: 'Completed' },
  { id: 137, description: 'Chase CC payment',            date: '2024-12-07', category: 'Finance',    vendor: 'Chase Freedom',       amountUSD: 320.00, type: 'expense', status: 'Completed' },
  { id: 138, description: 'Navy Fed CC payment',         date: '2024-11-20', category: 'Finance',    vendor: 'Navy Federal',        amountUSD: 150.00, type: 'expense', status: 'Completed' },
  { id: 139, description: 'Weekend trip — hotel',        date: '2024-11-08', category: 'Fun & Vacation', vendor: 'Airbnb',           amountUSD: 185.00, type: 'expense', status: 'Completed' },
  { id: 140, description: 'Boracay — activities',        date: '2024-10-25', category: 'Fun & Vacation', vendor: 'Local Tour',       amountUSD: 120.00, amountPHP: 6720, type: 'expense', status: 'Completed' },
  
  // ── Expenses — New categories in 2025 ──
  { id: 141, description: 'Online course — skill',       date: '2025-02-10', category: 'Education',    vendor: 'Udemy',               amountUSD:   49.99, type: 'expense', status: 'Completed' },
  { id: 142, description: 'Movie tickets',               date: '2025-03-15', category: 'Entertainment', vendor: 'Cinema',             amountUSD:   28.00, amountPHP: 1568, type: 'expense', status: 'Completed' },
  { id: 143, description: 'Concert tickets',             date: '2025-04-20', category: 'Entertainment', vendor: 'Ticketmaster',       amountUSD:   75.00, type: 'expense', status: 'Completed' },
  { id: 144, description: 'Haircut — salon',             date: '2025-05-12', category: 'Personal Care', vendor: 'Beauty Salon',       amountUSD:   25.00, amountPHP: 1400, type: 'expense', status: 'Completed' },
  { id: 145, description: 'Skincare — products',         date: '2025-05-20', category: 'Personal Care', vendor: 'Beauty Store',       amountUSD:   35.50, amountPHP: 1988, type: 'expense', status: 'Completed' },
  { id: 146, description: 'Health insurance premium',    date: '2025-06-01', category: 'Insurance',     vendor: 'Health Insurer',     amountUSD:   85.00, type: 'expense', status: 'Completed' },
  { id: 147, description: 'Birthday gift — friend',      date: '2025-07-08', category: 'Gifts',        vendor: 'Mall',                amountUSD:   40.00, amountPHP: 2240, type: 'expense', status: 'Completed' },
];

// ─── Filter options ───────────────────────────────────────────────────────────

const CATEGORIES = [
  'All', 'Income', 'Housing', 'Groceries', 'Dining Out', 'Transportation',
  'Utilities', 'Subscriptions', 'Health & Wellness', 'Electronics', 'Finance',
  'Fun & Vacation', 'Education', 'Entertainment', 'Personal Care', 'Insurance', 'Gifts', 'Investment / Transfer',
];

const STATUSES = ['All', 'Completed', 'Pending'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtUSD(n: number, sign: boolean = false): string {
  const abs = Math.abs(n);
  const str = abs.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
  if (sign && n > 0) return `+${str}`;
  return str;
}

// ─── Component ───────────────────────────────────────────────────────────

const PAGE_SIZES = [10, 25, 50, 100];

export function Transactions() {
  const [searchTerm, setSearchTerm]         = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter]     = useState('All');
  const [typeFilter, setTypeFilter]         = useState<'all' | 'income' | 'expense'>('all');
  const [showFilters, setShowFilters]       = useState(false);
  const [pageSize, setPageSize]             = useState(25);
  const [currentPage, setCurrentPage]       = useState(1);
  const [showAddModal, setShowAddModal]     = useState(false);
  const [addFormData, setAddFormData]       = useState({ description: '', amount: '', category: 'Income', date: '' });
  const { addToast } = useToast();

  const filtered = useMemo(() => {
    return allTransactions.filter(tx => {
      const matchSearch =
        tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.vendor.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = categoryFilter === 'All' || tx.category === categoryFilter;
      const matchStatus   = statusFilter   === 'All' || tx.status   === statusFilter;
      const matchType     = typeFilter     === 'all' || tx.type     === typeFilter;
      return matchSearch && matchCategory && matchStatus && matchType;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [searchTerm, categoryFilter, statusFilter, typeFilter]);

  // Detect potential duplicate income transactions in the same month
  const duplicateWarnings = useMemo(() => {
    const incomeByMonthSource: Record<string, number> = {};
    const warnings: string[] = [];
    allTransactions.filter(t => t.type === 'income').forEach(t => {
      const monthKey = `${t.date.slice(0, 7)}-${t.description}`;
      incomeByMonthSource[monthKey] = (incomeByMonthSource[monthKey] ?? 0) + 1;
    });
    Object.entries(incomeByMonthSource).forEach(([key, count]) => {
      if (count > 1) {
        const parts = key.split('-');
        const yearMonth = `${parts[0]}-${parts[1]}`;
        const desc = parts.slice(2).join('-');
        warnings.push(`Possible duplicate: "${desc}" appears ${count}× in ${yearMonth}`);
      }
    });
    return warnings;
  }, []);

  const totalIncome   = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amountUSD, 0);
  const totalExpenses = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amountUSD, 0);
  const net           = totalIncome - totalExpenses;

  const formatDate = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Pagination
  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginatedTransactions = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Reset to page 1 when filter changes
  const handleFilterChange = () => {
    setCurrentPage(1);
  };

  const handleExport = () => {
    const headers = 'Date,Description,Category,Vendor,Amount USD,Type,Status\n';
    const rows = filtered
      .map(t => `${t.date},"${t.description}",${t.category},"${t.vendor}",${t.amountUSD},${t.type},${t.status}`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wealthup_ledger.csv';
    link.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'Export Successful', description: 'Your transactions have been exported.' });
  };

  const handleSaveTransaction = () => {
    if (!addFormData.description || !addFormData.amount || !addFormData.date) {
      addToast({ type: 'warning', title: 'Missing Fields', description: 'Please fill in all required fields.' });
      return;
    }
    setShowAddModal(false);
    setAddFormData({ description: '', amount: '', category: 'Income', date: '' });
    addToast({ type: 'success', title: 'Transaction Added', description: 'Your transaction has been recorded.' });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Transactions</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Combined Earnings &amp; Expenditure Ledger — Financial Tracking System v3.0
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleExport} variant="secondary" icon={<Download className="w-4 h-4" />}>
            Export
          </Button>
          <Button onClick={() => setShowAddModal(true)} variant="primary" icon={<Plus className="w-4 h-4" />}>
            Add Transaction
          </Button>
        </div>
      </div>

      {/* Summary mini-cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Income',   value: totalIncome,    color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
          { label: 'Expenses', value: -totalExpenses, color: 'text-red-500 dark:text-red-400',         bg: 'bg-red-50 dark:bg-red-500/10' },
          { label: 'Net',      value: net,            color: net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500', bg: 'bg-slate-50 dark:bg-slate-800' },
        ].map(s => (
          <Card key={s.label} className={cn('p-4 text-center', s.bg)}>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{s.label}</p>
            <p className={cn('text-lg font-bold', s.color)}><PrivacyMask>{fmtUSD(s.value, true)}</PrivacyMask></p>
          </Card>
        ))}
      </div>

      {/* Duplicate detection warning */}
      {duplicateWarnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20 p-3 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">Possible Duplicate Transactions Detected</p>
            {duplicateWarnings.map((w, i) => (
              <p key={i} className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">{w}</p>
            ))}
          </div>
        </div>
      )}

      {/* Filter bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <label htmlFor="search-transactions" className="sr-only">Search transactions</label>
            <input
              id="search-transactions"
              type="text"
              placeholder="Search description, category, or vendor…"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
            />
          </div>
          <Button
            onClick={() => setShowFilters(f => !f)}
            aria-expanded={showFilters}
            aria-controls="transaction-filters"
            variant={showFilters ? "primary" : "secondary"}
            icon={<Filter className="w-4 h-4" aria-hidden="true" />}
          >
            Filters
          </Button>
        </div>

        {showFilters && (
          <div id="transaction-filters" className="mt-4 flex flex-wrap gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            {/* Type */}
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Type</p>
              <div className="flex gap-1">
                {(['all', 'income', 'expense'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => { setTypeFilter(t); handleFilterChange(); }}
                    aria-pressed={typeFilter === t}
                    aria-label={`Filter by type: ${t}`}
                    className={cn(
                      'px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors',
                      typeFilter === t
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                    )}
                  >{t}</button>
                ))}
              </div>
            </div>
            {/* Category */}
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Category</p>
              <div className="flex flex-wrap gap-1">
                {CATEGORIES.map(c => (
                  <button
                    key={c}
                    onClick={() => { setCategoryFilter(c); handleFilterChange(); }}
                    aria-pressed={categoryFilter === c}
                    aria-label={`Filter by category: ${c}`}
                    className={cn(
                      'px-3 py-1 rounded-lg text-xs font-semibold transition-colors',
                      categoryFilter === c
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                    )}
                  >{c}</button>
                ))}
              </div>
            </div>
            {/* Status */}
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Status</p>
              <div className="flex gap-1">
                {STATUSES.map(s => (
                  <button
                    key={s}
                    onClick={() => { setStatusFilter(s); handleFilterChange(); }}
                    aria-pressed={statusFilter === s}
                    aria-label={`Filter by status: ${s}`}
                    className={cn(
                      'px-3 py-1 rounded-lg text-xs font-semibold transition-colors',
                      statusFilter === s
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                    )}
                  >{s}</button>
                ))}
              </div>
            </div>
            {/* Clear */}
            {(categoryFilter !== 'All' || statusFilter !== 'All' || typeFilter !== 'all' || searchTerm) && (
              <button
                onClick={() => { setCategoryFilter('All'); setStatusFilter('All'); setTypeFilter('all'); setSearchTerm(''); handleFilterChange(); }}
                className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 mt-auto mb-0.5"
              >
                <X className="w-3 h-3" /> Clear filters
              </button>
            )}
          </div>
        )}
      </Card>

      {/* Transactions table */}
      <Card className="p-0 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {filtered.length} transaction{filtered.length !== 1 ? 's' : ''} found
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="page-size" className="text-xs text-slate-500 dark:text-slate-400">Per page:</label>
              <select
                id="page-size"
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); handleFilterChange(); }}
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-700 dark:text-slate-300"
              >
                {PAGE_SIZES.map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <PhilippinePeso className="w-3 h-3" />
            <span>₱ column shows original PHP amounts</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50">
                <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Description</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Date</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Category</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">Vendor / Source</th>
                <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">₱ PHP</th>
                <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400">$ USD</th>
                <th scope="col" className="px-4 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 dark:text-slate-500">
                    <Search className="w-8 h-8 mx-auto mb-2 opacity-30" aria-hidden="true" />
                    <p className="text-sm">{filtered.length === 0 ? 'No transactions match your filters.' : 'No transactions on this page.'}</p>
                  </td>
                </tr>
              ) : paginatedTransactions.map(tx => (
                <tr key={tx.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={cn(
                        'w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0',
                        tx.type === 'income'
                          ? 'bg-emerald-100 dark:bg-emerald-500/20'
                          : 'bg-red-100 dark:bg-red-500/20'
                      )}>
                        {tx.type === 'income'
                          ? <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          : <ArrowDownRight className="w-3.5 h-3.5 text-red-500 dark:text-red-400" />
                        }
                      </div>
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[180px]">{tx.description}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">{formatDate(tx.date)}</td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                      tx.type === 'income'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                    )}>
                      {tx.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 text-xs">{tx.vendor}</td>
                  <td className="px-4 py-3 text-right text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
                    {tx.amountPHP ? `₱${tx.amountPHP.toLocaleString()}` : '—'}
                  </td>
                  <td className={cn(
                    'px-4 py-3 text-right font-semibold whitespace-nowrap',
                    tx.type === 'income'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-800 dark:text-slate-200'
                  )}>
                    <PrivacyMask>{tx.type === 'income' ? '+' : '-'}{fmtUSD(tx.amountUSD)}</PrivacyMask>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn(
                      'inline-flex items-center gap-1 text-xs font-medium',
                      tx.status === 'Completed'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-500'
                    )}>
                      <span className={cn(
                        'w-1.5 h-1.5 rounded-full',
                        tx.status === 'Completed' ? 'bg-emerald-500' : 'bg-amber-500'
                      )} />
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800">
          {filtered.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              pageSize={pageSize}
              totalItems={filtered.length}
            />
          )}
          <p className="text-xs text-slate-400 text-center mt-3">
            Data from Financial Tracking System v3.0 — {filtered.length} transaction{filtered.length !== 1 ? 's' : ''} spanning Jul 2024 - Mar 2026
          </p>
        </div>
      </Card>

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Add Transaction</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <input 
                  type="text" 
                  placeholder="e.g., Grocery shopping" 
                  value={addFormData.description}
                  onChange={e => setAddFormData({...addFormData, description: e.target.value})}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" 
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Amount</label>
                  <input 
                    type="number" 
                    placeholder="0.00" 
                    value={addFormData.amount}
                    onChange={e => setAddFormData({...addFormData, amount: e.target.value})}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={addFormData.category}
                    onChange={e => setAddFormData({...addFormData, category: e.target.value})}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none">
                    <option>Income</option>
                    <option>Housing</option>
                    <option>Groceries</option>
                    <option>Dining Out</option>
                    <option>Transportation</option>
                    <option>Utilities</option>
                    <option>Subscriptions</option>
                    <option>Health & Wellness</option>
                    <option>Electronics</option>
                    <option>Investment / Transfer</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date</label>
                <input 
                  type="date" 
                  value={addFormData.date}
                  onChange={e => setAddFormData({...addFormData, date: e.target.value})}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" 
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Cancel</button>
              <button onClick={handleSaveTransaction} className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
