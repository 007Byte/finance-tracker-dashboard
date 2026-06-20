import { useState, useMemo, useEffect, useRef } from 'react';
import { Card, cn } from './ui/Card';
import { Plus, Trash2, Settings2, Save } from 'lucide-react';
import { sankey, sankeyLinkHorizontal, SankeyLink } from 'd3-sankey';

// Types for our custom data structure
interface FlowNode {
  id: string;
  name: string;
  category: 'income_source' | 'income_total' | 'expense_group' | 'expense_category' | 'savings';
  color?: string;
  // D3-sankey computed properties
  x0?: number;
  x1?: number;
  y0?: number;
  y1?: number;
  value?: number;
}

interface FlowLink {
  source: string;
  target: string;
  value: number;
}

// D3-sankey mutates links to have FlowNode objects for source/target
// This is the type after d3-sankey processes the links
type SankeyFlowLink = {
  source: FlowNode;
  target: FlowNode;
  value: number;
  width?: number;
};

interface FlowData {
  nodes: FlowNode[];
  links: FlowLink[];
}

// Default data seeded from Financial Tracking System v3.0 — 2025 actuals
const defaultData: FlowData = {
  nodes: [
    // Income sources
    { id: 'va_pay',      name: 'VA Monthly Pay',    category: 'income_source', color: '#6ee7b7' },
    { id: 'gibill',      name: 'GI Bill',           category: 'income_source', color: '#93c5fd' },
    { id: 'annuity',     name: 'Annuity',           category: 'income_source', color: '#a7f3d0' },
    { id: 'randolph',    name: 'City of Randolph',  category: 'income_source', color: '#fde68a' },
    // Total
    { id: 'income',      name: 'Income',            category: 'income_total',  color: '#38bdf8' },
    // Allocation
    { id: 'savings',     name: 'Savings',           category: 'savings',       color: '#34d399' },
    { id: 'living',      name: 'Living Costs',      category: 'expense_group', color: '#fca5a5' },
    { id: 'food',        name: 'Food & Dining',     category: 'expense_group', color: '#fde047' },
    { id: 'lifestyle',   name: 'Lifestyle',         category: 'expense_group', color: '#c084fc' },
    // Categories
    { id: 'housing',     name: 'Housing',           category: 'expense_category', color: '#f87171' },
    { id: 'utilities',   name: 'Utilities',         category: 'expense_category', color: '#fb923c' },
    { id: 'groceries',   name: 'Groceries',         category: 'expense_category', color: '#a78bfa' },
    { id: 'dining',      name: 'Dining Out',        category: 'expense_category', color: '#facc15' },
    { id: 'transport',   name: 'Transportation',    category: 'expense_category', color: '#e879f9' },
    { id: 'wellness',    name: 'Health',            category: 'expense_category', color: '#34d399' },
    { id: 'electronics', name: 'Electronics',       category: 'expense_category', color: '#60a5fa' },
    { id: 'subscriptions', name: 'Subscriptions',   category: 'expense_category', color: '#f472b6' },
    { id: 'personal_care', name: 'Personal Care',   category: 'expense_category', color: '#86efac' },
    { id: 'other_lifestyle', name: 'Fun & Vacation', category: 'expense_category', color: '#fbbf24' },
    { id: 'other_living', name: 'Other Living',    category: 'expense_category', color: '#fdba74' },
  ],
  links: [
    // Sources → Income
    { source: 'va_pay',    target: 'income',   value: 35421 },
    { source: 'gibill',    target: 'income',   value: 8153  },
    { source: 'annuity',   target: 'income',   value: 3064  },
    { source: 'randolph',  target: 'income',   value: 2500  },
    // Income → Groups
    { source: 'income',    target: 'savings',  value: 13646 },
    { source: 'income',    target: 'living',   value: 13260 },
    { source: 'income',    target: 'food',     value: 10820 },
    { source: 'income',    target: 'lifestyle', value: 11411 },
    // Groups → Categories
    { source: 'living',    target: 'housing',    value: 8420 },
    { source: 'living',    target: 'utilities',  value: 3420 },
    // Living subcategories missing: 8420 + 3420 = 11840, but living receives 13260 → $1,420 unaccounted
    { source: 'living',    target: 'other_living', value: 1420 },
    { source: 'food',      target: 'groceries',  value: 4990 },
    { source: 'food',      target: 'dining',     value: 5830 },
    // Lifestyle subcategories: transport $3,760 + wellness $2,310 = $6,070, but lifestyle receives $11,411 → $5,341 unaccounted
    { source: 'lifestyle', target: 'transport',  value: 3760 },
    { source: 'lifestyle', target: 'wellness',   value: 2310 },
    { source: 'lifestyle', target: 'electronics', value: 780 },
    { source: 'lifestyle', target: 'subscriptions', value: 890 },
    { source: 'lifestyle', target: 'personal_care', value: 650 },
    { source: 'lifestyle', target: 'other_lifestyle', value: 2140 },
  ]
};

