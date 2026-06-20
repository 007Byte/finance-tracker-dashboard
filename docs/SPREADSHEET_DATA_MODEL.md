# Financial Tracking System - Data Model & Architecture

---

## DATA FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER INPUT (Daily)                          │
├─────────────────────────────────────────────────────────────────┤
│ • Record Expenses → Expenditure Ledger                         │
│ • Record Income  → Earnings Ledger                             │
│ • Update CC Info → CC Tracker                                  │
│ • Add Clients    → Client Analysis                             │
└────────────┬──────────────────────────────────────────────────┬─┘
             │                                                  │
             ▼                                                  ▼
    ┌─────────────────────┐                      ┌──────────────────────┐
    │ EXPENDITURE LEDGER  │                      │  EARNINGS LEDGER     │
    ├─────────────────────┤                      ├──────────────────────┤
    │ • Description       │                      │ • Source             │
    │ • Date              │                      │ • Date               │
    │ • Foreign Cost (₱)  │ ─────┐              │ • Foreign Revenue    │
    │ • Domestic Cost ($) │      │              │ • Domestic Revenue   │
    │ • Category          │      │              │ • Client Name        │
    │ • Retailer          │      │              │ • Canceled flag      │
    │ • Who Paid?         │      │              │ • Contact info       │
    │ (995 rows)          │      │              │ (987 rows)           │
    └─────────────────────┘      │              └──────────────────────┘
             │                   │                        │
             │                   │                        │
             └───────────┬───────┘                        │
                         │                                │
                         ▼                                ▼
            ┌─────────────────────────────┐  ┌──────────────────────┐
            │   CALCULATIONS SHEET         │  │  CLIENT ANALYSIS     │
            ├─────────────────────────────┤  ├──────────────────────┤
            │ • Monthly Summaries          │  │ • Client names       │
            │ • Revenue by Month           │  │ • Booked appts       │
            │ • Expense by Month           │  │ • Canceled appts     │
            │ • Category Totals            │  │ • Total revenue      │
            │ • Retailer Totals            │  │ • Loyalty metrics    │
            │ (Using SUMIF formulas)       │  │ (Using FILTER)       │
            │                              │  │ (999 rows)           │
            └──────────────┬───────────────┘  └──────────┬───────────┘
                           │                             │
                           └──────────────┬──────────────┘
                                          │
                                          ▼
                        ┌──────────────────────────────┐
                        │ ANNUAL FINANCIAL OVERVIEW    │
                        ├──────────────────────────────┤
                        │ • Monthly Revenue Comparison  │
                        │ • Monthly Expense Comparison  │
                        │ • Quarterly P&L Analysis      │
                        │ • Year-over-Year Trends       │
                        │ • Net Margin Analysis         │
                        │ (101 rows)                    │
                        └──────────────────────────────┘
                                   │
                                   ▼
                        ┌──────────────────────────────┐
                        │   DASHBOARD VISUALIZATIONS   │
                        ├──────────────────────────────┤
                        │ • Revenue vs Expense Charts   │
                        │ • Monthly Trend Analysis      │
                        │ • Category Breakdown          │
                        │ • Quarterly Margins           │
                        │ • Client Performance          │
                        └──────────────────────────────┘
```

---

## SHEET INTERDEPENDENCIES

### Master Data Sources
```
┌──────────────────────┐
│   DROP_DOWN SHEET    │  ← Validation Lists (46 columns)
│   (Reference Data)   │
└──────────────────────┘
        │
        ├─→ Category Dropdown (Expense_DD_Category)
        ├─→ Housing Retailers (ACE Hardware, Daiso Japan, etc.)
        ├─→ Grocery Retailers (SM Hypermarket, WalterMart, etc.)
        ├─→ Transportation (Grab, Uber, Lyft, etc.)
        ├─→ Utilities (Electric, WiFi, Rent, etc.)
        ├─→ Finance Accounts (Chase, Navy Fed, CapitalOne)
        └─→ ... and 40+ more reference lists
```

### Transactional Data
```
EXPENDITURE LEDGER  ──┐
(995 transactions)    ├──→ CALCULATIONS SHEET ──┐
EARNINGS LEDGER       │                         │
(987 transactions)  ──┘                         ├──→ ANNUAL OVERVIEW
CLIENT ANALYSIS       │                         │     (Monthly/Quarterly
(999 records)       ──┘                         │      Summaries)
                                                │
                                                ├──→ Visualizations
                                                │
                                                └──→ Performance
                                                     Metrics
