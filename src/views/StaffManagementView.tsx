import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserCog, Plus, Phone, Mail, Building2, Clock, CheckCircle2 } from 'lucide-react';
import { Employee } from '../types';

export const StaffManagementView: React.FC = () => {
  const { employees, branches, selectedBranchId, updateEmployeeStatus, updateEmployee } = useApp();

  const [branchFilter, setBranchFilter] = useState(selectedBranchId);

  const filteredEmployees = employees.filter(
    (e) => branchFilter === 'ALL' || e.branchId === branchFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCog className="h-6 w-6 text-amber-500" />
            직원 정보 및 근무 관리
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            지점별 직원 직무, 출퇴근 시간, 근무 상태, 일일 최대 시술 시간 한도 설정
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
          >
            <option value="ALL">전체 지점</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredEmployees.map((emp) => {
          const branchObj = branches.find((b) => b.id === emp.branchId);

          return (
            <div
              key={emp.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-amber-400 font-black text-sm">
                      {emp.name.substring(0, 1)}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                        {emp.name}
                      </h3>
                      <span className="text-xs text-slate-500">{emp.jobTitle}</span>
                    </div>
                  </div>

                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-extrabold ${
                      emp.status === 'ACTIVE'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : emp.status === 'OFF'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {emp.status === 'ACTIVE' ? '근무중' : emp.status === 'OFF' ? '휴무' : emp.status}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span>소속 지점:</span>
                    <strong className="text-slate-900 dark:text-white">{branchObj?.name}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>근무 시간:</span>
                    <strong className="text-slate-900 dark:text-white">
                      {emp.workStart} ~ {emp.workEnd}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>일일 최대 한도:</span>
                    <strong className="text-slate-900 dark:text-white">
                      {Math.round(emp.maxDailyMinutes / 60)}시간
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>연락처:</span>
                    <span>{emp.phone}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">근무 상태 변경:</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => updateEmployeeStatus(emp.id, 'ACTIVE')}
                    className={`px-2 py-1 rounded text-[10px] font-bold ${
                      emp.status === 'ACTIVE' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    근무
                  </button>
                  <button
                    onClick={() => updateEmployeeStatus(emp.id, 'OFF')}
                    className={`px-2 py-1 rounded text-[10px] font-bold ${
                      emp.status === 'OFF' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    휴무
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
