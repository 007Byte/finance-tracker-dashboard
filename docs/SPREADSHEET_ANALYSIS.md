# Financial Tracking System Spreadsheet Analysis
**File:** Copy of Version 3.0 Financial Tracking System_Mar_2026 (1).xlsx

---

## OVERVIEW

This is a **comprehensive personal finance tracking spreadsheet** with dual-currency support (USD and PHP), designed for tracking income, expenses, client business data, and annual financial performance.

**Key User Profile:** Walker Yturbides (appears to be based in Philippines with US income sources)

---

## SHEET INVENTORY

| Sheet Name | Purpose | Rows | Cols | Key Data Type |
|---|---|---|---|---|
| **Settings** | Configuration & currency conversion | 1,006 | 28 | Config (currency rates, category mgmt) |
| **Expenditure Ledger** | All expenses with dual currency | 997 | 10 | Transactions (daily expenses) |
| **Earnings Ledger** | All income sources with dual currency | 989 | 33 | Transactions (income, client work) |
| **Annual Financial Overview** | Monthly & quarterly revenue/expense summaries | 101 | 27 | Aggregated analytics & insights |
| **Client Analysis** | Business client tracking & metrics | 1,001 | 16 | Client data (appointments, revenue, loyalty) |
| **Drop_Down** | Dropdown reference lists for data validation | 1,037 | 46 | Lookup lists (categories, retailers, etc.) |
| **Calculations** | Formula-driven computed values for charts | 200 | 26 | Intermediate calculations |
| **NOTES** | User documentation | 40 | 8 | Documentation |
| **CC Tracker** | Credit card account tracking | 7 | 12 | Bank/CC data (rates, limits, payment dates) |

---

## DETAILED SHEET BREAKDOWN

### 1. SETTINGS (Configuration Hub)
**Purpose:** Central control panel for the entire spreadsheet

**Key Configuration Items:**
- **Currency Conversion Flag** (E8): `FALSE` = No conversion needed currently
- **Domestic Currency Rate** (E12): `1.0` (USD)
- **Foreign Currency Rate** (E13): `55.0` (PHP-to-USD conversion: 1 USD = 55 PHP)
- **Category Management:** Instructions to use Categories/Retailers menu
- **Retailer Management:** Dynamic dropdown management

**Structure:**
- Rows 1-20: Main settings
- Rows 60+: Category/Retailer reference lists
- Includes helper text explaining each setting

---

### 2. EXPENDITURE LEDGER (Daily Expenses)
**Purpose:** Comprehensive expense tracking with currency conversion

**Columns:**
1. **Description** (A) - Expense description (e.g., "Grab from Airport to Azure")
2. **Date** (B) - Transaction date (datetime format)
3. **Qty.** (C) - Quantity (usually 1)
4. **₱ Foreign Cost** (D) - Amount in Philippine Peso
5. **$ Domestic Cost** (E) - Converted to USD (formula: `=D/conversion_rate`)
6. **$ Exp. Total** (F) - Final expense total (quantity × domestic cost)
7. **Category** (G) - Expense category (dropdown)
8. **Retailers** (H) - Vendor/retailer name (dropdown)
9. **Who Paid?** (I) - Person responsible (e.g., Walker Yturbides)

**Data Sample (Jan-Mar 2025):**
- **995 expense records** covering:
  - Transportation (Grab rides, taxis)
  - Housing (rent, utilities, setup items)
  - Dining Out (restaurants, fast food)
  - Groceries (supermarkets, wet market)
  - Utilities (electricity, WiFi, rent)
  - Subscriptions (Spotify)
  - Home improvement (ACE Hardware, Department Store items)

**Key Formula Pattern:**
```excel
E3: =IF(AND(D3>0,D3<>""),D3/56.6,"")  # Currency conversion with validation
F3: =IFERROR(IF(C3="",1,C3)*E3,"")    # Quantity × domestic cost with error handling
```

