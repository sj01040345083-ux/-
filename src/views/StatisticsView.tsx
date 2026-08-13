import React from 'react';
import { useApp } from '../context/AppContext';
import { PieChart, TrendingUp, Users, CalendarCheck2, Activity } from 'lucide-react';
import { calculateBranchKPIs } from '../utils/analytics';

export const StatisticsView: React.FC = () => {
  const { selectedBranchId, selectedDate, reservations, employees, schedules } = useApp();

  const kpis = calculateBranchKPIs({
    branchId: selectedBranchId,
    targetDate: selectedDate,
    allReservations: reservations,
    allEmployees: employees,
    allSchedules: schedules,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <PieChart className="h-6 w-6 text-amber-500" />
          통계 및 KPI 분석 리포트 (Section 21)
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          예약 관련 · 고객 분석 · 직원 생산성 · 지점 운영 주요 KPI 종합
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {/* Reservation Metrics */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-4 flex items-center gap-2">
            <CalendarCheck2 className="h-4 w-4 text-amber-500" />
            예약 통계
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">전체 예약 건수:</span>
              <strong className="text-slate-900 dark:text-white">{kpis.todayTotalCount}건</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">방문 완료 건수:</span>
              <strong className="text-emerald-600 font-bold">{kpis.completedCount}건</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">취소율:</span>
              <strong className="text-rose-600 font-bold">
                {Math.round((kpis.cancelledCount / Math.max(1, kpis.todayTotalCount)) * 100)}%
              </strong>
            </div>
          </div>
        </div>

        {/* Customer Metrics */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-4 flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-500" />
            고객 분석
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">신규 고객 비율:</span>
              <strong className="text-amber-600 font-bold">
                {Math.round((kpis.newCustomerCount / Math.max(1, kpis.todayTotalCount)) * 100)}%
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">재방문율:</span>
              <strong className="text-slate-900 dark:text-white">
                {100 - Math.round((kpis.newCustomerCount / Math.max(1, kpis.todayTotalCount)) * 100)}%
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">평균 방문주기:</span>
              <strong className="text-slate-900 dark:text-white">31일</strong>
            </div>
          </div>
        </div>

        {/* Staff Metrics */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-amber-500" />
            직원 가동률
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">평균 직원 가동률:</span>
              <strong className="text-indigo-600 font-bold text-sm">{kpis.utilizationRate}%</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">총 서비스 소요시간:</span>
              <strong className="text-slate-900 dark:text-white">{Math.round(kpis.totalReservedMinutes / 60)}시간</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">1인당 평균 처리:</span>
              <strong className="text-slate-900 dark:text-white">
                {Math.round((kpis.todayTotalCount / Math.max(1, kpis.workingStaffCount)) * 10) / 10}건
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
