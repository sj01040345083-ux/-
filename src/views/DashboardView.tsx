import React from 'react';
import { useApp } from '../context/AppContext';
import {
  CalendarCheck2,
  CheckCircle2,
  UserPlus,
  Users,
  Activity,
  AlertTriangle,
  Clock,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Scissors,
  PlusCircle,
  BarChart3,
  Calendar,
  Shield,
  Bug,
  Video,
  Image as ImageIcon,
  Cloud,
  Folder,
  Monitor,
  ChevronDown,
  MoreVertical,
} from 'lucide-react';
import { calculateHourlyCongestion, generateStaffingAlerts, calculateBranchKPIs } from '../utils/analytics';
import { ReservationStatus } from '../types';

interface DashboardViewProps {
  openNewReservationModal: () => void;
  setActiveTab: (tab: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  openNewReservationModal,
  setActiveTab,
}) => {
  const {
    branches,
    selectedBranchId,
    selectedDate,
    reservations,
    employees,
    schedules,
    updateReservationStatus,
  } = useApp();

  const selectedBranch =
    branches.find((b) => b.id === selectedBranchId) || branches[0];

  // Calculate KPIs
  const kpis = calculateBranchKPIs({
    branchId: selectedBranchId,
    targetDate: selectedDate,
    allReservations: reservations,
    allEmployees: employees,
    allSchedules: schedules,
  });

  // Calculate Hourly Congestion
  const hourlyCongestion = calculateHourlyCongestion({
    branchId: selectedBranchId === 'ALL' ? 'branch-gn' : selectedBranchId,
    targetDate: selectedDate,
    allReservations: reservations,
    allEmployees: employees,
    allSchedules: schedules,
  });

  // Generate Staffing Alerts
  const alerts = generateStaffingAlerts({
    branchId: selectedBranchId === 'ALL' ? 'branch-gn' : selectedBranchId,
    targetDate: selectedDate,
    hourlyData: hourlyCongestion,
  });

  // Today's Reservations for active branch
  const todayReservations = reservations.filter((r) => {
    const matchBranch = selectedBranchId === 'ALL' || r.branchId === selectedBranchId;
    return matchBranch && r.reservationDate === selectedDate;
  });

  // Branch Employees Workload
  const branchEmployees = employees.filter((e) => {
    return selectedBranchId === 'ALL' || e.branchId === selectedBranchId;
  });

  const staffWorkload = branchEmployees.map((emp) => {
    const empTodayRes = todayReservations.filter(
      (r) =>
        r.employeeId === emp.id &&
        r.status !== 'CANCELLED' &&
        r.status !== 'NO_SHOW'
    );
    let totalMinutes = 0;
    empTodayRes.forEach((r) => (totalMinutes += r.estimatedMinutes));

    let status: 'LIGHT' | 'MODERATE' | 'OVERLOAD' = 'LIGHT';
    let percentage = Math.min(100, Math.round((totalMinutes / 360) * 100));

    if (totalMinutes >= 360 || empTodayRes.length >= 7) {
      status = 'OVERLOAD';
    } else if (totalMinutes >= 240 || empTodayRes.length >= 4) {
      status = 'MODERATE';
    }

    return {
      emp,
      count: empTodayRes.length,
      totalMinutes,
      status,
      percentage,
    };
  });

  const statusBadges: Record<ReservationStatus, { label: string; bg: string; text: string }> = {
    RECEPTION: { label: '예약접수', bg: 'bg-[#181B2A] border border-slate-700', text: 'text-slate-300' },
    CONFIRMED: { label: '예약확정', bg: 'bg-blue-500/20 border border-blue-500/30', text: 'text-blue-300' },
    WAITING: { label: '방문대기', bg: 'bg-amber-500/20 border border-amber-500/30', text: 'text-amber-300' },
    IN_SERVICE: { label: '서비스중', bg: 'bg-purple-500/20 border border-purple-500/30', text: 'text-purple-300' },
    COMPLETED: { label: '서비스완료', bg: 'bg-emerald-500/20 border border-emerald-500/30', text: 'text-emerald-300' },
    CANCELLED: { label: '취소', bg: 'bg-rose-500/20 border border-rose-500/30', text: 'text-rose-300' },
    NO_SHOW: { label: 'No-show', bg: 'bg-gray-800 border border-gray-700', text: 'text-gray-400' },
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner / Welcome Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#161926] p-5 border border-[#222738] shadow-2xl">
        <div className="flex items-center gap-3.5">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white font-bold text-lg shadow-lg shadow-purple-600/30">
            <Shield className="h-6 w-6" />
            <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-400 border-2 border-[#161926]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white">
                Welcome! {selectedBranchId === 'ALL' ? '전국 지점 통합 운영' : `${selectedBranch.name} 지점장`}
              </h1>
              <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-purple-300 border border-purple-500/30">
                Live Active
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              지점 오퍼레이션 리스크 & AI 인력 최적화 대시보드 ({selectedDate} 기준)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openNewReservationModal}
            id="btn-dashboard-new-res"
            className="flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-purple-600/30 hover:bg-purple-500 transition"
          >
            <PlusCircle className="h-4 w-4" />
            <span>신규 스마트 예약 등록</span>
          </button>
        </div>
      </div>

      {/* Row 1: Current Risk Metrics Box (Left 2 cols) & Risk Score Gauge (Right 1 col) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Box: Current Risk & 5 Circular Metrics Cards */}
        <div className="lg:col-span-2 rounded-2xl bg-[#161926] p-5 border border-[#222738] shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-purple-500 animate-ping" />
                Current Risk & Operations
              </h2>
              <p className="text-[11px] text-slate-400">실시간 운영 지표 및 부하 분포</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-[#1F2436] border border-[#2C334A] px-3 py-1 text-xs text-slate-300 font-semibold cursor-pointer">
              <span>Daily</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </div>
          </div>

          {/* 5 Circular Badge Metric Cards in a Row */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 pt-2">
            {/* Metric 1: Bug / Pink */}
            <div className="rounded-2xl bg-[#1D2132] p-3.5 border border-[#2A3048] flex flex-col items-center text-center group hover:border-pink-500/50 transition">
              <div className="flex justify-between w-full mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pink-500 text-white shadow-lg shadow-pink-500/30">
                  <Bug className="h-4 w-4" />
                </div>
                <MoreVertical className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                {kpis.todayTotalCount}건
              </span>
              <span className="text-[10px] font-semibold text-slate-400 mt-1">
                Total Threats / 오늘 예약
              </span>
            </div>

            {/* Metric 2: Video / Purple */}
            <div className="rounded-2xl bg-[#1D2132] p-3.5 border border-[#2A3048] flex flex-col items-center text-center group hover:border-purple-500/50 transition">
              <div className="flex justify-between w-full mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-500 text-white shadow-lg shadow-purple-500/30">
                  <Video className="h-4 w-4" />
                </div>
                <MoreVertical className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                {kpis.inServiceCount}건
              </span>
              <span className="text-[10px] font-semibold text-slate-400 mt-1">
                Direct Care / 진행중
              </span>
            </div>

            {/* Metric 3: Image / Fuchsia */}
            <div className="rounded-2xl bg-[#1D2132] p-3.5 border border-[#2A3048] flex flex-col items-center text-center group hover:border-fuchsia-500/50 transition">
              <div className="flex justify-between w-full mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/30">
                  <ImageIcon className="h-4 w-4" />
                </div>
                <MoreVertical className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                {kpis.utilizationRate}%
              </span>
              <span className="text-[10px] font-semibold text-slate-400 mt-1">
                Utilization / 가동률
              </span>
            </div>

            {/* Metric 4: Cloud / Cyan */}
            <div className="rounded-2xl bg-[#1D2132] p-3.5 border border-[#2A3048] flex flex-col items-center text-center group hover:border-cyan-500/50 transition">
              <div className="flex justify-between w-full mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500 text-white shadow-lg shadow-cyan-500/30">
                  <Cloud className="h-4 w-4" />
                </div>
                <MoreVertical className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                {kpis.workingStaffCount}명
              </span>
              <span className="text-[10px] font-semibold text-slate-400 mt-1">
                Working Staff / 출근
              </span>
            </div>

            {/* Metric 5: Folder / Blue */}
            <div className="rounded-2xl bg-[#1D2132] p-3.5 border border-[#2A3048] flex flex-col items-center text-center group hover:border-blue-500/50 transition">
              <div className="flex justify-between w-full mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 text-white shadow-lg shadow-blue-500/30">
                  <Folder className="h-4 w-4" />
                </div>
                <MoreVertical className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                {kpis.completedCount}건
              </span>
              <span className="text-[10px] font-semibold text-slate-400 mt-1">
                Completed / 방문완료
              </span>
            </div>
          </div>
        </div>

        {/* Right Box: Risk Score Semi-Circular Arc Gauge */}
        <div className="rounded-2xl bg-[#161926] p-5 border border-[#222738] shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Risk Score</h2>
            <MoreVertical className="h-4 w-4 text-slate-500 cursor-pointer" />
          </div>

          {/* Semi-Circular Arc Meter */}
          <div className="relative flex flex-col items-center justify-center my-2">
            <div className="relative w-44 h-24 overflow-hidden flex items-end justify-center">
              {/* Outer Gauge Track Background */}
              <div className="absolute top-0 w-44 h-44 rounded-full border-[18px] border-[#252A3E]" />
              {/* Active Color Arc (Orange to Coral/Red Gradient) */}
              <div
                className="absolute top-0 w-44 h-44 rounded-full border-[18px] border-t-amber-500 border-r-rose-500 border-b-transparent border-l-transparent transform -rotate-45"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 50%, 0 50%)' }}
              />
              {/* Center Pointer Indicator */}
              <div className="absolute top-2 w-4 h-4 rounded-full bg-white shadow-lg border-2 border-slate-900 z-10" />
            </div>

            {/* Center Score Labels */}
            <div className="text-center -mt-6">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Score</span>
              <span className="text-3xl font-black text-white tracking-tight">920</span>
              <div className="mt-1">
                <span className="inline-block rounded-full bg-amber-500 px-4 py-0.5 text-[10px] font-extrabold text-slate-950 shadow-md">
                  Optimal / High Safety
                </span>
              </div>
            </div>

            <div className="flex justify-between w-full text-[10px] font-bold text-slate-500 px-4 mt-2">
              <span>0</span>
              <span>1000</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Threat Summary (Line Chart) & Threats By Virus (Donut Chart) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Threat Summary Line Chart Box */}
        <div className="lg:col-span-2 rounded-2xl bg-[#161926] p-5 border border-[#222738] shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-purple-400" />
                Threat Summary (시간대별 혼잡도 및 예약 트렌드)
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">09:00 ~ 18:00 시간대별 예약밀집 및 인력부족 예측</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-full bg-[#1F2436] border border-[#2C334A] px-3 py-1 text-xs text-slate-300 font-semibold">
                <span>Hourly / Daily</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </div>
              <button
                onClick={() => setActiveTab('staffing_analysis')}
                className="text-xs font-bold text-purple-400 hover:text-purple-300 transition"
              >
                상세 분석 →
              </button>
            </div>
          </div>

          {/* Area Line Chart Representation with Glowing Tooltip Pill */}
          <div className="relative pt-6 pb-2">
            {/* Glowing Tooltip Card like in Image */}
            <div className="absolute top-0 left-[48%] -translate-x-1/2 bg-purple-600/90 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl shadow-lg shadow-purple-600/40 border border-purple-400/30 flex flex-col items-center z-10">
              <span>Peak Time: 15:00</span>
              <span className="text-amber-200">Reservations: 12건 (인력 부족)</span>
              <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 bg-purple-600 rotate-45" />
            </div>

            {/* Glowing Curved SVG Wave */}
            <div className="h-44 w-full relative">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 500 120" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                <line x1="0" y1="30" x2="500" y2="30" stroke="#252A3E" strokeDasharray="3 3" />
                <line x1="0" y1="60" x2="500" y2="60" stroke="#252A3E" strokeDasharray="3 3" />
                <line x1="0" y1="90" x2="500" y2="90" stroke="#252A3E" strokeDasharray="3 3" />

                {/* Area Fill */}
                <path
                  d="M0,80 Q50,90 100,70 T200,65 T250,20 T300,50 T400,40 T500,95 L500,120 L0,120 Z"
                  fill="url(#purpleGrad)"
                />

                {/* Glowing Smooth Line */}
                <path
                  d="M0,80 Q50,90 100,70 T200,65 T250,20 T300,50 T400,40 T500,95"
                  fill="none"
                  stroke="#A855F7"
                  strokeWidth="3"
                />

                {/* Active Glowing Point Dot */}
                <circle cx="250" cy="20" r="5" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="3" />
              </svg>
            </div>

            {/* X-Axis Hour Labels */}
            <div className="flex justify-between text-[10px] font-bold text-slate-500 pt-2 border-t border-[#252A3E]">
              {['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map((time) => (
                <span key={time} className={time === '15:00' ? 'text-purple-400 font-extrabold' : ''}>
                  {time}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Threats By Virus / Service Breakdown Donut Chart Box */}
        <div className="rounded-2xl bg-[#161926] p-5 border border-[#222738] shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-white">Threats By Service</h2>
            <MoreVertical className="h-4 w-4 text-slate-500 cursor-pointer" />
          </div>

          {/* Donut Chart Container */}
          <div className="flex items-center justify-between my-4 gap-4">
            {/* Color Legend */}
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-purple-500" />
                <span className="text-slate-300 font-medium">맞춤가발 케어 (40%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
                <span className="text-slate-300 font-medium">두피 스케일링 (25%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                <span className="text-slate-300 font-medium">커트 & 스타일링 (20%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                <span className="text-slate-300 font-medium">수선 / 재가공 (15%)</span>
              </div>
            </div>

            {/* Donut Ring Visual */}
            <div className="relative flex items-center justify-center w-28 h-28 flex-shrink-0">
              <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-purple-500"
                  strokeDasharray="40 100"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-pink-500"
                  strokeDasharray="25 100"
                  strokeDashoffset="-40"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-blue-500"
                  strokeDasharray="20 100"
                  strokeDashoffset="-65"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-cyan-400"
                  strokeDasharray="15 100"
                  strokeDashoffset="-85"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Total</span>
                <span className="text-base font-black text-white">65%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Threat Details Table (Left 2 cols) & Threat by Device / Staff Workload (Right 1 col) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Threat Details Table */}
        <div className="lg:col-span-2 rounded-2xl bg-[#161926] p-5 border border-[#222738] shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="h-4 w-4 text-purple-400" />
              Threat Details / 오늘의 예약 목록 ({todayReservations.length}건)
            </h2>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-full bg-[#1F2436] border border-[#2C334A] px-3 py-1 text-xs text-slate-300 font-semibold cursor-pointer">
                <span>Daily</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </div>
              <button
                onClick={() => setActiveTab('reservations')}
                className="text-xs font-bold text-slate-400 hover:text-white transition"
              >
                전체보기 →
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1D2132] text-slate-400 border-y border-[#2A3048]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-purple-400" />
                      <span>Date / 시간</span>
                    </div>
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-purple-400" />
                      <span>Customer</span>
                    </div>
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    <div className="flex items-center gap-1.5">
                      <Bug className="h-3.5 w-3.5 text-purple-400" />
                      <span>Service</span>
                    </div>
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    <div className="flex items-center gap-1.5">
                      <UserPlus className="h-3.5 w-3.5 text-purple-400" />
                      <span>Assigned Staff</span>
                    </div>
                  </th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252A3E]">
                {todayReservations.slice(0, 6).map((res) => {
                  const badge = statusBadges[res.status];
                  return (
                    <tr
                      key={res.id}
                      className="hover:bg-[#1D2132]/60 transition"
                    >
                      <td className="py-3 px-3 font-bold text-white">
                        {res.startTime}~{res.endTime}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-200">
                          {res.customerName}
                        </span>
                        {res.isNewCustomer && (
                          <span className="ml-1.5 rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-300 border border-amber-500/30">
                            신규
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        {res.serviceName}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-200">
                        {res.employeeName}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.bg} ${badge.text}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {res.status === 'CONFIRMED' && (
                          <button
                            onClick={() =>
                              updateReservationStatus(res.id, 'IN_SERVICE')
                            }
                            className="rounded-lg bg-purple-600/30 border border-purple-500/40 px-2 py-1 text-[10px] font-bold text-purple-300 hover:bg-purple-600 hover:text-white transition"
                          >
                            시작
                          </button>
                        )}
                        {res.status === 'IN_SERVICE' && (
                          <button
                            onClick={() =>
                              updateReservationStatus(res.id, 'COMPLETED')
                            }
                            className="rounded-lg bg-emerald-600/30 border border-emerald-500/40 px-2 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-600 hover:text-white transition"
                          >
                            완료
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Threat by Device / Staff Workload Card */}
        <div className="rounded-2xl bg-[#161926] p-5 border border-[#222738] shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Monitor className="h-4 w-4 text-purple-400" />
                Threat by Staff (직원 과부하)
              </h2>
              <MoreVertical className="h-4 w-4 text-slate-500 cursor-pointer" />
            </div>

            <div className="space-y-3">
              {staffWorkload.slice(0, 4).map(({ emp, count, totalMinutes, status, percentage }) => (
                <div
                  key={emp.id}
                  className="flex items-center justify-between rounded-xl bg-[#1D2132] p-3 border border-[#2A3048]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-slate-200 font-bold text-xs border border-slate-700">
                      {emp.name.slice(0, 2)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white text-xs">{emp.name}</span>
                        <span className="text-[10px] text-slate-400">{emp.jobTitle}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        예약 {count}건 ({Math.round((totalMinutes / 60) * 10) / 10}시간)
                      </span>
                    </div>
                  </div>

                  {/* Circular Workload Progress Ring */}
                  <div className="relative flex items-center justify-center w-9 h-9">
                    <svg className="w-9 h-9 transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-[#2B3147]"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className={status === 'OVERLOAD' ? 'text-rose-500' : status === 'MODERATE' ? 'text-amber-400' : 'text-purple-400'}
                        strokeDasharray={`${percentage} 100`}
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span className="absolute text-[8px] font-black text-white">{percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setActiveTab('skills')}
            className="mt-4 flex w-full items-center justify-center gap-1 rounded-xl bg-[#1F2436] py-2 text-xs font-bold text-purple-300 hover:bg-purple-600 hover:text-white transition border border-[#2C334A]"
          >
            <span>Skill Matrix & 일정 매칭 →</span>
          </button>
        </div>
      </div>
    </div>
  );
};