export function Analytics() {
  const [data, setData] = useState<FlowData>(defaultData);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form state for adding new links
  const [newSource, setNewSource] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newValue, setNewValue] = useState('');

  const handleAddLink = () => {
    if (!newSource || !newTarget || !newValue) return;
    
    const val = parseFloat(newValue);
    if (isNaN(val) || val <= 0) return;

    // Check if nodes exist, if not create them
    let newNodes = [...data.nodes];
    if (!newNodes.find(n => n.id === newSource)) {
      newNodes.push({ id: newSource, name: newSource, category: 'income_source', color: '#cbd5e1' });
    }
    if (!newNodes.find(n => n.id === newTarget)) {
      newNodes.push({ id: newTarget, name: newTarget, category: 'expense_category', color: '#cbd5e1' });
    }

    setData({
      nodes: newNodes,
      links: [...data.links, { source: newSource, target: newTarget, value: val }]
    });

    setNewSource('');
    setNewTarget('');
    setNewValue('');
  };

  const handleRemoveLink = (index: number) => {
    const newLinks = [...data.links];
    newLinks.splice(index, 1);
    
    // Optional: Clean up orphaned nodes
    const usedNodes = new Set<string>();
    newLinks.forEach(l => {
      usedNodes.add(l.source);
      usedNodes.add(l.target);
    });
    
    const newNodes = data.nodes.filter(n => usedNodes.has(n.id) || n.id === 'income');
    
    setData({ nodes: newNodes, links: newLinks });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Cash Flow Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Visualize your money flow from income to expenses.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm flex items-center gap-2",
              isEditing 
                ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200" 
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            )}
          >
            {isEditing ? <Save className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
            {isEditing ? 'Done Editing' : 'Customize Flow'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className={cn("transition-all duration-300", isEditing ? "lg:col-span-3" : "lg:col-span-4")}>
          <Card className="p-6 overflow-hidden h-[700px] flex flex-col">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Cash Flow Diagram</h2>
            <div className="flex-1 w-full relative">
              <SankeyChart data={data} />
            </div>
          </Card>
        </div>

        {isEditing && (
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <h3 className="font-bold text-slate-900 dark:text-white mb-4">Add Connection</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">From (Source)</label>
                  <input 
                    type="text" 
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    placeholder="e.g. Side Hustle"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">To (Target)</label>
                  <input 
                    type="text" 
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    placeholder="e.g. Income"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Amount ($)</label>
                  <input 
                    type="number" 
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
                  />
                </div>
                <button 
                  onClick={handleAddLink}
                  className="w-full py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Flow
                </button>
              </div>
            </Card>

            <Card className="flex-1 overflow-hidden flex flex-col max-h-[350px]">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4 shrink-0">Current Flows</h3>
              <div className="overflow-y-auto flex-1 pr-2 space-y-2">
                {data.links.map((link, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 group">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center text-xs text-slate-600 dark:text-slate-300 truncate">
                        <span className="font-medium truncate max-w-[80px]">{link.source}</span>
                        <span className="mx-1 text-slate-400">→</span>
                        <span className="font-medium truncate max-w-[80px]">{link.target}</span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                        ${link.value.toLocaleString()}
                      </div>
                    </div>
                    <button 
                      onClick={() => handleRemoveLink(i)}
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

// D3 Sankey Component
function SankeyChart({ data }: { data: FlowData }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    const observeTarget = containerRef.current;
    if (!observeTarget) return;

    const resizeObserver = new ResizeObserver((entries) => {
      if (entries[0]) {
        const { width, height } = entries[0].contentRect;
        setDimensions({ width, height });
      }
    });

    resizeObserver.observe(observeTarget);
    return () => resizeObserver.unobserve(observeTarget);
  }, []);

  // Listen for dark mode changes (for SVG text color)
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const sankeyData = useMemo(() => {
    if (dimensions.width === 0 || dimensions.height === 0) return null;

    // Create a deep copy because d3-sankey mutates the data
    const nodes = data.nodes.map(d => ({ ...d }));
    const links = data.links.map(d => ({ ...d }));

    const sankeyGenerator = sankey<FlowNode, FlowLink>()
      .nodeId(d => d.id)
      .nodeWidth(20)
      .nodePadding(15)
      .extent([[120, 20], [dimensions.width - 120, dimensions.height - 20]]);

    try {
      return sankeyGenerator({ nodes, links }) as { nodes: FlowNode[]; links: SankeyFlowLink[] };
    } catch (e) {
      console.error("Sankey generation error:", e);
      return null;
    }
  }, [data, dimensions]);

  if (!sankeyData) {
    return <div ref={containerRef} className="w-full h-full min-h-[400px]" />;
  }

  return (
    <div ref={containerRef} className="w-full h-full min-h-[400px]">
      <svg width={dimensions.width} height={dimensions.height} className="overflow-visible">
        <defs>
          {sankeyData.links.map((link, i) => {
            const sourceColor = link.source.color || '#cbd5e1';
            const targetColor = link.target.color || '#cbd5e1';
            const id = `gradient-${i}`;
            return (
              <linearGradient key={id} id={id} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={sourceColor} stopOpacity={0.4} />
                <stop offset="100%" stopColor={targetColor} stopOpacity={0.4} />
              </linearGradient>
            );
          })}
        </defs>

        <g>
          {sankeyData.links.map((link, i) => {
            const path = sankeyLinkHorizontal()(link as unknown as SankeyLink<FlowNode, FlowLink>);
            const sourceName = link.source.name;
            const targetName = link.target.name;
            return (
              <g key={`link-${i}`} className="group">
                <path
                  d={path || ''}
                  fill="none"
                  stroke={`url(#gradient-${i})`}
                  strokeWidth={Math.max(1, link.width || 0)}
                  className="transition-all duration-200 hover:stroke-opacity-0.7"
                  style={{ strokeOpacity: 0.4 }}
                />
                <title>{`${sourceName} → ${targetName}\n$${link.value.toLocaleString()}`}</title>
              </g>
            );
          })}
        </g>

        <g>
          {sankeyData.nodes.map((node, i) => {
            const isIncome = node.category === 'income_source';
            const isTotal = node.category === 'income_total';
            const x = node.x0 || 0;
            const y = node.y0 || 0;
            const width = (node.x1 || 0) - x;
            const height = Math.max(1, (node.y1 || 0) - y);

            // VIZ-6: Fix income node label positioning — total income node should use left anchor like sources
            const shouldLeftAnchor = isIncome || isTotal;
            const labelX = shouldLeftAnchor ? x - 8 : x + width + 8;

            // VIZ-5: Dark mode text colors
            const primaryTextColor = isDark ? '#cbd5e1' : '#1e293b';
            const secondaryTextColor = isDark ? '#94a3b8' : '#64748b';

            return (
              <g key={`node-${i}`} className="group">
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  fill={node.color || '#cbd5e1'}
                  rx={2}
                  className="transition-all duration-200 hover:brightness-110"
                />
                <text
                  x={labelX}
                  y={y + height / 2}
                  dy="0.35em"
                  textAnchor={shouldLeftAnchor ? 'end' : 'start'}
                  style={{ fill: primaryTextColor }}
                  className="text-xs font-medium pointer-events-none"
                >
                  {node.name}
                </text>
                <text
                  x={labelX}
                  y={y + height / 2 + 14}
                  textAnchor={shouldLeftAnchor ? 'end' : 'start'}
                  style={{ fill: secondaryTextColor }}
                  className="text-[10px] pointer-events-none"
                >
                  ${(node.value || 0).toLocaleString()}
                </text>
                <title>{`${node.name}\n$${(node.value || 0).toLocaleString()}`}</title>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
