import { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useBilling } from '../../context/BillingContext';
import {
  Users,
  UserPlus,
  Shield,
  Clock,
  Search,
  Menu,
  Edit3,
  Trash2,
  Phone,
  Mail,
  UserCheck,
  UserX,
  X,
  AlertTriangle,
  Award,
  Sparkles,
  Briefcase,
} from 'lucide-react';

const ROLE_THEMES = {
  'Store Manager': {
    accent: '#E4212B',
    badgeBg: 'bg-red-50 text-bk-red border-red-200',
    avatarBg: 'from-[#E4212B] to-[#9E1119] text-white',
  },
  'Head Cashier': {
    accent: '#D97706',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    avatarBg: 'from-[#F4B324] to-[#D97706] text-[#2A1B1B]',
  },
  'Counter Assistant': {
    accent: '#4F46E5',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    avatarBg: 'from-indigo-600 to-indigo-800 text-white',
  },
  'Kitchen Chief': {
    accent: '#059669',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    avatarBg: 'from-emerald-600 to-teal-700 text-white',
  },
  'Delivery Executive': {
    accent: '#0284C7',
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
    avatarBg: 'from-sky-500 to-blue-700 text-white',
  },
};

function getInitials(name) {
  const parts = String(name || 'S')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return (parts[0] || 'S').slice(0, 2).toUpperCase();
}

function DutyCircleGauge({ percent, color = '#10B981', size = 42, strokeWidth = 4.5, label }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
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
          stroke="#f3ede4"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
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
      <span
        className="absolute inset-0 flex items-center justify-center text-[10px] font-black tabular-nums leading-none"
        style={{ color }}
      >
        {label ?? `${Math.round(clamped)}%`}
      </span>
    </div>
  );
}

