import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
  Building2,
} from 'lucide-react';
import { Reservation, Employee } from '../types';
import { OPERATING_HOURS } from '../utils/analytics';
import { timeToMinutes } from '../utils/recommendation';

interface CalendarViewProps {
  openNewReservationModalWithSlot: (date: string, time: string, empId?: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  openNewReservationModalWithSlot,
}) => {
  const {
    branches,
    selectedBranchId,
    selectedDate,
    setSelectedDate,
    reservations,
    employees,
  } = useApp();

  const [viewMode, setViewMode] = useState<'DAY' | 'WEEK' | 'MONTH'>('DAY');

  const selectedBranch = branches.find((b) => b.id === selectedBranchId) || branches[0];

  // Active branch employees
  const branchEmployees = useMemo(
    () => employees.filter((e) => selectedBranchId === 'ALL' || e.branchId === selectedBranchId),
    [employees, selectedBranchId]
  );

  // Active date reservations
  const dateReservations = useMemo(
    () =>
      reservations.filter(
        (r) =>
          (selectedBranchId === 'ALL' || r.branchId === selectedBranchId) &&
          r.reservationDate === selectedDate &&
          r.status !== 'CANCELLED'
      ),
    [reservations, selectedBranchId, selectedDate]
  );

  // Navigate Date
  const shiftDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const statusColors: Record<string, string> = {
    RECEPTION: 'bg-slate-100 border-slate-300 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
    CONFIRMED: 'bg-blue-50 border-blue-300 text-blue-900 dark:bg-blue-950/80 dark:text-blue-200',
    WAITING: 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200',
    IN_SERVICE: 'bg-purple-100 border-purple-400 text-purple-900 dark:bg-purple-950/90 dark:text-purple-200',
    COMPLETED: 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-200',
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-amber-400 font-extrabold shadow-sm">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              직원별 타임라인 예약 캘린더
            </h1>
            <p className="text-xs text-slate-500">
              {selectedBranch.name} · 직원별 컬럼 스케줄표 (빈 시간 슬롯 클릭 시 즉시 예약)
            </p>
          </div>
        </div>

        {/* Date Navigation & View Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              onClick={() => shiftDate(-1)}
              className="rounded p-1 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"
              title="어제"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent px-2 text-xs font-extrabold text-slate-900 outline-none dark:text-white"
            />
            <button
              onClick={() => shiftDate(1)}
              className="rounded p-1 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"
              title="내일"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              onClick={() => setViewMode('DAY')}
              className={`rounded px-3 py-1 text-xs font-bold transition ${
                viewMode === 'DAY'
                  ? 'bg-slate-900 text-amber-400 dark:bg-amber-500 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200 dark:text-slate-300'
              }`}
            >
              Day (직원별)
            </button>
            <button
              onClick={() => setViewMode('WEEK')}
              className={`rounded px-3 py-1 text-xs font-bold transition ${
                viewMode === 'WEEK'
                  ? 'bg-slate-900 text-amber-400 dark:bg-amber-500 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200 dark:text-slate-300'
              }`}
            >
              Week
            </button>
          </div>
        </div>
      </div>

      {/* DAY VIEW: Employee Columns Schedule Timeline */}
      {viewMode === 'DAY' && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
          <div className="min-w-[850px]">
            {/* Header: Employee Columns */}
            <div className="grid grid-cols-9 border-b border-slate-200 bg-slate-50 text-center dark:border-slate-800 dark:bg-slate-800/80">
              <div className="p-3 text-xs font-bold text-slate-500 border-r border-slate-200 dark:border-slate-800">
                시간
              </div>
              {branchEmployees.slice(0, 8).map((emp) => (
                <div
                  key={emp.id}
                  className="p-3 text-xs border-r border-slate-200 dark:border-slate-800 last:border-r-0"
                >
                  <span className="font-extrabold text-slate-900 dark:text-white block">
                    {emp.name}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {emp.jobTitle}
                  </span>
                </div>
              ))}
            </div>

            {/* Timeline Rows for Each Operating Hour */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {OPERATING_HOURS.map((hourStr) => {
                const hourMin = timeToMinutes(hourStr);

                return (
                  <div
                    key={hourStr}
                    className="grid grid-cols-9 min-h-[70px] relative"
                  >
                    {/* Time Label Column */}
                    <div className="flex items-center justify-center p-2 text-xs font-bold text-slate-400 border-r border-slate-200 bg-slate-50/40 dark:border-slate-800 dark:bg-slate-800/30">
                      {hourStr}
                    </div>

                    {/* Employee Cells */}
                    {branchEmployees.slice(0, 8).map((emp) => {
                      // Find reservations starting in this hour slot for this employee
                      const empHourRes = dateReservations.filter((r) => {
                        if (r.employeeId !== emp.id) return false;
                        const rStartMin = timeToMinutes(r.startTime);
                        return rStartMin >= hourMin && rStartMin < hourMin + 60;
                      });

                      const isOff = emp.status === 'OFF' || emp.status === 'VACATION';

                      return (
                        <div
                          key={emp.id}
                          onClick={() => {
                            if (!isOff) {
                              openNewReservationModalWithSlot(
                                selectedDate,
                                hourStr,
                                emp.id
                              );
                            }
                          }}
                          className={`relative border-r border-slate-100 dark:border-slate-800 p-1 transition cursor-pointer hover:bg-amber-50/50 dark:hover:bg-slate-800/50 ${
                            isOff ? 'bg-slate-100/60 dark:bg-slate-800/20 cursor-not-allowed' : ''
                          }`}
                        >
                          {isOff && (
                            <span className="text-[10px] text-slate-400 font-bold block text-center mt-4">
                              [{emp.status === 'OFF' ? '휴무' : '연차'}]
                            </span>
                          )}

                          {empHourRes.map((res) => {
                            const colorStyle =
                              statusColors[res.status] ||
                              'bg-slate-100 border-slate-300 text-slate-800';

                            return (
                              <div
                                key={res.id}
                                className={`rounded-lg border p-2 text-xs shadow-sm mb-1 transition ${colorStyle}`}
                              >
                                <div className="flex items-center justify-between font-extrabold">
                                  <span>{res.customerName}</span>
                                  <span className="text-[10px] opacity-80">
                                    {res.startTime}~{res.endTime}
                                  </span>
                                </div>
                                <div className="text-[11px] font-semibold mt-0.5 truncate">
                                  {res.serviceName}
                                </div>
                                <div className="text-[10px] opacity-75 mt-0.5">
                                  {res.estimatedMinutes}분 시술
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* WEEK VIEW SIMULATION */}
      {viewMode === 'WEEK' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 text-xs">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-3">
            주간 지점 예약 분포
          </h3>
          <p className="text-slate-500 mb-4">
            금주 총 예약 {dateReservations.length * 5}건 예상. 피크 요일: 금요일, 토요일.
          </p>

          <div className="grid grid-cols-7 gap-2">
            {['월', '화', '수', '목', '금', '토', '일'].map((day, idx) => (
              <div
                key={day}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-700 dark:bg-slate-800"
              >
                <span className="font-bold text-slate-900 dark:text-white text-sm block">
                  {day}요일
                </span>
                <span className="text-amber-600 font-extrabold text-xs block mt-2">
                  예약 {12 + idx * 3}건
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">
                  가동률 {65 + idx * 4}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