```

### Configuration Data
```
┌──────────────────────┐
│    SETTINGS SHEET    │
├──────────────────────┤
│ Currency Rate: 55    │ ──→ Used in all currency conversion formulas
│ Domestic Currency: 1 │
│ Category Config      │ ──→ Controls dropdown options
│ Retailer Config      │
└──────────────────────┘
```

---

## ENTITY RELATIONSHIPS

### Core Entities

```
EXPENSE
├── ID: Row number in Expenditure Ledger
├── Description: Text
├── Date: DateTime
├── Amount: 
│   ├── Foreign (₱): Numeric
│   └── Domestic ($): Numeric [Derived: Foreign / Rate]
├── Category: FK → Drop_Down.Expense_DD_Category
├── Retailer: FK → Drop_Down.[Category]-Retailers
└── Who_Paid: Text (usually "Walker Yturbides")

INCOME
├── ID: Row number in Earnings Ledger
├── Source: Text (VA, City of Randolph, etc.)
├── Date: DateTime
├── Amount:
│   ├── Foreign (₱): Optional
│   └── Domestic ($): Numeric
├── Recipient: Text
├── Is_Canceled: Boolean
├── Client: FK → Client_Analysis.Clients [Optional]
├── Phone: Text
├── Email: Text
└── Comments: Text

CLIENT
├── ID: Row number in Client Analysis
├── Name: Text
├── Booked_Appointments: Integer
├── Canceled_Appointments: Integer
├── Revenue: Currency [Derived: SUM from Earnings where client = Name]
├── Contact:
│   ├── Phone: Text
│   └── Email: Text
├── Discovery_Channel: Text
├── Loyalty_Days: Integer [Derived: TODAY - First_Contact]
└── Last_Appointment: Date

CREDIT_CARD_ACCOUNT
├── ID: CC Tracker row
├── Name: Text (Chase, Navy Fed, etc.)
├── Interest_Rate: Percentage
├── Credit_Limit: Currency
├── Statement_Date: Day of month
├── Due_Date: Day of month
├── Auto_Pay_Enabled: Boolean
├── Account_Open_Date: Date
└── CLI_Schedule: [Dates]
```

---

## CALCULATION HIERARCHY

### Level 0: Raw Input
```
Expenditure Ledger (Direct User Input)
└─ Foreign Cost (₱) or Domestic Cost ($)
```

### Level 1: Computed Transactions
```
Expenditure Ledger Row:
  Domestic Cost = Foreign Cost / Settings.Conversion_Rate
  Exp Total = Qty × Domestic Cost
```

```
Earnings Ledger Row:
  Rev Total = Domestic Revenue (or Foreign / Conversion_Rate)
```

### Level 2: Aggregated by Period
```
Calculations Sheet:
  Monthly_Revenue[Month] = SUM(Earnings_Ledger where DATE matches Month)
  Monthly_Expense[Month] = SUM(Expenditure_Ledger where DATE matches Month)
```

### Level 3: Summary Analytics
```
Annual Financial Overview:
  Q1_Revenue = Monthly_Revenue[Jan] + Monthly_Revenue[Feb] + Monthly_Revenue[Mar]
  Q1_Expense = Monthly_Expense[Jan] + Monthly_Expense[Feb] + Monthly_Expense[Mar]
  Q1_Margin = (Q1_Revenue - Q1_Expense) / Q1_Revenue
  
  YoY_Change = (2025_Q1 - 2026_Q1) / 2025_Q1
