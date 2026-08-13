import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Building2,
  Calendar as CalendarIcon,
  Bell,
  UserCheck,
  PlusCircle,
  Menu,
  ChevronDown,
  Sparkles,
  RotateCcw,
  Search,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import { Role } from '../types';

interface NavbarProps {
  toggleSidebar: () => void;
  openNewReservationModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  toggleSidebar,
  openNewReservationModal,
}) => {
  const {
    branches,
    selectedBranchId,
    setSelectedBranchId,
    selectedDate,
    setSelectedDate,
    activeRole,
    setActiveRole,
    employees,
    currentUserEmployeeId,
    setCurrentUserEmployeeId,
    notifications,
    markNotificationAsRead,
    resetToDemoData,
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedBranch = branches.find((b) => b.id === selectedBranchId) || branches[0];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const currentEmp = employees.find((e) => e.id === currentUserEmployeeId) || employees[0];

  const roleLabels: Record<Role, { name: string; bg: string; text: string }> = {
    customer: { name: '고객 View', bg: 'bg-emerald-950/80 border border-emerald-800/80', text: 'text-emerald-300' },
    staff: { name: '직원 View', bg: 'bg-blue-950/80 border border-blue-800/80', text: 'text-blue-300' },
    branch_manager: { name: '지점장 View', bg: 'bg-purple-950/80 border border-purple-800/80', text: 'text-purple-300' },
    hq_admin: { name: '본사 관리자', bg: 'bg-fuchsia-950/80 border border-fuchsia-800/80', text: 'text-fuchsia-300' },
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#1F2436] bg-[#0E111A]/95 px-4 backdrop-blur-md">
      {/* Left: Brand logo & sidebar toggle */}
      <div className="flex items-center gap-3 min-w-[220px]">
        <button
          onClick={toggleSidebar}
          id="btn-toggle-sidebar"
          className="rounded-xl p-2 text-slate-400 hover:bg-[#181B2A] hover:text-white transition"
          title="사이드바 토글"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B5CF6] text-white font-black shadow-lg shadow-purple-600/30">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-black tracking-tight text-white">
                Vertex<span className="text-purple-400">Guard</span>
              </span>
              <span className="rounded-md bg-purple-500/20 px-2 py-0.5 text-[9px] font-extrabold text-purple-300 border border-purple-500/30">
                Branch OS
              </span>
            </div>
            <p className="hidden text-[10px] text-slate-400 sm:block">
              Security is a process, not a product.
            </p>
          </div>
        </div>
      </div>

      {/* Middle: Vertex Guard Style Search Bar */}
      <div className="hidden lg:flex items-center flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search Here (예약, 고객명, 담당직원, 지점 검색)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-full bg-[#181B2A] border border-[#272D42] py-1.5 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition"
          />
        </div>
      </div>

      {/* Right: Branch/Date Selectors, Notifications & User Role Switcher */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Branch Selector Pill */}
        <div className="hidden md:flex items-center gap-1.5 rounded-full border border-[#272D42] bg-[#181B2A] px-3 py-1.5 text-xs text-slate-300">
          <Building2 className="h-3.5 w-3.5 text-purple-400" />
          <select
            value={selectedBranchId}
            onChange={(e) => setSelectedBranchId(e.target.value)}
            id="select-branch"
            className="bg-transparent font-bold text-white outline-none cursor-pointer text-xs"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id} className="bg-[#181B2A] text-white">
                {b.name} ({b.code})
              </option>
            ))}
            {activeRole === 'hq_admin' && (
              <option value="ALL" className="bg-[#181B2A] text-white">
                [전체 지점 통합]
              </option>
            )}
          </select>
        </div>

        {/* Date Selector Pill */}
        <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-[#272D42] bg-[#181B2A] px-3 py-1.5 text-xs text-slate-300">
          <CalendarIcon className="h-3.5 w-3.5 text-purple-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            id="input-selected-date"
            className="bg-transparent font-bold text-white outline-none cursor-pointer text-xs"
          />
        </div>

        {/* Quick New Reservation Button */}
        {activeRole !== 'customer' && (
          <button
            onClick={openNewReservationModal}
            id="btn-quick-new-reservation"
            className="flex items-center gap-1.5 rounded-xl bg-[#8B5CF6] px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-purple-600/30 transition hover:bg-purple-500"
          >
            <PlusCircle className="h-4 w-4" />
            <span className="hidden sm:inline">스마트 예약 등록</span>
          </button>
        )}

        {/* Reset Demo Data Button */}
        <button
          onClick={() => {
            if (confirm('초기 데모 데이터로 복원하시겠습니까?')) {
              resetToDemoData();
            }
          }}
          id="btn-reset-demo"
          className="p-2 text-slate-400 hover:text-white transition"
          title="데모 데이터 초기화"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            id="btn-notifications"
            className="relative rounded-full bg-[#181B2A] p-2 text-slate-300 hover:text-white border border-[#272D42] transition"
            title="알림"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-extrabold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#272D42] bg-[#161926] shadow-2xl p-3 z-50 text-slate-200">
              <div className="flex items-center justify-between border-b border-[#272D42] pb-2">
                <span className="text-xs font-bold text-white">
                  알림 센터
                </span>
                <span className="text-[10px] text-purple-400 font-bold">
                  미확인 {unreadCount}건
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-[#272D42]/60 mt-2">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markNotificationAsRead(n.id)}
                    className={`py-2 px-1 text-xs cursor-pointer transition hover:bg-[#1f2436] rounded-lg ${
                      !n.read ? 'bg-purple-950/30 text-white font-medium' : 'text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">
                        {n.title}
                      </span>
                      <span className="text-[9px] text-slate-500">
                        {n.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {n.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Role Switcher Menu */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            id="btn-role-switcher"
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${roleLabels[activeRole].bg} ${roleLabels[activeRole].text}`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>{roleLabels[activeRole].name}</span>
            <ChevronDown className="h-3 w-3" />
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#272D42] bg-[#161926] p-2 shadow-2xl z-50 text-slate-200">
              <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                역할(Role) 선택
              </div>
              {(['customer', 'staff', 'branch_manager', 'hq_admin'] as Role[]).map(
                (role) => (
                  <button
                    key={role}
                    onClick={() => {
                      setActiveRole(role);
                      setShowRoleMenu(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                      activeRole === role
                        ? 'bg-purple-600 text-white font-bold'
                        : 'text-slate-300 hover:bg-[#181B2A] hover:text-white'
                    }`}
                  >
                    <span>{roleLabels[role].name}</span>
                    {activeRole === role && <Sparkles className="h-3.5 w-3.5 text-amber-300" />}
                  </button>
                )
              )}

              {/* Staff selection if in staff role */}
              {activeRole === 'staff' && (
                <div className="mt-2 border-t border-[#272D42] pt-2">
                  <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase">
                    직원 선택 (내 일정 확인용)
                  </div>
                  <select
                    value={currentUserEmployeeId}
                    onChange={(e) => setCurrentUserEmployeeId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#272D42] bg-[#181B2A] p-2 text-xs font-medium text-white outline-none"
                  >
                    {employees
                      .filter((e) => e.branchId === selectedBranchId)
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name} ({e.jobTitle})
                        </option>
                      ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
