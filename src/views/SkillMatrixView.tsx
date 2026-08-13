import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GraduationCap, Award, CheckCircle2, Sparkles } from 'lucide-react';
import { SkillType, SkillLevel } from '../types';

export const SkillMatrixView: React.FC = () => {
  const { employees, skills, selectedBranchId, branches, updateEmployeeSkill } = useApp();

  const [branchFilter, setBranchFilter] = useState(selectedBranchId);

  const filteredEmployees = employees.filter(
    (e) => branchFilter === 'ALL' || e.branchId === branchFilter
  );

  const skillColumns: { type: SkillType; label: string }[] = [
    { type: 'CONSULTING', label: '고객 상담' },
    { type: 'CUSTOM_WIG', label: '맞춤가발' },
    { type: 'FITTING', label: '피팅' },
    { type: 'CUT', label: '커트' },
    { type: 'STYLING', label: '스타일링' },
    { type: 'PRODUCT_CARE', label: '제품 관리' },
    { type: 'AFTER_SERVICE', label: 'A/S 보수' },
    { type: 'SALES', label: '상품 판매' },
  ];

  const levelBadges: Record<SkillLevel, { label: string; bg: string; text: string }> = {
    0: { label: '0 (불가)', bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-400' },
    1: { label: '1 (보조)', bg: 'bg-amber-100 dark:bg-amber-950', text: 'text-amber-800 dark:text-amber-300' },
    2: { label: '2 (단독)', bg: 'bg-blue-100 dark:bg-blue-950', text: 'text-blue-800 dark:text-blue-300' },
    3: { label: '3 (숙련)', bg: 'bg-indigo-100 dark:bg-indigo-950', text: 'text-indigo-800 dark:text-indigo-300' },
    4: { label: '4 (마스터)', bg: 'bg-amber-400 text-slate-950 font-black shadow-sm', text: '' },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-amber-500" />
            직원 Skill Matrix (역량 레벨 관리)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            0=수행불가 | 1=보조가능 | 2=단독수행가능 | 3=숙련 | 4=교육가능 (레벨 변경 시 직원 추천 점수에 자동 반영)
          </p>
        </div>

        <div>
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

      {/* Skill Level Guide Legend */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
        <span className="font-bold text-slate-700 dark:text-slate-300">Level 범례:</span>
        {([0, 1, 2, 3, 4] as SkillLevel[]).map((lvl) => (
          <span
            key={lvl}
            className={`rounded px-2 py-0.5 text-[11px] font-bold ${levelBadges[lvl].bg} ${levelBadges[lvl].text}`}
          >
            {levelBadges[lvl].label}
          </span>
        ))}
      </div>

      {/* Skill Matrix Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 dark:bg-slate-800/60 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4 font-bold">직원명</th>
              <th className="py-3 px-4 font-bold">직무</th>
              {skillColumns.map((col) => (
                <th key={col.type} className="py-3 px-3 font-bold text-center">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredEmployees.map((emp) => (
              <tr key={emp.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td className="py-3 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                  {emp.name}
                </td>
                <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                  {emp.jobTitle}
                </td>

                {skillColumns.map((col) => {
                  const skillObj = skills.find(
                    (s) => s.employeeId === emp.id && s.skillType === col.type
                  );
                  const level: SkillLevel = skillObj ? skillObj.skillLevel : 0;
                  const badge = levelBadges[level];

                  return (
                    <td key={col.type} className="py-3 px-2 text-center">
                      <select
                        value={level}
                        onChange={(e) =>
                          updateEmployeeSkill(
                            emp.id,
                            col.type,
                            Number(e.target.value) as SkillLevel
                          )
                        }
                        className={`rounded px-2 py-1 text-xs font-bold border-none outline-none cursor-pointer ${badge.bg} ${badge.text}`}
                      >
                        <option value={0}>0 (불가)</option>
                        <option value={1}>1 (보조)</option>
                        <option value={2}>2 (단독)</option>
                        <option value={3}>3 (숙련)</option>
                        <option value={4}>4 (마스터)</option>
                      </select>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
