import React from 'react';
import { useApp } from '../context/AppContext';
import { Building2, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { calculateBranchKPIs } from '../utils/analytics';

export const BranchStatusView: React.FC = () => {
  const { branches, setSelectedBranchId, selectedDate, reservations, employees, schedules } =
    useApp();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="h-6 w-6 text-amber-500" />
            본사 관리자 - 지점 현황 및 비교 대시보드 (Section 22)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            전국 하이모 지점별 예약량, 직원 가동률, 평균 대기시간, 취소율 비교
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 dark:bg-slate-800/60 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-bold">지점명</th>
                <th className="py-3 px-4 font-bold">지점장</th>
                <th className="py-3 px-4 font-bold">오늘 예약</th>
                <th className="py-3 px-4 font-bold">직원 가동률</th>
                <th className="py-3 px-4 font-bold">평균 대기시간</th>
                <th className="py-3 px-4 font-bold">취소 / No-show</th>
                <th className="py-3 px-4 font-bold">상태</th>
                <th className="py-3 px-4 font-bold text-right">상세 이동</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {branches.map((b) => {
                const kpi = calculateBranchKPIs({
                  branchId: b.id,
                  targetDate: selectedDate,
                  allReservations: reservations,
                  allEmployees: employees,
                  allSchedules: schedules,
                });

                const isOverloaded = kpi.utilizationRate >= 85;

                return (
                  <tr key={b.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-4 px-4 font-black text-slate-900 dark:text-white text-sm">
                      {b.name} ({b.code})
                    </td>
                    <td className="py-4 px-4 text-slate-600 dark:text-slate-300">
                      {b.managerName}
                    </td>
                    <td className="py-4 px-4 font-extrabold text-slate-900 dark:text-white text-sm">
                      {kpi.todayTotalCount}건
                    </td>
                    <td className="py-4 px-4 font-bold text-amber-600 dark:text-amber-400">
                      {kpi.utilizationRate}%
                    </td>
                    <td className="py-4 px-4 text-slate-600 dark:text-slate-400">
                      {b.id === 'branch-gn' ? '18분' : b.id === 'branch-bd' ? '8분' : '10분'}
                    </td>
                    <td className="py-4 px-4 text-slate-600 dark:text-slate-400">
                      {kpi.cancelledCount}건 ({Math.round((kpi.cancelledCount / Math.max(1, kpi.todayTotalCount)) * 100)}%)
                    </td>
                    <td className="py-4 px-4">
                      {isOverloaded ? (
                        <span className="rounded bg-rose-100 px-2.5 py-1 text-[11px] font-extrabold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                          🔴 과밀
                        </span>
                      ) : (
                        <span className="rounded bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          🟢 원활
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => setSelectedBranchId(b.id)}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950"
                      >
                        지점 선택 →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
