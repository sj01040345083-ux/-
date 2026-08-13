import React from 'react';
import { useApp } from '../context/AppContext';
import { Scissors, Clock, CheckCircle2 } from 'lucide-react';

export const ServiceManagementView: React.FC = () => {
  const { services, updateServiceDuration } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Scissors className="h-6 w-6 text-amber-500" />
            서비스 종류 및 표준 소요시간 설정 (Section 10)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            각 헤어/가발 서비스별 표준 예상 소요시간 설정 (예약 등록 시 자동 적용)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  {srv.category}
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {srv.price > 0 ? `${srv.price.toLocaleString()}원` : '무료 상담'}
                </span>
              </div>

              <h3 className="mt-2 text-base font-extrabold text-slate-900 dark:text-white">
                {srv.name}
              </h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                {srv.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-amber-500" />
                표준 소요시간:
              </span>

              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="10"
                  max="240"
                  step="10"
                  value={srv.defaultMinutes}
                  onChange={(e) =>
                    updateServiceDuration(srv.id, Number(e.target.value))
                  }
                  className="w-16 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold text-center outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
                <span className="text-xs font-bold text-slate-500">분</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