```

### Level 4: Dashboard Metrics (Client Analysis)
```
Client[Name].Total_Revenue = SUM(Earnings where Client_Name = Name)
Client[Name].Booked_Count = COUNT(Earnings where Client_Name = Name)
Client[Name].Canceled_Count = SUM(Earnings where Client_Name = Name AND Canceled = TRUE)
Client[Name].Loyalty_Days = TODAY - MIN(Earnings_Date where Client_Name = Name)
```

---

## DATA TYPES & CONSTRAINTS

| Field | Type | Constraint | Example |
|---|---|---|---|
| Date | DateTime | >= 2025-01-01 | 2025-01-08 |
| Foreign Cost (₱) | Decimal(10,2) | >= 0 | 486.13 |
| Domestic Cost ($) | Decimal(10,2) | >= 0 | 8.59 |
| Quantity | Integer | >= 1 | 1 |
| Category | Enum | Must be in Drop_Down.Expense_DD_Category | "Transportation" |
| Retailer | Enum | Must be in Drop_Down.[Category]-Retailers | "Grab" |
| Client Name | Text | Max 255 chars | "Walker Yturbides" |
| Email | Text | Valid email format | "walker@example.com" |
| Phone | Text | Phone format | "+1-555-123-4567" |
| Interest Rate | Percentage | 0-100 | 28.49 |
| Is_Canceled | Boolean | TRUE/FALSE | FALSE |
| Conversion Rate | Decimal(10,2) | > 0 | 55.0 |

---

## FORMULA PATTERNS

### Pattern 1: Currency Conversion with Validation
```excel
=IF(AND(D3>0, D3<>""), D3/Settings.Conversion_Rate, "")
```
- Checks if value exists AND is positive
- Divides by conversion rate (55 for PHP)
- Returns empty string if validation fails

### Pattern 2: Derived Totals with Quantity
```excel
=IFERROR(IF(C3="", 1, C3) * E3, "")
```
- If Qty is empty, defaults to 1
- Multiplies Qty × Unit Cost
- Returns empty if error occurs

### Pattern 3: Named Range Aggregation
```excel
=SUM(FILTER(Earnings_USD_Revenue, 
            LOWER(TRIM(SUBSTITUTE(Earnings_Client_Name, CHAR(160), ""))) = 
            LOWER(TRIM(SUBSTITUTE(A104, CHAR(160), "")))
))
```
- Creates named range from Earnings Ledger
- Filters by client name (case-insensitive)
- Removes extra whitespace characters
- Sums matching values

### Pattern 4: Date Difference Calculations
```excel
=DAYS(TODAY(), Last_Apt_Date)
```
- Calculates days since last appointment
- Used for loyalty metrics and recency analysis

---

## KEY METRICS & FORMULAS

### Personal Finance Metrics
```
Monthly Savings Rate = (Monthly_Revenue - Monthly_Expense) / Monthly_Revenue
Quarterly Margin = (Q_Revenue - Q_Expense) / Q_Revenue
Annualized Savings = Total_2025_Revenue - Total_2025_Expense
```

### Client Business Metrics
```
Client_Utilization_Rate = Client_Visits / Client_Booked_Appointments
Client_Revenue_Per_Visit = Client_Total_Revenue / Client_Visits
Client_Lifetime_Value = Client_Total_Revenue
Client_Days_Active = TODAY - Client_First_Contact_Date
```

### Expense Analysis
```
Category_Percentage = Category_Total / Total_Expenses
Highest_Spending_Category = MAX(All_Categories)
Monthly_Burn_Rate = Average_Monthly_Expense
```

---

## DATA QUALITY ISSUES & NOTES

### Known Gaps
1. **Q2 2025 (APR-JUN):** No revenue or expense records
   - Possible: Gap in tracking, extended trip, or data entry pause
   - Impact: Q2 margin calculations return 0
   - Recovery: Re-entry or data import needed

2. **Client Data Underutilization**
   - Earnings Ledger has Client columns but mostly empty
   - VA income (primary source) not linked to clients
   - Impact: Client Analysis shows potential but lacks real data
   - Recovery: Backfill client names in Earnings records

3. **Foreign Currency Inconsistency**
   - Some expenses tracked only in ₱ (calculated to $)
   - Some expenses tracked only in $ (no ₱ entry)
   - VA income has no ₱ component at all
   - Impact: Conversion calculation may be unreliable for mixed entries

### Data Validation Status
```
✓ Date ranges are valid (Jan 2025 onwards)
✓ Currency amounts are positive
✓ Categories use dropdown validation
✓ Formulas handle missing values (mostly)
✗ No constraint on duplicate transactions
✗ No audit trail for modifications
✗ No data source tracking (manual vs API)
```

---

## INTEGRATION POINTS WITH WEALTHUP

### Data Import Candidates
```
Source Sheet           → WealthUp Feature
─────────────────────────────────────────────
Earnings Ledger        → Income Pillars (diversification)
Expenditure Ledger     → Budget Management (category tracking)
Annual Overview        → Wealth Score (savings rate component)
Client Analysis        → Business Owner Profile
CC Tracker             → Debt Management (credit utilization)
Calculations           → Analytics Dashboard
```

### Data Export Scenarios
```
WealthUp → Spreadsheet (Bidirectional):
────────────────────────────────────────
1. User manually exports transactions from WealthUp
2. User manually imports investments, tax records
3. Plaid API import (future) → auto-sync transactions
4. Supabase integration (future) → real-time sync
```

---

## RECOMMENDED ENHANCEMENTS

### Immediate (Quick Wins)
1. Add data validation for all date columns
2. Create backup sheet with formulas to check data integrity
3. Document all named ranges
4. Add data entry validation rules

### Short-term (1-3 months)
1. Implement audit log for modifications
2. Create data import template for bulk entry
3. Add contingency tracking (emergency fund)
4. Link taxes paid to expense categories

### Long-term (Future WealthUp Integration)
1. API to sync with WealthUp platform
2. Auto-categorization using ML
3. Real-time Plaid account linking
4. Cryptocurrency wallet tracking
5. Tax optimization recommendations
