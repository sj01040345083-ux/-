import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  User,
  Phone,
  Calendar as CalendarIcon,
  Clock,
  Sparkles,
  Search,
  CheckCircle2,
  AlertTriangle,
  Building2,
  FileText,
  UserPlus,
  HelpCircle,
  Scissors,
  Wrench,
  Activity,
  ShoppingBag,
  Award,
} from 'lucide-react';
import { calculateStaffRecommendations, findAlternativeTimeSlots } from '../utils/recommendation';
import { Customer, ServiceItem, RecommendationScore } from '../types';

interface NewReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate?: string;
  initialTime?: string;
  initialEmployeeId?: string;
}

const VISIT_PURPOSES = [
  { label: '처음 가발 상담', icon: UserPlus, serviceId: 'srv-01' },
  { label: '맞춤가발 상담', icon: Sparkles, serviceId: 'srv-02' },
  { label: '기존 제품 상담', icon: HelpCircle, serviceId: 'srv-03' },
  { label: '제품 피팅', icon: Scissors, serviceId: 'srv-04' },
  { label: '커트/스타일링', icon: Scissors, serviceId: 'srv-05' },
  { label: '제품 관리', icon: Sparkles, serviceId: 'srv-06' },
  { label: 'A/S', icon: Wrench, serviceId: 'srv-07' },
  { label: '두피·헤어관리', icon: Activity, serviceId: 'srv-08' },
  { label: '상품 구매', icon: ShoppingBag, serviceId: 'srv-09' },
  { label: '기타', icon: FileText, serviceId: 'srv-03' },
];