**Data Date Range:** Jan 8, 2025 - Dec 31, 2025 (and some 2026 entries)

---

### 3. EARNINGS LEDGER (Income Sources)
**Purpose:** Track all income streams with dual currency

**Columns (A-J):**
1. **Earning Source** (A) - Income type (e.g., "VA" - Veterans Administration)
2. **Date** (B) - Transaction date
3. **Qty.** (C) - Quantity
4. **₱ Foreign Revenue** (D) - Amount in foreign currency
5. **$ Domestic Revenue** (E) - Amount in USD
6. **$ Rev. Total** (F) - Final revenue total
7. **Recipient** (G) - Who receives the money
8. **Comments** (H) - Additional notes

**Columns (I-P) - Client-Related Data:**
9. **Canceled** (I) - Boolean flag for canceled work
10. **Client Name** (J) - Name of client (if work-related)
11. **Phone Number** (K) - Client contact
12. **Email** (L) - Client email
13. **Discovery** (M) - Discovery channel
14. **Comments** (N) - Additional notes

**Key Income Sources:**
- **VA (Veterans Administration):** Monthly payments (~$3,831-$4,323)
  - Monthly Pay
  - GI Bill / School Stipend
  - Annuity Benefits
- **City of Randolph:** Annual payment ($2,500)
- **Coaching/Business Work:** Client-related revenue (appears to be tracked but mostly empty in sample)

**Data Sample:**
- **987 revenue records**
- Mix of government income (VA) and client billing
- Date range: Aug 2025 - Dec 2025 (and some 2026 entries)

**Monthly Summary (Calculations sheet):**
| Month | Revenue | Expenditure | Net |
|---|---|---|---|
| JAN 2025 | $0 | $3,054.60 | -$3,054.60 |
| FEB 2025 | $0 | $2,557.65 | -$2,557.65 |
| AUG 2025 | $10,495.93 | $398.21 | +$10,097.72 |
| OCT 2025 | $8,154.50 | $7,349.91 | +$804.59 |
| NOV 2025 | $8,154.50 | $5,943.72 | +$2,210.78 |
| DEC 2025 | $8,463.30 | $5,172.80 | +$3,290.50 |

---

### 4. ANNUAL FINANCIAL OVERVIEW (Dashboard Summary)
**Purpose:** Monthly and quarterly performance analytics

**Structure:**

**Revenue Summary:**
- 2025 by month (JAN-DEC)
- 2026 by month (JAN-DEC)
- Year-over-year comparison

**Expenditure Summary:**
- 2025 by month (JAN-DEC)
- 2026 by month (JAN-DEC)

**Quarterly Analysis (Rows 14-20):**
```
Q1 JFM: Revenue $13,871.56 | Expense $12,217.58 | Net $1,653.97 (11.9% margin)
Q2 AMJ: Revenue $0        | Expense $0         | Net $0
Q3 JAS: Revenue $10,495.93 | Expense $3,912.62  | Net $6,583.31 (62.7% margin)
Q4 OND: Revenue $24,772.30 | Expense $18,466.43 | Net $6,305.87 (25.5% margin)
```

**Year-over-Year Analysis:**
- 2025 vs 2026 comparison
- Net margin QoQ and YoY trends

**Data Structure:**
- Column headers: Month abbreviations (JAN, FEB, MAR... DEC)
- Multiple data sections (Revenue, Expenditure, Totals, QoY Analysis)
- Formulas reference the Ledger sheets

---

### 5. CLIENT ANALYSIS (Business Metrics)
**Purpose:** Track client interactions, billing, and loyalty

