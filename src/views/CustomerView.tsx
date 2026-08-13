import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  Search,
  Phone,
  Calendar,
  UserCheck,
  Clock,
  Sparkles,
  PlusCircle,
  History,
  FileText,
  Building2,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { Customer } from '../types';

interface CustomerViewProps {
  openNewReservationModalWithCustomer: (cust: Customer) => void;
}

export const CustomerView: React.FC<CustomerViewProps> = ({
  openNewReservationModalWithCustomer,
}) => {
  const { customers, employees, branches, reservations } = useApp();

  const [searchPhone, setSearchPhone] = useState('');
  const [selectedCustForCRM, setSelectedCustForCRM] = useState<Customer | null>(
    customers[0] || null
  );

  // Filtered customer list
  const filteredCustomers = useMemo(() => {
    if (!searchPhone.trim()) return customers;
    const term = searchPhone.trim().toLowerCase();
    return customers.filter(
      (c) => c.phone.includes(term) || c.name.toLowerCase().includes(term)
    );
  }, [customers, searchPhone]);

  // Selected Customer Reservation History
  const custReservations = useMemo(() => {
    if (!selectedCustForCRM) return [];
    return reservations.filter((r) => r.customerId === selectedCustForCRM.id);
  }, [selectedCustForCRM, reservations]);

  const preferredEmp = employees.find(
    (e) => e.id === selectedCustForCRM?.preferredEmployeeId
  );
  const branchObj = branches.find((b) => b.id === selectedCustForCRM?.branchId);

  return (
    <div className="space-y-6">
      {/* Quick Phone Search Banner (Section 18) */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/30">
        <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-extrabold text-sm mb-2">
          <Zap className="h-4 w-4 text-amber-500 fill-amber-500" />
          <span>기존 고객 빠른 검색 & 즉시 예약 (전화 수신 시)</span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 mt-3">
          <div className="relative flex-1 w-full">
            <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="전화번호 입력 (예: 010-1234-5678)"
              value={searchPhone}
              onChange={(e) => setSearchPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs font-bold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          {selectedCustForCRM && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() =>
                  openNewReservationModalWithCustomer(selectedCustForCRM)
                }
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950"
              >
                <UserCheck className="h-4 w-4" />
                <span>기존 담당자로 예약</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main CRM Layout: Left Customer List (1 col) & Right Detail Dashboard (2 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Customer List */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Users className="h-4 w-4 text-amber-500" />
              고객 목록 ({filteredCustomers.length}명)
            </h3>
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 divide-y divide-slate-100 dark:divide-slate-800">
            {filteredCustomers.map((cust) => {
              const isSelected = selectedCustForCRM?.id === cust.id;
              return (
                <div
                  key={cust.id}
                  onClick={() => setSelectedCustForCRM(cust)}
                  className={`p-3 rounded-xl cursor-pointer transition ${
                    isSelected
                      ? 'bg-amber-50 border border-amber-300 dark:bg-slate-800 dark:border-amber-500'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {cust.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      방문 {cust.totalVisits}회
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{cust.phone}</div>
                  <div className="text-[11px] text-slate-400 mt-1 flex justify-between">
                    <span>최근: {cust.lastVisitDate}</span>
                    <span className="text-amber-600 dark:text-amber-400 font-semibold">
                      {cust.recentService || '신규'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Customer CRM Detail View (Section 17) */}
        {selectedCustForCRM ? (
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {selectedCustForCRM.name} 고객님
                    </h2>
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-bold ${
                        selectedCustForCRM.isNew
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {selectedCustForCRM.isNew ? '신규 고객' : '기존 단골 회원'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    전화: {selectedCustForCRM.phone} | 소속지점: {branchObj?.name}
                  </p>
                </div>

                <button
                  onClick={() =>
                    openNewReservationModalWithCustomer(selectedCustForCRM)
                  }
                  className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>예약 등록</span>
                </button>
              </div>

              {/* Grid Metrics */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 my-4">
                <div className="bg-slate-50 p-3 rounded-xl dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block">최근 방문일</span>
                  <strong className="text-xs font-bold text-slate-900 dark:text-white">
                    {selectedCustForCRM.lastVisitDate}
                  </strong>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block">총 방문횟수</span>
                  <strong className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    {selectedCustForCRM.totalVisits}회
                  </strong>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block">평균 방문주기</span>
                  <strong className="text-xs font-bold text-slate-900 dark:text-white">
                    {selectedCustForCRM.avgVisitIntervalDays}일 간격
                  </strong>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block">지정 담당자</span>
                  <strong className="text-xs font-bold text-slate-900 dark:text-white">
                    {preferredEmp?.name || '미지정'}
                  </strong>
                </div>
              </div>

              {/* Special Requests & Notes */}
              <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800 text-xs">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    특이사항 및 두피/가발 상태 메모:
                  </span>
                  <p className="bg-amber-50/60 p-3 rounded-xl text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    {selectedCustForCRM.notes || '등록된 특이사항이 없습니다.'}
                  </p>
                </div>

                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    고객 특별 요청사항:
                  </span>
                  <p className="bg-slate-50 p-3 rounded-xl text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    {selectedCustForCRM.specialRequests || '등록된 요청사항이 없습니다.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Reservation History */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <History className="h-4 w-4 text-amber-500" />
                과거 서비스 및 예약 이력 ({custReservations.length}건)
              </h3>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {custReservations.map((res) => (
                  <div key={res.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {res.reservationDate} ({res.startTime})
                      </span>
                      <span className="ml-3 text-slate-600 dark:text-slate-300">
                        {res.serviceName} - {res.employeeName}
                      </span>
                    </div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold dark:bg-slate-800 text-slate-600">
                      {res.status}
                    </span>
                  </div>
                ))}

                {custReservations.length === 0 && (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    등록된 이력이 없습니다.
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
            고객을 선택해 주세요.
          </div>
        )}
      </div>
    </div>
  );
};
