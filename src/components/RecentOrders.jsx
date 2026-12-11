import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  FileSpreadsheet,
  ArrowDownToLine,
  Eye,
  Pencil,
  Trash2,
  Menu,
  FileDown,
  Copy,
  Check,
  Calendar,
  Clock,
  Filter,
  Banknote,
  Smartphone,
  CreditCard,
  ShoppingBag,
  X,
  RotateCcw,
  AlertTriangle,
  Wallet,
  ReceiptText,
} from 'lucide-react';
import { useBilling } from '../context/BillingContext';
import { exportOrdersToExcel } from '../utils/excelExport';
import { generateInvoicePdf } from '../utils/pdfExport';
import {
  PlatformLogo,
  PlatformBadge,
} from './OrderPlatformBadge';
import {
  ORDER_PLATFORMS,
  getPlatformConfig,
  normalizeOrderPlatform,
} from '../utils/orderPlatformUtils';
import {
  PAYMENT_MODES,
  SPLIT_PAYMENT_MODE,
  isSplitPaymentOrder,
  getOrderPaymentAmounts,
  formatShortAmount,
} from '../utils/paymentUtils';

function SplitRing({ cashPct, size = 40, strokeWidth = 4 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, cashPct));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e0e7ff"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#10B981"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="animate-circle-ring"
          style={{
            '--ring-circ': circumference,
            '--ring-offset': offset,
          }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[9.5px] font-black text-emerald-700 tabular-nums">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

export default function RecentOrders({ onView, onToggleSidebar, onEditOrder }) {
  const { orders, deleteOrder, storeSettings, startEditOrder, recentlyUpdatedInvoice } =
    useBilling();
  const [query, setQuery] = useState('');
  const [payment, setPayment] = useState('All');
  const [platformFilter, setPlatformFilter] = useState('All'); // 'All' | 'Direct' | 'Swiggy' | 'Zomato' | 'Azu Mart' | 'Zaaros'

  // Persist period filter in localStorage so refresh preserves user's choice
  const [period, setPeriod] = useState(() => {
    try {
      const saved = localStorage.getItem('bk_live_orders_period');
      return saved && ['Today', 'Yesterday', 'All', 'Updated', 'Custom'].includes(saved)
        ? saved
        : 'Today';
    } catch {
      return 'Today';
    }
  });

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(null);
  const [deleteTargetOrder, setDeleteTargetOrder] = useState(null);
  const [exportAnimState, setExportAnimState] = useState('idle'); // 'idle' | 'downloading' | 'done'

  useEffect(() => {
    if (exportAnimState === 'downloading') {
      const t = setTimeout(() => setExportAnimState('done'), 650);
      return () => clearTimeout(t);
    }
    if (exportAnimState === 'done') {
      const t = setTimeout(() => setExportAnimState('idle'), 1200);
      return () => clearTimeout(t);
    }
  }, [exportAnimState]);

  const handleSetPeriod = (p) => {
    setPeriod(p);
    setFrom('');
    setTo('');
    try {
      localStorage.setItem('bk_live_orders_period', p);
    } catch {
      // ignore storage errors
    }
  };

  const handleCopyPhone = (e, phone) => {
    e.stopPropagation();
    navigator.clipboard.writeText(phone);
    setCopiedPhone(phone);
    setTimeout(() => setCopiedPhone(null), 1500);
  };

  const handleStartEdit = (e, order) => {
    e.stopPropagation();
    startEditOrder(order);
    onEditOrder?.(order);
  };

  const handleConfirmDelete = () => {
    if (deleteTargetOrder) {
      deleteOrder(deleteTargetOrder.invoiceNo);
      setDeleteTargetOrder(null);
    }
  };

  const editedCount = useMemo(() => orders.filter((o) => o.isEdited).length, [orders]);

  const baseFiltered = useMemo(() => {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);

    const yesterdayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    const yesterdayEnd = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - 1,
      23,
      59,
      59,
      999
    );

    return orders.filter((o) => {
      if (payment !== 'All' && o.paymentMode !== payment) return false;
      if (query) {
        const q = query.toLowerCase();
        const inItems = o.items.some((it) => it.name.toLowerCase().includes(q));
        const platformName = normalizeOrderPlatform(o.platform).toLowerCase();
        const inMeta =
          String(o.invoiceNo).includes(q) ||
          (o.customerName || '').toLowerCase().includes(q) ||
          (o.customerPhone || '').toLowerCase().includes(q) ||
          (o.paymentMode || '').toLowerCase().includes(q) ||
          platformName.includes(q);
        if (!inItems && !inMeta) return false;
      }

      const d = new Date(o.date);

      if (period === 'Updated') {
        if (!o.isEdited) return false;
      } else if (from || to) {
        if (from && d < new Date(from)) return false;
        if (to && d > new Date(new Date(to).setHours(23, 59, 59, 999))) return false;
      } else if (period === 'Today') {
        if (d < todayStart || d > todayEnd) return false;
      } else if (period === 'Yesterday') {
        if (d < yesterdayStart || d > yesterdayEnd) return false;
      }

      return true;
    });
  }, [orders, query, payment, period, from, to]);

  const platformCounts = useMemo(() => {
    const counts = {
      All: baseFiltered.length,
      Direct: 0,
      Swiggy: 0,
      Zomato: 0,
      'Azu Mart': 0,
      Zaaros: 0,
    };
    baseFiltered.forEach((o) => {
      const ch = normalizeOrderPlatform(o.platform);
      counts[ch] = (counts[ch] || 0) + 1;
    });
    return counts;
  }, [baseFiltered]);

  const filtered = useMemo(() => {
    if (platformFilter === 'All') return baseFiltered;
    return baseFiltered.filter(
      (o) => normalizeOrderPlatform(o.platform) === platformFilter
    );
  }, [baseFiltered, platformFilter]);

  const totalRevenue = filtered.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const avgBill = filtered.length > 0 ? totalRevenue / filtered.length : 0;

  const paymentSummary = useMemo(() => {
    return filtered.reduce(
      (acc, o) => {
        const { cash, upi, card } = getOrderPaymentAmounts(o);
        acc.cash += cash;
        acc.upi += upi;
        acc.card += card;
        if (isSplitPaymentOrder(o)) acc.splitCount += 1;
        acc.totalItems += (o.items || []).reduce((n, it) => n + (Number(it.qty) || 0), 0);
        return acc;
      },
      { cash: 0, upi: 0, card: 0, splitCount: 0, totalItems: 0 }
    );
  }, [filtered]);

  const cashSharePct =
    paymentSummary.cash + paymentSummary.upi > 0
      ? Math.round((paymentSummary.cash / (paymentSummary.cash + paymentSummary.upi)) * 100)
      : 0;

  const hasActiveFilters =
    period !== 'Today' ||
    from ||
    to ||
    payment !== 'All' ||
    platformFilter !== 'All' ||
    query;

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    const dateFormatted = d.toLocaleDateString('en-GB');
    const timeFormatted = d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
    return { dateFormatted, timeFormatted };
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gradient-to-b from-[#fffaf2] to-[#fbf3e6] animate-pos-enter">
      {/* ── Top Flagship Unified Row (Live Orders + 4 Enlarged KPI Stats Cards) ── */}
      <div className="px-3 sm:px-6 pt-3 sm:pt-4 pb-2.5 space-y-2.5 shrink-0">
        <div className="relative bg-white px-4 py-3 rounded-2xl border border-bk-gold/30 shadow-sm overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-bk-red via-bk-gold to-bk-red" />

          <div className="flex flex-col lg:flex-row lg:items-center gap-3 pt-0.5">
            {/* Left: Live Orders Brand + Count */}
            <div className="flex items-center gap-3 shrink-0 pr-1">
              <button
                type="button"
                onClick={onToggleSidebar}
                className="flex md:hidden p-2 rounded-xl bg-[#181818] hover:bg-black text-white transition active:scale-95 shadow-sm shrink-0"
                title="Toggle Navigation Menu"
              >
                <Menu size={18} />
              </button>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-bk-red to-bk-red-dark text-white flex items-center justify-center shadow-[0_5px_14px_rgba(228,33,43,0.28)] shrink-0">
                <ShoppingBag size={20} />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-black text-bk-charcoal tracking-tight leading-tight whitespace-nowrap">
                  Live Orders
                </h2>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {filtered.length} Showing
                  </span>
                </div>
              </div>
            </div>

            {/* Right / Main: 4 Slightly Larger KPI Stat Cards on the Same Row */}
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
              <div className="bg-[#fffcf6] hover:bg-[#fff7e8] px-3.5 py-2.5 rounded-2xl border border-bk-gold/30 border-l-4 border-l-bk-red transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm flex items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <p className="text-[9.5px] font-bold text-gray-400 uppercase tracking-wider truncate">
                    Filtered Revenue
                  </p>
                  <p className="text-base xl:text-lg font-black text-bk-red tabular-nums leading-tight mt-0.5 truncate">
                    ₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-[10px] font-semibold text-gray-500 mt-0.5 truncate">
                    Avg ₹{formatShortAmount(avgBill)} / bill
                  </p>
                </div>
                <div className="w-8 h-8 rounded-xl bg-red-50 text-bk-red border border-red-100 hidden lg:flex items-center justify-center shrink-0">
                  <ReceiptText size={16} />
                </div>
              </div>

              <div className="bg-[#fffcf6] hover:bg-[#fff7e8] px-3.5 py-2.5 rounded-2xl border border-bk-gold/30 border-l-4 border-l-bk-charcoal transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm flex items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <p className="text-[9.5px] font-bold text-gray-400 uppercase tracking-wider truncate">
                    Orders &amp; Items
                  </p>
                  <p className="text-base xl:text-lg font-black text-bk-charcoal tabular-nums leading-tight mt-0.5 truncate">
                    {filtered.length} Bills
                  </p>
                  <p className="text-[10px] font-semibold text-gray-500 mt-0.5 truncate">
                    {paymentSummary.totalItems} total dishes sold
                  </p>
                </div>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-bk-gold-dark border border-amber-100 hidden lg:flex items-center justify-center shrink-0">
                  <ShoppingBag size={16} />
                </div>
              </div>

              <div className="bg-[#fffcf6] hover:bg-[#fff7e8] px-3.5 py-2.5 rounded-2xl border border-bk-gold/30 border-l-4 border-l-emerald-500 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm flex items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <p className="text-[9.5px] font-bold text-gray-400 uppercase tracking-wider truncate">
                    Cash &amp; UPI Drawer
                  </p>
                  <div className="flex items-baseline gap-1.5 leading-tight mt-0.5 truncate">
                    <span className="text-sm xl:text-base font-black text-emerald-700 tabular-nums">
                      ₹{formatShortAmount(paymentSummary.cash)}
                    </span>
                    <span className="text-gray-300 text-xs">/</span>
                    <span className="text-sm xl:text-base font-black text-indigo-700 tabular-nums">
                      ₹{formatShortAmount(paymentSummary.upi)}
                    </span>
                  </div>
                  <p className="text-[10px] font-semibold text-gray-500 mt-0.5 truncate">
                    Cash vs UPI split
                  </p>
                </div>
                <SplitRing cashPct={cashSharePct} size={36} strokeWidth={3.5} />
              </div>

              <div className="bg-[#fffcf6] hover:bg-[#fff7e8] px-3.5 py-2.5 rounded-2xl border border-bk-gold/30 border-l-4 border-l-purple-600 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm flex items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <p className="text-[9.5px] font-bold text-gray-400 uppercase tracking-wider truncate">
                    Split &amp; Edited
                  </p>
                  <p className="text-base xl:text-lg font-black text-bk-charcoal tabular-nums leading-tight mt-0.5 truncate">
                    {paymentSummary.splitCount} Split
                  </p>
                  <p className="text-[10px] font-semibold text-gray-500 mt-0.5 truncate">
                    {editedCount} edited · Card ₹{formatShortAmount(paymentSummary.card)}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 hidden lg:flex items-center justify-center shrink-0">
                  <Wallet size={16} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Controls Toolbar + Reset & Export Excel */}
        <div className="bg-white p-2.5 sm:p-3 rounded-2xl border border-bk-gold/30 shadow-sm flex flex-wrap xl:flex-nowrap gap-2 items-center">
          {/* Search Input */}
          <div className="relative flex items-center bg-[#fffaf2] focus-within:bg-white border border-bk-gold/40 focus-within:border-bk-red rounded-xl px-3 py-1.5 flex-1 min-w-[175px] transition">
            <Search size={15} className="text-bk-charcoal/45 shrink-0 mr-2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search invoice #, item, customer name or phone…"
              className="bg-transparent text-xs flex-1 outline-none font-semibold text-bk-charcoal placeholder:text-gray-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-gray-400 hover:text-bk-red p-0.5 transition"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Period Filter Buttons */}
          <div className="flex items-center gap-1 bg-[#fffaf2] p-1 rounded-xl border border-bk-gold/35 overflow-x-auto no-scrollbar shrink-0">
            {[
              { id: 'Today', label: 'Today', icon: Calendar },
              { id: 'Yesterday', label: 'Yesterday', icon: Clock },
              { id: 'All', label: 'All', icon: Filter },
            ].map((item) => {
              const IconComp = item.icon;
              const active = period === item.id && !from && !to;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSetPeriod(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition-all duration-200 active:scale-95 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-bk-red to-bk-red-dark text-white shadow-sm'
                      : 'text-bk-charcoal/70 hover:text-bk-charcoal hover:bg-white'
                  }`}
                >
                  <IconComp size={13} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handleSetPeriod('Updated')}
              title="Show Only Updated / Edited Invoices"
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition-all duration-200 active:scale-95 whitespace-nowrap cursor-pointer ${
                period === 'Updated' && !from && !to
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-amber-800 hover:text-amber-950 hover:bg-white'
              }`}
            >
              <Pencil size={13} />
              <span>Updated</span>
              {editedCount > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                    period === 'Updated' ? 'bg-white text-amber-900' : 'bg-amber-200 text-amber-900'
                  }`}
                >
                  {editedCount}
                </span>
              )}
            </button>
          </div>

          {/* Payment Filter */}
          <select
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
            aria-label="Filter by payment mode"
            className="text-xs font-bold border border-bk-gold/40 rounded-xl px-3 py-2 bg-[#fffaf2] outline-none focus:border-bk-red text-bk-charcoal transition cursor-pointer"
          >
            {['All', ...PAYMENT_MODES].map((p) => (
              <option key={p} value={p}>
                {p === 'All' ? 'All Payments' : p}
              </option>
            ))}
          </select>

          {/* Custom Date Range + Reset & Export Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPeriod('Custom');
              }}
              className="text-xs font-bold border border-bk-gold/40 rounded-xl px-2 py-1.5 bg-[#fffaf2] outline-none focus:border-bk-red text-bk-charcoal"
            />
            <span className="text-bk-charcoal/45 text-xs font-bold">to</span>
            <input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPeriod('Custom');
              }}
              className="text-xs font-bold border border-bk-gold/40 rounded-xl px-2 py-1.5 bg-[#fffaf2] outline-none focus:border-bk-red text-bk-charcoal"
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  handleSetPeriod('Today');
                  setPayment('All');
                  setPlatformFilter('All');
                  setQuery('');
                  setFrom('');
                  setTo('');
                }}
                title="Reset all filters"
                className="flex items-center gap-1 text-xs font-extrabold text-bk-red bg-red-50 hover:bg-bk-red hover:text-white border border-red-200 px-3 py-1.5 rounded-xl transition active:scale-95 cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setExportAnimState('downloading');
                exportOrdersToExcel(filtered);
              }}
              title={
                exportAnimState === 'downloading'
                  ? 'Exporting Excel...'
                  : exportAnimState === 'done'
                  ? 'Excel Downloaded!'
                  : 'Export Excel'
              }
              aria-label="Export Excel"
              className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 active:scale-90 shrink-0 cursor-pointer ${
                exportAnimState === 'done'
                  ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-[0_6px_16px_rgba(16,185,129,0.36)] scale-105'
                  : exportAnimState === 'downloading'
                  ? 'bg-gradient-to-br from-[#F4B324] to-[#E09B12] text-bk-charcoal shadow-[0_0_0_4px_rgba(244,179,36,0.28)] scale-95'
                  : 'btn-sheen bg-gradient-to-br from-[#F4B324] to-[#E09B12] hover:from-[#e0a21c] hover:to-[#cc8b0c] text-bk-charcoal shadow-sm hover:-translate-y-0.5'
              }`}
            >
              {exportAnimState === 'downloading' && (
                <span className="absolute inset-0 rounded-xl bg-amber-400/50 animate-ping pointer-events-none" />
              )}
              {exportAnimState === 'downloading' ? (
                <ArrowDownToLine size={17} strokeWidth={2.5} className="animate-download-drop relative z-10" />
              ) : exportAnimState === 'done' ? (
                <Check size={17} strokeWidth={3} className="animate-pop-badge relative z-10" />
              ) : (
                <FileSpreadsheet size={17} strokeWidth={2.2} className="relative z-10" />
              )}
            </button>
          </div>
        </div>

        {/* Service App / Delivery Platform Filter Bar */}
        <div className="bg-white px-3 py-2 rounded-2xl border border-bk-gold/30 shadow-sm flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-black uppercase tracking-widest text-bk-charcoal/50 shrink-0 pr-1">
            Service Apps
          </span>

          <button
            type="button"
            onClick={() => setPlatformFilter('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition-all duration-200 active:scale-95 hover:-translate-y-0.5 shrink-0 cursor-pointer ${
              platformFilter === 'All'
                ? 'bg-bk-charcoal text-white border-bk-charcoal shadow-sm animate-platform-select'
                : 'bg-[#fffaf2] text-bk-charcoal/75 border-bk-gold/35 hover:bg-white hover:text-bk-charcoal'
            }`}
          >
            <span>All Channels</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-black tabular-nums ${
                platformFilter === 'All'
                  ? 'bg-bk-gold text-bk-charcoal'
                  : 'bg-white text-bk-charcoal/70 border border-bk-gold/30'
              }`}
            >
              {platformCounts.All}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPlatformFilter('Direct')}
            className={`px-2.5 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition-all duration-200 active:scale-95 hover:-translate-y-0.5 shrink-0 cursor-pointer ${
              platformFilter === 'Direct'
                ? 'bg-gradient-to-r from-[#2A1B1B] to-[#4a2b2b] text-white border-bk-charcoal shadow-sm animate-platform-select'
                : 'bg-[#fffaf2] text-bk-charcoal/75 border-bk-gold/35 hover:bg-white hover:text-bk-charcoal'
            }`}
          >
            <PlatformLogo platform="Direct" size={18} />
            <span>Direct</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-black tabular-nums ${
                platformFilter === 'Direct'
                  ? 'bg-white/20 text-white'
                  : 'bg-white text-bk-charcoal/70 border border-bk-gold/30'
              }`}
            >
              {platformCounts.Direct}
            </span>
          </button>

          {ORDER_PLATFORMS.map((p) => {
            const active = platformFilter === p.id;
            const count = platformCounts[p.id] || 0;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlatformFilter(active ? 'All' : p.id)}
                className={`group px-2.5 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition-all duration-200 active:scale-95 hover:-translate-y-0.5 shrink-0 cursor-pointer ${
                  active
                    ? `${p.filterActiveClass} animate-platform-select btn-sheen`
                    : `${p.inactiveCardClass} ${count === 0 ? 'opacity-70 hover:opacity-100' : ''}`
                }`}
              >
                <PlatformLogo
                  platform={p.id}
                  size={19}
                  className={`transition-transform duration-200 ${
                    active ? 'scale-105' : 'group-hover:scale-110'
                  }`}
                />
                <span>{p.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-black tabular-nums ${
                    active
                      ? 'bg-white/25 text-white'
                      : 'bg-white text-bk-charcoal/75 border border-black/10'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Orders Table Card ── */}
      <div className="flex-1 overflow-hidden px-3 sm:px-6 pb-4 flex flex-col min-h-0">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-bk-gold/30 shadow-sm flex-1 flex flex-col items-center justify-center p-10 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#fffaf2] border border-bk-gold/30 flex items-center justify-center mb-3 text-bk-gold-dark">
              <ReceiptText size={28} />
            </div>
            <p className="text-base font-extrabold text-bk-charcoal/75">No orders match your filters</p>
            <p className="text-xs text-gray-400 mt-1">
              Try switching to Today / All or clearing your search query.
            </p>
          </div>
        ) : (
          <div
            key={platformFilter}
            className="bg-white rounded-3xl border border-bk-gold/30 overflow-hidden shadow-sm flex-1 flex flex-col min-h-0 animate-fadeSlideUp"
          >
            <div className="overflow-x-auto overflow-y-auto flex-1">
              <table className="w-full text-xs sm:text-sm min-w-[880px] relative border-separate border-spacing-0">
                <thead className="sticky top-0 z-20">
                  <tr className="bg-gradient-to-r from-[#fff8ec] via-[#fdf4e4] to-[#fff8ec] text-bk-charcoal/70 text-[10.5px] uppercase tracking-wider font-extrabold">
                    <th className="text-left px-4 py-3.5 border-b border-bk-gold/30">Invoice</th>
                    <th className="text-left px-4 py-3.5 border-b border-bk-gold/30">Service App</th>
                    <th className="text-left px-4 py-3.5 border-b border-bk-gold/30">Date &amp; Time</th>
                    <th className="text-left px-4 py-3.5 border-b border-bk-gold/30">Customer</th>
                    <th className="text-left px-4 py-3.5 border-b border-bk-gold/30">Contact No</th>
                    <th className="text-left px-4 py-3.5 border-b border-bk-gold/30">Payment</th>
                    <th className="text-left px-4 py-3.5 border-b border-bk-gold/30">Items</th>
                    <th className="text-right px-4 py-3.5 border-b border-bk-gold/30">Total</th>
                    <th className="text-center px-4 py-3.5 border-b border-bk-gold/30">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o, idx) => {
                    const isJustUpdated = recentlyUpdatedInvoice === o.invoiceNo;
                    const isLongName = o.customerName && o.customerName.trim().length > 14;
                    const dt = formatDateTime(o.date);
                    const platformCfg = getPlatformConfig(o.platform);

                    return (
                      <tr
                        key={o.invoiceNo}
                        onClick={() => onView(o)}
                        className={`cursor-pointer transition-colors duration-200 border-b border-gray-100 hover:bg-[#fffaf2] ${
                          platformCfg ? platformCfg.rowAccentClass : ''
                        } ${
                          isJustUpdated
                            ? 'bg-emerald-50/90 ring-2 ring-inset ring-emerald-400 font-bold'
                            : idx % 2 === 1
                            ? 'bg-[#fffdf9]'
                            : 'bg-white'
                        }`}
                      >
                        <td className="px-4 py-3 font-black text-bk-red whitespace-nowrap border-b border-gray-100">
                          <div className="flex items-center gap-1.5">
                            <span>#{o.invoiceNo}</span>
                            {isJustUpdated && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black shadow-xs animate-bounce">
                                Updated!
                              </span>
                            )}
                            {o.isEdited && !isJustUpdated && (
                              <span className="text-[10px] bg-amber-50 text-amber-800 font-extrabold px-2 py-0.5 rounded-full border border-amber-300">
                                Edited
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap border-b border-gray-100">
                          <PlatformBadge platform={o.platform} size="sm" showDirect={true} />
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap border-b border-gray-100">
                          {typeof dt === 'string' ? (
                            dt
                          ) : (
                            <div className="flex flex-col leading-tight">
                              <span className="font-bold text-bk-charcoal text-xs">
                                {dt.dateFormatted}
                              </span>
                              <span className="text-[11px] text-gray-400 font-medium mt-0.5">
                                {dt.timeFormatted}
                              </span>
                            </div>
                          )}
                        </td>

                        <td
                          className={`px-4 py-3 font-bold text-bk-charcoal max-w-[140px] border-b border-gray-100 ${
                            isLongName ? 'relative group/cust' : ''
                          }`}
                        >
                          <div className="truncate">
                            {o.customerName || <span className="text-gray-300 font-normal">Walk-in</span>}
                          </div>

                          {isLongName && (
                            <div className="absolute left-4 top-full mt-1 hidden group-hover/cust:flex flex-col bg-[#181818] text-white text-xs font-bold py-2 px-3.5 rounded-xl shadow-2xl z-30 pointer-events-none whitespace-nowrap border border-bk-gold/40">
                              <span className="text-[10px] text-bk-gold font-bold uppercase tracking-wider">
                                Customer Name
                              </span>
                              <span className="text-sm font-extrabold text-white mt-0.5">
                                {o.customerName}
                              </span>
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap border-b border-gray-100">
                          {o.customerPhone ? (
                            <span className="inline-flex items-center gap-1.5">
                              <span className="text-xs font-bold text-bk-charcoal tabular-nums">
                                {o.customerPhone}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => handleCopyPhone(e, o.customerPhone)}
                                className="p-1 rounded-md hover:bg-bk-gold/20 transition active:scale-90"
                                title="Copy number"
                              >
                                {copiedPhone === o.customerPhone ? (
                                  <Check size={12.5} className="text-emerald-600" />
                                ) : (
                                  <Copy size={12.5} className="text-gray-400 hover:text-bk-charcoal" />
                                )}
                              </button>
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap border-b border-gray-100">
                          {isSplitPaymentOrder(o) ? (
                            (() => {
                              const { cash, upi } = getOrderPaymentAmounts(o);
                              return (
                                <div className="inline-flex flex-col gap-1">
                                  <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold bg-gradient-to-r from-emerald-50 to-indigo-50 text-bk-charcoal border border-bk-gold/55 px-2.5 py-0.5 rounded-full w-fit">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span>{SPLIT_PAYMENT_MODE}</span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                  </span>
                                  <div className="flex items-center gap-1 flex-wrap">
                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded-md">
                                      <Banknote size={10} />
                                      Cash ₹{formatShortAmount(cash)}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-indigo-50 text-indigo-800 border border-indigo-200 px-1.5 py-0.5 rounded-md">
                                      <Smartphone size={10} />
                                      UPI ₹{formatShortAmount(upi)}
                                    </span>
                                  </div>
                                </div>
                              );
                            })()
                          ) : o.paymentMode === 'UPI' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-indigo-50 text-indigo-800 border border-indigo-200 px-2.5 py-1 rounded-full">
                              <Smartphone size={11} />
                              UPI
                            </span>
                          ) : o.paymentMode === 'Card' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-purple-50 text-purple-800 border border-purple-200 px-2.5 py-1 rounded-full">
                              <CreditCard size={11} />
                              Card
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-amber-50 text-bk-charcoal border border-bk-gold/45 px-2.5 py-1 rounded-full">
                              <Banknote size={11} className="text-emerald-700" />
                              {o.paymentMode || 'Cash'}
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap border-b border-gray-100">
                          <span className="inline-flex items-center text-[11px] font-bold bg-[#fffaf2] text-bk-charcoal/80 border border-bk-gold/30 px-2.5 py-0.5 rounded-full">
                            {o.items.length} item{o.items.length !== 1 ? 's' : ''}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-right font-black text-bk-charcoal whitespace-nowrap tabular-nums border-b border-gray-100">
                          ₹{Number(o.total || 0).toFixed(2)}
                        </td>

                        <td
                          className="px-4 py-3 text-center whitespace-nowrap border-b border-gray-100"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onView(o)}
                              className="p-1.5 rounded-xl bg-red-50 text-bk-red hover:bg-bk-red hover:text-white border border-red-100 transition shadow-2xs active:scale-95"
                              title="View Invoice"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleStartEdit(e, o)}
                              className="p-1.5 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-500 hover:text-white border border-amber-200 transition shadow-2xs active:scale-95"
                              title="Edit Order & Add Extra Items"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => generateInvoicePdf(o, storeSettings)}
                              className="p-1.5 rounded-xl bg-sky-50 text-sky-600 hover:bg-sky-600 hover:text-white border border-sky-200 transition shadow-2xs active:scale-95"
                              title="Save PDF"
                            >
                              <FileDown size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTargetOrder(o)}
                              className="p-1.5 rounded-xl bg-gray-50 text-gray-400 hover:bg-bk-red hover:text-white border border-gray-200 hover:border-bk-red transition shadow-2xs active:scale-95"
                              title="Delete Order"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ── Portaled Delete Invoice Confirmation Modal ── */}
      {deleteTargetOrder &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setDeleteTargetOrder(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl border border-bk-gold/40 max-w-sm w-full p-6 text-center space-y-4 animate-fadeSlideUp"
            >
              <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 text-bk-red flex items-center justify-center mx-auto">
                <AlertTriangle size={28} />
              </div>

              <div>
                <h3 className="text-base font-extrabold text-bk-charcoal">
                  Delete Invoice #{deleteTargetOrder.invoiceNo}?
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  This will permanently remove bill{' '}
                  <span className="font-bold text-bk-charcoal">
                    #{deleteTargetOrder.invoiceNo}
                  </span>{' '}
                  (₹{Number(deleteTargetOrder.total || 0).toFixed(2)}) from live orders.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTargetOrder(null)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="flex-1 py-2.5 rounded-xl text-xs font-extrabold bg-bk-red hover:bg-bk-red-dark text-white shadow-md transition active:scale-95"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