**Columns:**
1. **Clients** (A) - Client name
2. **Booked Appts** (B) - Number of scheduled appointments
3. **Canceled Appts** (C) - Cancellations
4. **# of visits** (D) - Actual visits (Booked - Canceled)
5. **Total $** (E) - Revenue from client
6. **Phone #** (F) - Contact number
7. **Email** (G) - Email address
8. **Discovery** (H) - How client found you
9. **Discovery Date** (I) - Date discovered
10. **Last Apt Date** (J) - Last appointment
11. **Customer Loyalty Days** (K) - Days since first appointment
12. **Days since last Appt** (L) - Days since last visit
13. **Charts & Data** (M-P) - Visualization/tracking

**Data Sample:**
- 999 client records (mixed with empty rows/formulas)
- Appears to be a CRM-style tracking for service-based business

**Advanced Formulas:**
- Uses FILTER() functions to aggregate data from Earnings Ledger
- Counts matching client names across revenue records
- Calculates days between appointment dates
- COUNTIF to find matching client types

---

### 6. DROP_DOWN (Reference/Lookup Data)
**Purpose:** Validation lists for spreadsheet dropdowns

**Column Structure (Each column = one dropdown list):**

| Column | Category | Example Values |
|---|---|---|
| A | Expense_DD_Category | Animal Care, Business, Clothing & Apparel, Construction, Dining Out, Electronics, Fun & Vacation, Groceries, Housing, Hygiene & Medical, Health & Wellness, Relationship, Subscriptions |
| B | Housing | ACE Hardware, Daiso Japan, Department Store, Landers, Mr. DIY, S&R |
| C | Business | Positano 314 (Housing/Rent/WiFi/Electricity/Water) |
| D | Finance | Chase Freedom cc, CapitalOne Venture cc, Venmo, Navy Fed FlagShip, Zelle |
| E | Electronics | Power MAC Center, Apple, Jabra Enhance |
| F | Utilities | Electricity, Rent, WiFi, Xfinity, Verizon |
| G | Investments | Stocks, Index Funds, APMEX |
| H | Groceries | 7-Eleven, Landers, Lawson, PureGold, S&R, ShopWise, SM Hypermarket, WalterMart, Wet Market, Costco, BJs |
| I | Transportation | Grab, In-Drive, Jeepney, Move-it, Taxi, Lala-Move, Hopper, BJs Gas, OurBus, Shell Gas, Uber, Lyft, MBTA |

**Total Coverage:**
- 46 columns of reference lists
- 1,037 rows (supports large lists)

---

### 7. CALCULATIONS (Intermediate Data for Charts)
**Purpose:** Helper sheet for chart data and aggregations

**Structure:**
- Row 3: "Chart Data: DO NOT DELETE! This data is used for the modular chart."
- Row 4: Year header (2025)
- Row 5: Monthly revenue totals (aggregated from Earnings Ledger)
- Row 6: Monthly expense totals (aggregated from Expenditure Ledger)
- Rows 9+: Category/Retailer summary data for drill-down analysis

**Data Sample:**
```
2025 Monthly Totals:
JAN: Revenue $0    | Expense $3,054.60
FEB: Revenue $0    | Expense $2,557.65
AUG: Revenue $10,495.93 | Expense $398.21
SEP: Revenue $0    | Expense $3,514.41
OCT: Revenue $8,154.50  | Expense $7,349.91
NOV: Revenue $8,154.50  | Expense $5,943.72
DEC: Revenue $8,463.30  | Expense $5,172.80
```

---

### 8. CC TRACKER (Credit Card Account Management)
**Purpose:** Track credit card accounts, rates, and payment cycles

**Data (5 credit card accounts):**

| Name | Interest | Special | Limit | Statement Date | Due Date | Auto-Pay |
|---|---|---|---|---|---|---|
| Chase Freedom Unlimited | 28.49% | 0% until 12/26 | $16,100 | 10th (monthly) | 7th | Manual |
| Navy Federal FlagShip | 18% | None | $25,000 | 23rd (monthly) | 20th | 3rd (monthly) |
| Capital One Venture | 4% | None | $25,000 | 10th (monthly) | 1st | 1st (monthly) |

