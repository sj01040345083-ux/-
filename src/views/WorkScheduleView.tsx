import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Clock, Plus, Calendar as CalendarIcon, CheckCircle2, User, AlertCircle } from 'lucide-react';
import { ScheduleType } from '../types';

export const WorkScheduleView: React.FC = () => {
  const { employees, schedules, selectedBranchId, branches, addSchedule } = useApp();

  const [employeeId, setEmployeeId] = useState(employees[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [scheduleType, setScheduleType] = useState<ScheduleType>('OFF');
  const [note, setNote] = useState('');

  const branchEmployees = employees.filter(
    (e) => selectedBranchId === 'ALL' || e.branchId === selectedBranchId
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;

    addSchedule({
      employeeId,
      date,
      startTime: '09:00',
      endTime: '18:00',
      scheduleType,
      note,
    });

    setNote('');
    alert('근무/휴무 스케줄이 등록되었습니다. (AI 직원 추천에 즉시 반영됨)');
  };

  const scheduleTypeLabels: Record<ScheduleType, { label: string; bg: string }> = {
    WORK: { label: '근무', bg: 'bg-emerald-100 text-emerald-800' },
    OFF: { label: '휴무', bg: 'bg-rose-100 text-rose-800' },
    VACATION: { label: '연차', bg: 'bg-amber-100 text-amber-800' },
    TRAINING: { label: '교육', bg: 'bg-blue-100 text-blue-800' },
    BUSINESS_TRIP: { label: '출장', bg: 'bg-purple-100 text-purple-800' },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="h-6 w-6 text-amber-500" />
            직원 근무 / 휴무 스케줄 관리
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            휴무, 연차, 교육, 출장 스케줄 등록 시 AI 추천 대상 및 예약 슬롯에서 자동 제외됩니다.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Form: Register Schedule */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
            근무/휴무 스케줄 등록
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-600 dark:text-slate-400">
                직원 선택
              </label>
              <select
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-bold outline-none dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {branchEmployees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} ({e.jobTitle})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-600 dark:text-slate-400">
                적용 날짜
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-semibold outline-none dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="font-bold text-slate-600 dark:text-slate-400">
                스케줄 유형
              </label>
              <select
                value={scheduleType}
                onChange={(e) => setScheduleType(e.target.value as ScheduleType)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-2 font-bold outline-none dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="OFF">휴무</option>
                <option value="VACATION">연차</option>
                <option value="TRAINING">교육</option>
                <option value="BUSINESS_TRIP">출장</option>
                <option value="WORK">정상근무</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-600 dark:text-slate-400">
                비고 / 메모
              </label>
              <input
                type="text"
                placeholder="예: 개인 사정 휴가, 본사 기술 교육"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-2 outline-none dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-2.5 font-bold text-white shadow hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950"
            >
              스케줄 등록하기
            </button>
          </form>
        </div>

        {/* List: Schedule Overview */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
            등록된 스케줄 예외 목록 ({schedules.length}건)
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {schedules.map((sch) => {
              const emp = employees.find((e) => e.id === sch.employeeId);
              const badge = scheduleTypeLabels[sch.scheduleType];

              return (
                <div key={sch.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {emp?.name || sch.employeeId} ({emp?.jobTitle})
                    </span>
                    <span className="ml-3 text-slate-500">{sch.date}</span>
                    {sch.note && (
                      <span className="ml-3 text-slate-400">[{sch.note}]</span>
                    )}
                  </div>
                  <span
                    className={`rounded px-2.5 py-1 text-[11px] font-extrabold ${badge.bg}`}
                  >
                    {badge.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
