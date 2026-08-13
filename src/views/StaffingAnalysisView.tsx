import React from 'react';
import { useApp } from '../context/AppContext';
import { BarChart3, AlertTriangle, CheckCircle2, TrendingUp, Users } from 'lucide-react';
import { calculateHourlyCongestion } from '../utils/analytics';

export const StaffingAnalysisView: React.FC = () => {
  const { selectedBranchId, selectedDate, reservations, employees, schedules, branches } =
    useApp();

  const selectedBranch =
    branches.find((b) => b.id === selectedBranchId) || branches[0];

  const hourlyData = calculateHourlyCongestion({
    branchId: selectedBranchId === 'ALL' ? 'branch-gn' : selectedBranchId,
    targetDate: selectedDate,
    allReservations: reservations,
    allEmployees: employees,
    allSchedules: schedules,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-amber-500" />
            시간대별 인력 수급 정밀 분석 (Section 20)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {selectedBranch.name} · {selectedDate} 예약 시술량 기반 적정 배치 직원 계산
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
          시간대별 필요 직원수 계산 및 과부하 예측표
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-y border-slate-100 dark:bg-slate-800/60 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-bold">시간대</th>
                <th className="py-3 px-4 font-bold">예상 고객수</th>
                <th className="py-3 px-4 font-bold">총 시술시간</th>
                <th className="py-3 px-4 font-bold">현재 근무 직원</th>
                <th className="py-3 px-4 font-bold">권장 직원수</th>
                <th className="py-3 px-4 font-bold">인력 수급 상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {hourlyData.map((item) => {
                const recommendedStaff = Math.max(
                  item.workingStaffCount,
                  Math.ceil(item.totalMinutes / 50)
                );

                return (
                  <tr
                    key={item.hour}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">
                      {item.hour}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {item.reservationCount}명
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {item.totalMinutes}분
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {item.workingStaffCount}명
                    </td>
                    <td className="py-3.5 px-4 font-bold text-amber-600 dark:text-amber-400">
                      {recommendedStaff}명
                    </td>
                    <td className="py-3.5 px-4">
                      {item.congestionLevel === 'CONGESTED' ? (
                        <span className="rounded bg-rose-100 px-2.5 py-1 text-[11px] font-extrabold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                          🔴 인력 부족 ({item.deficitCount}명)
                        </span>
                      ) : item.congestionLevel === 'MODERATE' ? (
                        <span className="rounded bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          🟡 적정
                        </span>
                      ) : (
                        <span className="rounded bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          🟢 여유
                        </span>
                      )}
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
