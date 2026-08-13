import React from 'react';
import { useApp } from '../context/AppContext';
import {
  UserCheck,
  Clock,
  User,
  CheckCircle2,
  PlayCircle,
  FileText,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const StaffScheduleView: React.FC = () => {
  const {
    employees,
    currentUserEmployeeId,
    setCurrentUserEmployeeId,
    selectedBranchId,
    selectedDate,
    reservations,
    updateReservationStatus,
  } = useApp();

  const activeEmp =
    employees.find((e) => e.id === currentUserEmployeeId) || employees[0];

  // Staff today's reservations
  const myTodayReservations = reservations.filter(
    (r) =>
      r.employeeId === activeEmp.id &&
      r.reservationDate === selectedDate &&
      r.status !== 'CANCELLED' &&
      r.status !== 'NO_SHOW'
  );

  let totalMinutes = 0;
  myTodayReservations.forEach((r) => (totalMinutes += r.estimatedMinutes));

  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMins = totalMinutes % 60;

  const nextCust = myTodayReservations.find(
    (r) => r.status === 'CONFIRMED' || r.status === 'WAITING'
  );

  return (
    <div className="space-y-6">
      {/* Header & Staff Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200 font-bold">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              {activeEmp.name} {activeEmp.jobTitle} 일정
            </h1>
            <p className="text-xs text-slate-500">
              오늘 내 담당 예약 목록 · 시술 시작 및 완료 처리
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">직원 선택:</span>
          <select
            value={currentUserEmployeeId}
            onChange={(e) => setCurrentUserEmployeeId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({e.jobTitle})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top Summary Cards (Section 19) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 block">오늘 담당 고객</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {myTodayReservations.length}
            </span>
            <span className="text-xs font-bold text-slate-500">명</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 block">총 예상 서비스 시간</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {totalHours}시간 {remainingMins}분
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 block">다음 대기 고객</span>
          <div className="mt-2">
            {nextCust ? (
              <span className="text-base font-extrabold text-blue-600 dark:text-blue-400">
                {nextCust.startTime} {nextCust.customerName} 고객님
              </span>
            ) : (
              <span className="text-xs font-bold text-slate-400">
                대기 중인 다음 예약 없음
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Timeline Schedule Cards */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
          오늘 시술 타임라인 ({selectedDate})
        </h3>

        <div className="space-y-4">
          {myTodayReservations.map((res) => (
            <div
              key={res.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40 gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-20 flex-col items-center justify-center rounded-xl bg-slate-900 text-amber-400 font-extrabold text-xs shadow-sm">
                  <span>{res.startTime}</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    {res.estimatedMinutes}분
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {res.customerName} 고객님
                    </span>
                    <span className="text-xs text-slate-500">
                      ({res.customerPhone})
                    </span>
                    {res.isNewCustomer && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        신규
                      </span>
                    )}
                  </div>

                  <span className="mt-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    서비스: {res.serviceName}
                  </span>

                  {res.customerRequest && (
                    <p className="mt-1 text-xs text-amber-700 dark:text-amber-300 bg-amber-50 p-1.5 rounded dark:bg-slate-800">
                      요청사항: {res.customerRequest}
                    </p>
                  )}
                </div>
              </div>

              {/* Status Action Buttons */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {res.status === 'CONFIRMED' && (
                  <button
                    onClick={() => updateReservationStatus(res.id, 'IN_SERVICE')}
                    className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-purple-700"
                  >
                    <PlayCircle className="h-4 w-4" />
                    <span>시술 시작</span>
                  </button>
                )}

                {res.status === 'IN_SERVICE' && (
                  <button
                    onClick={() => updateReservationStatus(res.id, 'COMPLETED')}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>시술 완료</span>
                  </button>
                )}

                {res.status === 'COMPLETED' && (
                  <span className="rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    ✓ 시술 완료됨
                  </span>
                )}
              </div>
            </div>
          ))}

          {myTodayReservations.length === 0 && (
            <p className="py-12 text-center text-xs text-slate-400">
              오늘 배정된 예약이 없습니다.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