**Additional Tracked Data:**
- Account open dates
- CLI (Credit Limit Increase) request dates
- Next CLI request dates

---

### 9. NOTES (Documentation)
**Purpose:** Help and user guide

**Content:**
- Setup instructions
- How to use the spreadsheet
- Feature explanations

---

## KEY FORMULAS & CALCULATIONS

### Currency Conversion Pattern:
```excel
# Domestic cost from foreign cost
=IF(D3<>"", D3/conversion_rate, "")

# With PHP to USD conversion
=IF(D3<>"", D3/57, "")  # Where 57 is the conversion rate
```

### Total with Quantity:
```excel
# Final total = Qty × Unit Cost
=IFERROR(IF(C3="",1,C3)*E3,"")
```

### Aggregation Formulas (Client Analysis):
```excel
# Count matching records
=COUNTIF(Client_How, M103)

# Sum matching filtered records
=SUM(FILTER(Earnings_USD_Revenue, 
    LOWER(TRIM(SUBSTITUTE(Earnings_Client_Name,CHAR(160),""))) = 
    LOWER(TRIM(SUBSTITUTE(A104,CHAR(160),"")))
))

# Min date from filtered records
=MIN(FILTER(Earnings_Dates, 
    LOWER(TRIM(SUBSTITUTE(Earnings_Client_Name,CHAR(160),""))) = 
    LOWER(TRIM(SUBSTITUTE($A104,CHAR(160),"")))
))
```

### Date Calculations:
```excel
# Days between dates
=DAYS($J103, $I103)

# Days since date
=DAYS(TODAY(),$J103)
```

---

## DATA INTEGRITY NOTES

### Missing/Empty Data Patterns:
1. **Q2 (APR-JUN):** Revenue and expenses are zero—possibly gap in tracking
2. **Client Data (Earnings Ledger):** Mostly empty—client name field not filled for VA income
3. **Foreign Currency Field (Earnings):** All NaN for VA income (tracked only in domestic)

### Currency Assumptions:
- Domestic = USD ($)
- Foreign = Philippine Peso (₱)
- Conversion rate: 1 USD = 55 PHP (configurable in Settings)
- Some expenses only tracked in foreign (₱), others only in domestic ($)

### Data Validation:
- Dropdowns on Category, Retailers, Client Name fields
- Formulas protect against division by zero
- IFERROR wraps aggregation formulas

---

## FINANCIAL PROFILE SUMMARY

**User:** Walker Yturbides
**Location:** Philippines (using USD/PHP dual currency)
**Income Profile:** Mixed salary (VA) + potential service-based business

**Annual Summary (2025 YTD):**
- Total Revenue: $49,137.56
- Total Expenditure: $35,491.52
- Net Income: $13,646.04
- Overall Margin: 27.8%

**Expense Categories (Top):**
1. **Housing:** Largest category (rent, utilities, setup)
2. **Dining Out:** Regular expense
3. **Groceries:** Recurring
4. **Transportation:** Daily (Grab rides)
5. **Subscriptions:** Small recurring (Spotify)

**Revenue Sources:**
1. **VA Benefits:** Primary income (~$3,831/month)
2. **GI Bill:** School stipend (~$4,323/month when active)
3. **Annuity/Other:** Occasional lump sums

---

## INTEGRATION WITH WEALTHUP PLATFORM

This spreadsheet would map to WealthUp features:

| WealthUp Feature | Spreadsheet Component |
|---|---|
| **Income Pillars** | Earnings Ledger (source diversification) |
| **Wealth Score** | Annual Overview (savings rate, income stability) |
| **Tax Tracking** | Could leverage expense categories + CC tracker |
| **Budget Management** | Expenditure Ledger + Category totals |
| **Financial Insights** | Annual Overview (monthly/quarterly summaries) |
| **Business Owner Profile** | Client Analysis (service-based billing) |
| **Cryptocurrency** | Could add new category (currently focused on traditional) |

