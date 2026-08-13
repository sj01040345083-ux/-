import React from 'react';
import { useApp } from '../context/AppContext';
import { Settings, RotateCcw, CheckCircle2, Shield } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { resetToDemoData } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="h-6 w-6 text-amber-500" />
          시스템 설정 (Settings)
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          영업시간, 경고 임계값 설정 및 데모 데이터 리셋
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-6 max-w-xl">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-2">
            기본 영업시간 및 단위
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-slate-500 block">영업 개시</label>
              <input
                type="text"
                defaultValue="09:00"
                className="mt-1 w-full rounded border border-slate-200 bg-slate-50 p-2 font-bold dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-slate-500 block">영업 마감</label>
              <input
                type="text"
                defaultValue="18:00"
                className="mt-1 w-full rounded border border-slate-200 bg-slate-50 p-2 font-bold dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-2">
            데모 데이터 복원
          </h3>
          <p className="text-xs text-slate-500 mb-3">
            시연 중 변경된 예약, 고객, 직원 스케줄을 초기 데모 상태로 복원합니다.
          </p>
          <button
            onClick={() => {
              if (confirm('모든 데이터를 초기 데모 상태로 복원하시겠습니까?')) {
                resetToDemoData();
                alert('초기 데모 데이터로 복원되었습니다.');
              }
            }}
            className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-rose-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>데모 데이터 초기화 및 복원</span>
          </button>
        </div>
      </div>
    </div>
  );
};