export const NewReservationModal: React.FC<NewReservationModalProps> = ({
  isOpen,
  onClose,
  initialDate,
  initialTime = '10:00',
  initialEmployeeId,
}) => {
  const {
    branches,
    selectedBranchId,
    selectedDate,
    services,
    employees,
    skills,
    customers,
    reservations,
    schedules,
    addReservation,
    addCustomer,
  } = useApp();

  const TODAY = new Date().toISOString().split('T')[0];

  // Form State
  const [branchId, setBranchId] = useState<string>(selectedBranchId === 'ALL' ? 'branch-gn' : selectedBranchId);
  const [phoneSearch, setPhoneSearch] = useState<string>('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [isNewCustomer, setIsNewCustomer] = useState<boolean>(true);

  const [visitPurpose, setVisitPurpose] = useState<string>('처음 가발 상담');
  const [serviceId, setServiceId] = useState<string>('srv-01');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(60);

  const [reservationDate, setReservationDate] = useState<string>(initialDate || selectedDate || TODAY);
  const [startTime, setStartTime] = useState<string>(initialTime);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(initialEmployeeId || '');
  const [customerRequest, setCustomerRequest] = useState<string>('');
  const [memo, setMemo] = useState<string>('');

  // Auto update branch & date if props/context change
  useEffect(() => {
    if (selectedBranchId !== 'ALL') setBranchId(selectedBranchId);
    if (initialDate) setReservationDate(initialDate);
    if (initialTime) setStartTime(initialTime);
  }, [selectedBranchId, initialDate, initialTime]);

  // Selected Service object
  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) || services[0],
    [services, serviceId]
  );

  // Auto sync standard duration when service changes
  useEffect(() => {
    if (selectedService) {
      setEstimatedMinutes(selectedService.defaultMinutes);
    }
  }, [selectedService]);

  // Filter existing customers by phone/name search
  const searchedCustomers = useMemo(() => {
    if (!phoneSearch.trim()) return [];
    const term = phoneSearch.trim().toLowerCase();
    return customers.filter(
      (c) => c.phone.includes(term) || c.name.toLowerCase().includes(term)
    );
  }, [customers, phoneSearch]);

  const handleSelectCustomer = (cust: Customer) => {
    setSelectedCustomer(cust);
    setCustomerName(cust.name);
    setCustomerPhone(cust.phone);
    setIsNewCustomer(cust.isNew);
    if (cust.preferredEmployeeId) {
      setSelectedEmployeeId(cust.preferredEmployeeId);
    }
    setPhoneSearch('');
  };

  // Branch Employees
  const branchEmployees = useMemo(
    () => employees.filter((e) => e.branchId === branchId),
    [employees, branchId]
  );

  // Recommendations Calculation
  const recommendations: RecommendationScore[] = useMemo(() => {
    if (!branchEmployees.length || !selectedService) return [];
    return calculateStaffRecommendations({
      branchEmployees,
      allSkills: skills,
      allReservations: reservations,
      allSchedules: schedules,
      targetDate: reservationDate,
      startTime,
      estimatedMinutes,
      service: selectedService,
      customer: selectedCustomer || undefined,
      preferredEmployeeId: selectedCustomer?.preferredEmployeeId,
    });
  }, [
    branchEmployees,
    skills,
    reservations,
    schedules,
    reservationDate,
    startTime,
    estimatedMinutes,
    selectedService,
    selectedCustomer,
  ]);

  // Auto select top recommendation if none selected yet
  useEffect(() => {
    if (!selectedEmployeeId && recommendations.length > 0) {
      const topAvail = recommendations.find((r) => r.isAvailable);
      if (topAvail) {
        setSelectedEmployeeId(topAvail.employeeId);
      } else {
        setSelectedEmployeeId(recommendations[0].employeeId);
      }
    }
  }, [recommendations, selectedEmployeeId]);

  // Current selected employee recommendation info
  const selectedEmpRec = useMemo(
    () => recommendations.find((r) => r.employeeId === selectedEmployeeId),
    [recommendations, selectedEmployeeId]
  );

  // Alternative time slots if conflict exists
  const alternativeSlots = useMemo(() => {
    if (selectedEmpRec && !selectedEmpRec.isAvailable) {
      return findAlternativeTimeSlots({
        branchEmployees,
        allSkills: skills,
        allReservations: reservations,
        allSchedules: schedules,
        targetDate: reservationDate,
        service: selectedService,
        estimatedMinutes,
      });
    }
    return [];
  }, [
    selectedEmpRec,
    branchEmployees,
    skills,
    reservations,
    schedules,
    reservationDate,
    selectedService,
    estimatedMinutes,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim() || !customerPhone.trim()) {
      alert('고객명과 휴대전화 번호를 입력해 주세요.');
      return;
    }

    if (!selectedEmployeeId) {
      alert('담당 직원을 선택해 주세요.');
      return;
    }

    // Save or link customer
    let custId = selectedCustomer?.id;
    if (!custId) {
      const newCust = addCustomer({
        name: customerName,
        phone: customerPhone,
        branchId,
        isNew: isNewCustomer,
        preferredEmployeeId: selectedEmployeeId,
        specialRequests: customerRequest,
      });
      custId = newCust.id;
    }

    const empObj = employees.find((e) => e.id === selectedEmployeeId);

    // Calculate end time
    const [startH, startM] = startTime.split(':').map(Number);
    const startTotalMin = startH * 60 + startM;
    const endTotalMin = startTotalMin + estimatedMinutes;
    const endH = Math.floor(endTotalMin / 60);
    const endM = endTotalMin % 60;
    const endTimeStr = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;

    addReservation({
      customerId: custId,
      customerName,
      customerPhone,
      isNewCustomer,
      branchId,
      serviceId,
      serviceName: selectedService.name,
      employeeId: selectedEmployeeId,
      employeeName: empObj?.name || '담당자 미정',
      reservationDate,
      startTime,
      endTime: endTimeStr,
      estimatedMinutes,
      status: 'CONFIRMED',
      visitPurpose,
      customerRequest,
      memo,
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="relative my-8 w-full max-w-4xl rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 font-bold">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                스마트 예약 등록
              </h2>
              <p className="text-xs text-slate-500">
                고객 정보 · 서비스별 시간 · AI 직원 자동 추천 기반 예약 등록
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-6">
          {/* Step 1: Customer Lookup & Info */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <User className="h-4 w-4 text-amber-500" />
                1. 고객 정보 검색 및 입력
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewCustomer(true)}
                  className={`px-2.5 py-1 rounded text-xs font-bold ${
                    isNewCustomer
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  신규 고객
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewCustomer(false)}
                  className={`px-2.5 py-1 rounded text-xs font-bold ${
                    !isNewCustomer
                      ? 'bg-slate-900 text-white dark:bg-slate-700'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  기존 회원
                </button>
              </div>
            </div>

            {/* Fast Phone Search Bar */}
            <div className="relative mb-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="전화번호 또는 고객명으로 검색 (예: 010-1234 또는 김철수)"
                  value={phoneSearch}
                  onChange={(e) => setPhoneSearch(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs font-medium outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              {searchedCustomers.length > 0 && (
                <div className="absolute z-20 mt-1 max-h-40 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
                  {searchedCustomers.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => handleSelectCustomer(c)}
                      className="flex items-center justify-between p-2 hover:bg-amber-50 dark:hover:bg-slate-800 cursor-pointer rounded text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {c.name}
                        </span>
                        <span className="ml-2 text-slate-500">{c.phone}</span>
                      </div>
                      <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                        최근방문: {c.lastVisitDate} (선택)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Customer Notification */}
            {selectedCustomer && (
              <div className="mb-3 flex items-center justify-between rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    <strong>{selectedCustomer.name}</strong> 고객님 정보 로드 완료 (총 방문 {selectedCustomer.totalVisits}회 / 최근 서비스: {selectedCustomer.recentService || '없음'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCustomer(null);
                    setCustomerName('');
                    setCustomerPhone('');
                  }}
                  className="text-[11px] underline text-emerald-700 hover:text-emerald-900"
                >
                  재선택
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  고객명 *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="예: 홍길동"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  휴대전화 *
                </label>
                <input
                  type="text"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="예: 010-1234-5678"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  담당 지점
                </label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Step 2: Visit Purpose & Service Selection */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <span className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <Scissors className="h-4 w-4 text-amber-500" />
              2. 방문 목적 및 서비스 종류
            </span>

            {/* Purpose Grid Cards */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 mb-4">
              {VISIT_PURPOSES.map((p) => {
                const Icon = p.icon;
                const isSelected = visitPurpose === p.label;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setVisitPurpose(p.label);
                      setServiceId(p.serviceId);
                    }}
                    className={`flex flex-col items-center justify-center rounded-xl p-2.5 text-center transition border ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/80 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 font-bold shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4 mb-1 text-amber-600 dark:text-amber-400" />
                    <span className="text-xs">{p.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  상세 서비스 선택
                </label>
                <select
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.defaultMinutes}분 소요 / {s.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 flex items-center justify-between">
                  <span>표준 예상시간(분)</span>
                  <span className="text-[10px] text-amber-600 font-normal">
                    (수정 가능)
                  </span>
                </label>
                <div className="mt-1 flex items-center gap-1">
                  <input
                    type="number"
                    min="10"
                    max="300"
                    step="10"
                    value={estimatedMinutes}
                    onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <span className="text-xs font-semibold text-slate-500">분</span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Date & Time */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <span className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <CalendarIcon className="h-4 w-4 text-amber-500" />
              3. 예약 날짜 및 시간
            </span>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  예약 일자
                </label>
                <input
                  type="date"
                  value={reservationDate}
                  onChange={(e) => setReservationDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  시작 시간
                </label>
                <select
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {[
                    '09:00',
                    '09:30',
                    '10:00',
                    '10:30',
                    '11:00',
                    '11:30',
                    '12:00',
                    '13:00',
                    '13:30',
                    '14:00',
                    '14:30',
                    '15:00',
                    '15:30',
                    '16:00',
                    '16:30',
                    '17:00',
                  ].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Step 4: AI Staff Recommendation Widget (핵심 2) */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/30 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-extrabold text-amber-900 dark:text-amber-200 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-amber-500" />
                4. 담당 직원 추천 Engine (Skill · 근무 · 업무량 실시간 분석)
              </span>
              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                추천도 100점 만점 기준
              </span>
            </div>

            {/* Recommendation Cards Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {recommendations.slice(0, 3).map((rec, idx) => {
                const isSelected = selectedEmployeeId === rec.employeeId;
                return (
                  <div
                    key={rec.employeeId}
                    onClick={() => setSelectedEmployeeId(rec.employeeId)}
                    className={`relative flex flex-col justify-between rounded-xl p-3 cursor-pointer transition border ${
                      isSelected
                        ? 'border-amber-500 bg-white shadow-md ring-2 ring-amber-400 dark:bg-slate-900'
                        : 'border-slate-200 bg-white/80 hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900/80'
                    } ${!rec.isAvailable ? 'opacity-60 bg-slate-100 dark:bg-slate-800' : ''}`}
                  >
                    {idx === 0 && rec.isAvailable && (
                      <span className="absolute -top-2 -right-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 shadow-sm">
                        BEST 1위
                      </span>
                    )}

                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {rec.employeeName}
                        </span>
                        <div className="flex items-center gap-1">
                          <Award className="h-3.5 w-3.5 text-amber-500" />
                          <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
                            {rec.totalScore}점
                          </span>
                        </div>
                      </div>

                      {/* Workload badge */}
                      <div className="mt-1 flex items-center gap-1.5">
                        <span
                          className={`inline-block h-2 w-2 rounded-full ${
                            rec.workloadStatus === 'LIGHT'
                              ? 'bg-emerald-500'
                              : rec.workloadStatus === 'MODERATE'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                        />
                        <span className="text-[11px] text-slate-600 dark:text-slate-400">
                          오늘 예약 {rec.todayReservationCount}건 (
                          {Math.round((rec.todayServiceMinutes / 60) * 10) / 10}시간)
                        </span>
                      </div>

                      {/* Reasons */}
                      <ul className="mt-2.5 space-y-1">
                        {rec.reasons.slice(0, 3).map((r, i) => (
                          <li
                            key={i}
                            className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1"
                          >
                            <span className="text-amber-500 font-bold">•</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {!rec.isAvailable && (
                      <div className="mt-2 rounded bg-rose-50 p-1.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        ⚠️ {rec.conflictReason}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Direct Staff Override Dropdown */}
            <div className="mt-3 flex items-center justify-between pt-2 border-t border-amber-200/50 dark:border-amber-900/30">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                기타 다른 직원 선택 (직접 지정):
              </span>
              <select
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="">-- 직원 선택 --</option>
                {branchEmployees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} ({e.jobTitle})
                  </option>
                ))}
              </select>
            </div>

            {/* Conflict Alert & Alternatives (Section 29) */}
            {selectedEmpRec && !selectedEmpRec.isAvailable && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs dark:border-rose-900/50 dark:bg-rose-950/40">
                <div className="flex items-center gap-2 font-bold text-rose-800 dark:text-rose-200">
                  <AlertTriangle className="h-4 w-4 text-rose-600" />
                  <span>예약 충돌 경고: {selectedEmpRec.conflictReason}</span>
                </div>
                {alternativeSlots.length > 0 && (
                  <div className="mt-2">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      💡 추천 대체 시간대 (동일 날짜):
                    </span>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {alternativeSlots.map((alt) => (
                        <button
                          key={alt.time}
                          type="button"
                          onClick={() => setStartTime(alt.time)}
                          className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-rose-800 shadow-sm hover:bg-amber-100 border border-rose-200"
                        >
                          {alt.time} ({alt.availableStaffNames.join(', ')} 가능)
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Step 5: Notes & Submit */}
          <div>
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
              고객 요청사항 및 전달 메모
            </label>
            <textarea
              rows={2}
              value={customerRequest}
              onChange={(e) => setCustomerRequest(e.target.value)}
              placeholder="예: 조용한 프라이빗 룸 희망, 따뜻한 녹차 요청"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-medium outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              취소
            </button>

            <button
              type="submit"
              id="btn-submit-reservation"
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>예약 확정 등록</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