export default function StaffManagementPage({ onToggleSidebar }) {
  const { staffList, addStaffMember, updateStaffMember, deleteStaffMember, toggleStaffStatus } =
    useBilling();

  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All'); // 'All' | 'Active' | 'On Leave' | 'Managers' | 'Cashiers'

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [deleteConfirmStaff, setDeleteConfirmStaff] = useState(null);

  const [form, setForm] = useState({
    name: '',
    role: 'Counter Assistant',
    shift: 'Morning Shift',
    status: 'Active',
    phone: '',
    email: '',
  });

  const handleOpenAddModal = () => {
    setEditingStaff(null);
    setForm({
      name: '',
      role: 'Counter Assistant',
      shift: 'Morning Shift',
      status: 'Active',
      phone: '',
      email: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (staff) => {
    setEditingStaff(staff);
    setForm({
      name: staff.name || '',
      role: staff.role || 'Counter Assistant',
      shift: staff.shift || 'Morning Shift',
      status: staff.status || 'Active',
      phone: staff.phone || '',
      email: staff.email || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const cleanData = {
      name: form.name.trim(),
      role: form.role,
      shift: form.shift,
      status: form.status,
      phone: form.phone.trim(),
      email: form.email.trim(),
    };

    if (editingStaff) {
      updateStaffMember(editingStaff.id, cleanData);
    } else {
      addStaffMember(cleanData);
    }

    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmStaff) {
      deleteStaffMember(deleteConfirmStaff.id);
      setDeleteConfirmStaff(null);
    }
  };

  const counts = useMemo(() => {
    const safeList = staffList || [];
    const active = safeList.filter((s) => s.status === 'Active').length;
    const onLeave = safeList.filter((s) => s.status === 'On Leave').length;
    const managers = safeList.filter((s) => s.role.toLowerCase().includes('manager')).length;
    const cashiers = safeList.filter(
      (s) => s.role.toLowerCase().includes('cashier') || s.role.toLowerCase().includes('counter')
    ).length;
    const totalBills = safeList.reduce((sum, s) => sum + (Number(s.ordersHandled) || 0), 0);
    const topStaff = safeList.reduce(
      (best, cur) => ((Number(cur.ordersHandled) || 0) > (Number(best?.ordersHandled) || 0) ? cur : best),
      null
    );
    return {
      total: safeList.length,
      active,
      onLeave,
      managers,
      cashiers,
      totalBills,
      topStaff,
    };
  }, [staffList]);

  const filteredStaff = (staffList || []).filter((s) => {
    const q = query.toLowerCase();
    const matchesQuery =
      s.name.toLowerCase().includes(q) ||
      s.role.toLowerCase().includes(q) ||
      (s.phone && s.phone.includes(query)) ||
      (s.email && s.email.toLowerCase().includes(q)) ||
      s.shift.toLowerCase().includes(q);

    if (!matchesQuery) return false;
    if (activeTab === 'Active') return s.status === 'Active';
    if (activeTab === 'On Leave') return s.status === 'On Leave';
    if (activeTab === 'Managers') return s.role.toLowerCase().includes('manager');
    if (activeTab === 'Cashiers')
      return s.role.toLowerCase().includes('cashier') || s.role.toLowerCase().includes('counter');

    return true;
  });

  const activeRatioPct = counts.total > 0 ? Math.round((counts.active / counts.total) * 100) : 0;
  const topSharePct =
    counts.topStaff && counts.totalBills > 0
      ? Math.round(((Number(counts.topStaff.ordersHandled) || 0) / counts.totalBills) * 100)
      : 0;

  return (
    <div className="flex-1 h-full overflow-y-auto bg-gradient-to-b from-[#fffaf2] to-[#fbf3e6] p-3 sm:p-6 flex flex-col gap-4 animate-pos-enter">
      {/* ── Flagship Header Banner ── */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl shadow-sm border border-bk-gold/30 shrink-0 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-bk-red via-bk-gold to-bk-red" />
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 pt-0.5">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onToggleSidebar}
              className="flex md:hidden p-2.5 rounded-xl bg-[#181818] hover:bg-black text-white transition-all duration-200 active:scale-95 shadow-sm shrink-0 items-center justify-center border border-bk-gold/25"
              title="Toggle Navigation Menu"
            >
              <Menu size={20} />
            </button>
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2A1B1B] to-[#4a2b2b] text-bk-gold flex items-center justify-center shadow-md shrink-0 border border-bk-gold/30">
              <Users size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-bk-charcoal tracking-tight">
                  Staff Management
                </h1>
                <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  <Sparkles size={10} /> {counts.active} On Duty
                </span>
              </div>
              <p className="text-xs text-bk-charcoal/60 mt-0.5">
                Team roster, shift schedules, live duty availability, and billing performance.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="btn-sheen w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-bk-red to-bk-red-dark text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-[0_6px_16px_rgba(228,33,43,0.28)] hover:shadow-[0_10px_22px_rgba(228,33,43,0.36)] hover:-translate-y-0.5 transition-all duration-200 active:scale-95 shrink-0"
          >
            <UserPlus size={17} />
            <span>Add Staff Member</span>
          </button>
        </div>
      </div>

      {/* ── Symmetrical KPI Cards with Circular Gauges ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 shrink-0">
        <div className="bg-white px-4 py-3.5 rounded-2xl border border-bk-gold/25 border-l-4 border-l-indigo-600 shadow-sm flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-bold text-gray-400 uppercase tracking-widest">
                Total Team
              </p>
              <h3 className="text-2xl font-black text-bk-charcoal mt-0.5 tabular-nums">
                {counts.total} Members
              </h3>
            </div>
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0 border border-indigo-100">
              <Users size={20} />
            </div>
          </div>
          <p className="text-[11px] font-semibold text-gray-500 mt-2 pt-1.5 border-t border-gray-100 truncate">
            {counts.managers} Manager · {counts.cashiers} Counter/Cashier
          </p>
        </div>

        <div className="bg-white px-4 py-3.5 rounded-2xl border border-bk-gold/25 border-l-4 border-l-emerald-500 shadow-sm flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-bold text-gray-400 uppercase tracking-widest">
                On Duty Now
              </p>
              <h3 className="text-2xl font-black text-emerald-600 mt-0.5 tabular-nums">
                {counts.active} Active
              </h3>
            </div>
            <DutyCircleGauge percent={activeRatioPct} color="#10B981" />
          </div>
          <p className="text-[11px] font-semibold text-gray-500 mt-2 pt-1.5 border-t border-gray-100 truncate">
            {activeRatioPct}% workforce currently active
          </p>
        </div>

        <div className="bg-white px-4 py-3.5 rounded-2xl border border-bk-gold/25 border-l-4 border-l-amber-500 shadow-sm flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-bold text-gray-400 uppercase tracking-widest">
                On Leave
              </p>
              <h3 className="text-2xl font-black text-amber-600 mt-0.5 tabular-nums">
                {counts.onLeave} Staff
              </h3>
            </div>
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shrink-0 border border-amber-100">
              <Clock size={20} />
            </div>
          </div>
          <p className="text-[11px] font-semibold text-gray-500 mt-2 pt-1.5 border-t border-gray-100 truncate">
            {counts.onLeave === 0 ? 'All team members available' : 'Toggle status on any card'}
          </p>
        </div>

        <div className="bg-white px-4 py-3.5 rounded-2xl border border-bk-gold/25 border-l-4 border-l-bk-red shadow-sm flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-bold text-gray-400 uppercase tracking-widest">
                Orders Handled
              </p>
              <h3 className="text-2xl font-black text-bk-red mt-0.5 tabular-nums">
                {counts.totalBills} Bills
              </h3>
            </div>
            <DutyCircleGauge percent={topSharePct} color="#E4212B" label={`${topSharePct}%`} />
          </div>
          <p className="text-[11px] font-semibold text-gray-500 mt-2 pt-1.5 border-t border-gray-100 truncate">
            {counts.topStaff
              ? `Top: ${counts.topStaff.name} (${counts.topStaff.ordersHandled || 0})`
              : 'Combined team output'}
          </p>
        </div>
      </div>

      {/* ── Filter Tabs + Search Bar ── */}
      <div className="bg-white p-3.5 rounded-2xl border border-bk-gold/30 shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'All', count: counts.total },
            { id: 'Active', count: counts.active },
            { id: 'On Leave', count: counts.onLeave },
            { id: 'Managers', count: counts.managers },
            { id: 'Cashiers', count: counts.cashiers },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all duration-200 shrink-0 flex items-center gap-1.5 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-bk-red to-bk-red-dark text-white shadow-sm'
                  : 'bg-[#fffaf2] text-bk-charcoal/70 border border-bk-gold/35 hover:bg-bk-gold/15'
              }`}
            >
              <span>{tab.id}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-bk-gold/20 text-bk-charcoal/65'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-bk-charcoal/40" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, role, phone, shift…"
            className="w-full pl-9 pr-8 py-2 text-xs bg-[#fffaf2] focus:bg-white rounded-xl border border-bk-gold/40 outline-none focus:border-bk-red transition font-semibold text-bk-charcoal"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-bk-red transition"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* ── Redesigned Staff Roster Grid ── */}
      {filteredStaff.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-bk-gold/30 text-center space-y-3 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-[#fffaf2] border border-bk-gold/30 flex items-center justify-center mx-auto text-bk-gold-dark">
            <Users size={30} />
          </div>
          <h3 className="font-extrabold text-bk-charcoal text-base">No Staff Members Found</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            No employees match your search query or selected filter tab.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
          {filteredStaff.map((staff, idx) => {
            const theme = ROLE_THEMES[staff.role] || ROLE_THEMES['Counter Assistant'];
            const isActive = staff.status === 'Active';
            const bills = Number(staff.ordersHandled) || 0;
            const sharePct =
              counts.totalBills > 0 ? Math.round((bills / counts.totalBills) * 100) : 0;
            const isTopPerformer = counts.topStaff && counts.topStaff.id === staff.id && bills > 0;

            return (
              <div
                key={staff.id}
                className="relative bg-white rounded-3xl border border-bk-gold/30 shadow-sm hover:shadow-[0_12px_28px_rgba(42,27,27,0.08)] hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col justify-between group animate-fadeSlideUp"
                style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
              >
                {/* Role-colored top accent strip */}
                <div className="h-1.5 w-full" style={{ background: theme.accent }} />

                <div className="p-5 flex-1 space-y-4">
                  {/* Profile Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Avatar Initials + Live Dot */}
                      <div className="relative shrink-0">
                        <div
                          className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${theme.avatarBg} font-black text-lg flex items-center justify-center shadow-md`}
                        >
                          {getInitials(staff.name)}
                        </div>
                        <span
                          className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                            isActive ? 'bg-emerald-500' : 'bg-amber-400'
                          }`}
                          title={staff.status}
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-black text-bk-charcoal text-base truncate">
                            {staff.name}
                          </h3>
                          {isTopPerformer && (
                            <span className="inline-flex items-center gap-0.5 text-[9.5px] font-extrabold bg-amber-50 text-amber-800 border border-bk-gold/50 px-1.5 py-0.5 rounded-full">
                              <Award size={10} className="text-bk-gold-dark" /> Top
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span
                            className={`inline-flex items-center gap-1 font-extrabold px-2.5 py-0.5 rounded-full border text-[11px] ${theme.badgeBg}`}
                          >
                            <Shield size={11} />
                            {staff.role}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-bk-charcoal/70 bg-[#fffaf2] border border-bk-gold/30 px-2 py-0.5 rounded-full">
                            <Briefcase size={10.5} className="text-bk-gold-dark" />
                            {staff.shift}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Status Pill */}
                    <button
                      type="button"
                      onClick={() => toggleStaffStatus(staff.id)}
                      title="Click to toggle duty status"
                      className={`inline-flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase px-2.5 py-1 rounded-full border transition active:scale-95 shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                          : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isActive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                        }`}
                      />
                      {isActive ? 'Active' : 'On Leave'}
                    </button>
                  </div>

                  {/* Contact & Output Showcase */}
                  <div className="grid grid-cols-1 sm:grid-cols-[1.35fr_0.9fr] gap-2.5">
                    <div className="bg-[#fffaf2] rounded-2xl p-3 border border-bk-gold/25 space-y-1.5 min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-bk-charcoal/45">
                        Contact Info
                      </p>
                      <div className="flex items-center gap-2 text-xs text-bk-charcoal font-semibold truncate">
                        <Phone size={12.5} className="text-bk-red shrink-0" />
                        <span className="truncate">{staff.phone || 'Not provided'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-bk-charcoal/80 font-medium truncate">
                        <Mail size={12.5} className="text-indigo-600 shrink-0" />
                        <span className="truncate">{staff.email || 'No email'}</span>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-3 border border-bk-gold/30 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
                          Bills Handled
                        </p>
                        <p className="text-lg font-black text-bk-charcoal tabular-nums leading-tight mt-0.5">
                          {bills}
                        </p>
                        <p className="text-[10px] font-bold text-gray-400">Team share</p>
                      </div>
                      <DutyCircleGauge
                        percent={sharePct}
                        color={theme.accent}
                        size={40}
                        strokeWidth={4}
                        label={`${sharePct}%`}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 py-3 bg-[#fffcf7] border-t border-bk-gold/20 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStaffStatus(staff.id)}
                    className="flex items-center gap-1.5 text-xs font-extrabold text-bk-charcoal/75 hover:text-bk-charcoal bg-white hover:bg-amber-50 border border-bk-gold/35 px-3 py-1.5 rounded-xl transition active:scale-95 cursor-pointer"
                  >
                    {isActive ? (
                      <>
                        <UserX size={13.5} className="text-amber-600" />
                        <span>Set On Leave</span>
                      </>
                    ) : (
                      <>
                        <UserCheck size={13.5} className="text-emerald-600" />
                        <span>Set Active</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(staff)}
                      className="flex items-center gap-1 text-xs font-extrabold text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-xl transition active:scale-95 cursor-pointer"
                    >
                      <Edit3 size={13.5} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteConfirmStaff(staff)}
                      className="flex items-center gap-1 text-xs font-extrabold text-bk-red bg-red-50/70 hover:bg-bk-red hover:text-white border border-red-200 hover:border-bk-red px-3 py-1.5 rounded-xl transition active:scale-95 cursor-pointer"
                    >
                      <Trash2 size={13.5} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Add / Edit Staff Member Modal (Portaled Full-Viewport Blur) ── */}
      {isModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl border border-bk-gold/40 max-w-lg w-full overflow-hidden text-left animate-fadeSlideUp"
            >
              <div
                className="px-6 py-4 flex items-center justify-between border-b border-bk-gold/30"
                style={{ background: 'linear-gradient(135deg, #2A1B1B 0%, #3d2020 100%)' }}
              >
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <UserPlus size={20} className="text-bk-gold" />
                  {editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-white/60 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveForm} className="p-6 space-y-4">
                <div>
                  <label className="text-[11px] font-extrabold text-bk-charcoal/75 uppercase tracking-wider block mb-1.5">
                    Full Name <span className="text-bk-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#fffaf2] rounded-xl border border-bk-gold/40 outline-none focus:border-bk-red font-semibold transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-extrabold text-bk-charcoal/75 uppercase tracking-wider block mb-1.5">
                      Designation Role
                    </label>
                    <select
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#fffaf2] rounded-xl border border-bk-gold/40 outline-none focus:border-bk-red font-semibold transition"
                    >
                      <option value="Store Manager">Store Manager</option>
                      <option value="Head Cashier">Head Cashier</option>
                      <option value="Counter Assistant">Counter Assistant</option>
                      <option value="Kitchen Chief">Kitchen Chief</option>
                      <option value="Delivery Executive">Delivery Executive</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-bk-charcoal/75 uppercase tracking-wider block mb-1.5">
                      Shift Schedule
                    </label>
                    <select
                      value={form.shift}
                      onChange={(e) => setForm({ ...form, shift: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#fffaf2] rounded-xl border border-bk-gold/40 outline-none focus:border-bk-red font-semibold transition"
                    >
                      <option value="Morning Shift">Morning Shift (8 AM - 4 PM)</option>
                      <option value="Evening Shift">Evening Shift (4 PM - 11 PM)</option>
                      <option value="Night Shift">Night Shift (11 PM - 7 AM)</option>
                      <option value="All Day">All Day / Full Shift</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-extrabold text-bk-charcoal/75 uppercase tracking-wider block mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="e.g. 9876543210"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#fffaf2] rounded-xl border border-bk-gold/40 outline-none focus:border-bk-red font-semibold transition"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-bk-charcoal/75 uppercase tracking-wider block mb-1.5">
                      Duty Status
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { val: 'Active', label: 'Active' },
                        { val: 'On Leave', label: 'On Leave' },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setForm({ ...form, status: opt.val })}
                          className={`py-2.5 rounded-xl text-xs font-extrabold border transition ${
                            form.status === opt.val
                              ? opt.val === 'Active'
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                : 'bg-amber-500 text-white border-amber-500 shadow-xs'
                              : 'bg-[#fffaf2] text-gray-600 border-bk-gold/40'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-extrabold text-bk-charcoal/75 uppercase tracking-wider block mb-1.5">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="e.g. rahul@brostedkozhi.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#fffaf2] rounded-xl border border-bk-gold/40 outline-none focus:border-bk-red font-semibold transition"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100 transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn-sheen px-6 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-bk-red to-bk-red-dark text-white shadow-md transition active:scale-95"
                  >
                    {editingStaff ? 'Save Changes' : 'Add Staff Member'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* ── Delete Confirmation Modal (Portaled Full-Viewport Blur) ── */}
      {deleteConfirmStaff &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setDeleteConfirmStaff(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl border border-bk-gold/40 max-w-sm w-full p-6 text-center space-y-4 animate-fadeSlideUp"
            >
              <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 text-bk-red flex items-center justify-center mx-auto">
                <AlertTriangle size={28} />
              </div>

              <div>
                <h3 className="text-base font-extrabold text-bk-charcoal">Remove Staff Member?</h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Are you sure you want to delete{' '}
                  <span className="font-bold text-bk-charcoal">{deleteConfirmStaff.name}</span>? This
                  action cannot be undone.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmStaff(null)}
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
