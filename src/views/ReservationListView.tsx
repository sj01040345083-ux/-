import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Search,
  Filter,
  PlusCircle,
  CalendarCheck2,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Building2,
  X,
  Sparkles,
} from 'lucide-react';
import { ReservationStatus, Reservation } from '../types';

interface ReservationListViewProps {
  openNewReservationModal: () => void;
}

export const ReservationListView: React.FC<ReservationListViewProps> = ({
  openNewReservationModal,
}) => {
  const {
    branches,
    selectedBranchId,
    selectedDate,
    reservations,
    employees,
    services,
    updateReservationStatus,
    cancelReservation,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterBranch, setFilterBranch] = useState<string>(selectedBranchId);
  const [filterEmployee, setFilterEmployee] = useState<string>('ALL');
  const [filterDate, setFilterDate] = useState<string>(selectedDate);

  const [selectedResForDetail, setSelectedResForDetail] = useState<Reservation | null>(null);

  const filteredReservations = useMemo(() => {
    return reservations.filter((r) => {
      if (filterBranch !== 'ALL' && r.branchId !== filterBranch) return false;
      if (filterDate && r.reservationDate !== filterDate) return false;
      if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
      if (filterEmployee !== 'ALL' && r.employeeId !== filterEmployee) return false;

      if (search.trim()) {
        const term = search.trim().toLowerCase();
        const nameMatch = r.customerName.toLowerCase().includes(term);
        const phoneMatch = r.customerPhone.includes(term);
        const serviceMatch = r.serviceName.toLowerCase().includes(term);
        const empMatch = r.employeeName.toLowerCase().includes(term);
        if (!nameMatch && !phoneMatch && !serviceMatch && !empMatch) return false;
      }

      return true;
    });
  }, [reservations, filterBranch, filterDate, filterStatus, filterEmployee, search]);

  const statusBadges: Record<ReservationStatus, { label: string; bg: string; text: string }> = {
    RECEPTION: { label: '예약접수', bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300' },
    CONFIRMED: { label: '예약확정', bg: 'bg-blue-50 dark:bg-blue-950', text: 'text-blue-700 dark:text-blue-300' },
    WAITING: { label: '방문대기', bg: 'bg-amber-50 dark:bg-amber-950', text: 'text-amber-800 dark:text-amber-300' },
    IN_SERVICE: { label: '서비스중', bg: 'bg-purple-50 dark:bg-purple-950', text: 'text-purple-700 dark:text-purple-300' },
    COMPLETED: { label: '서비스완료', bg: 'bg-emerald-50 dark:bg-emerald-950', text: 'text-emerald-700 dark:text-emerald-300' },
    CANCELLED: { label: '취소', bg: 'bg-rose-50 dark:bg-rose-950', text: 'text-rose-700 dark:text-rose-300' },
    NO_SHOW: { label: 'No-show', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-500' },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck2 className="h-6 w-6 text-amber-500" />
            예약 관리 (전체 목록 & 상태 처리)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            고객명, 연락처, 담당 직원, 서비스 종류, 예약 상태별 실시간 검색 및 상태 관리
          </p>
        </div>

        <button
          onClick={openNewReservationModal}
          className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
        >
          <PlusCircle className="h-4 w-4" />
          <span>신규 예약 등록</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search Bar */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="고객명, 연락처, 담당자, 서비스 검색..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-xs font-medium outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          {/* Date Filter */}
          <div>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs font-semibold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs font-semibold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="ALL">전체 예약 상태</option>
              <option value="RECEPTION">예약접수</option>
              <option value="CONFIRMED">예약확정</option>
              <option value="WAITING">방문대기</option>
              <option value="IN_SERVICE">서비스중</option>
              <option value="COMPLETED">서비스완료</option>
              <option value="CANCELLED">취소</option>
              <option value="NO_SHOW">No-show</option>
            </select>
          </div>

          {/* Branch Filter */}
          <div>
            <select
              value={filterBranch}
              onChange={(e) => setFilterBranch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs font-semibold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white"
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
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 dark:bg-slate-800/60 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-bold">날짜 & 시간</th>
                <th className="py-3 px-4 font-bold">지점</th>
                <th className="py-3 px-4 font-bold">고객 정보</th>
                <th className="py-3 px-4 font-bold">방문 목적 / 서비스</th>
                <th className="py-3 px-4 font-bold">소요시간</th>
                <th className="py-3 px-4 font-bold">담당 직원</th>
                <th className="py-3 px-4 font-bold">상태</th>
                <th className="py-3 px-4 font-bold text-right">상태 변경 & 액션</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredReservations.map((res) => {
                const branchObj = branches.find((b) => b.id === res.branchId);
                const badge = statusBadges[res.status];

                return (
                  <tr
                    key={res.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      <div>{res.reservationDate}</div>
                      <div className="text-amber-600 dark:text-amber-400 font-extrabold">
                        {res.startTime}~{res.endTime}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 font-semibold whitespace-nowrap">
                      {branchObj?.name || res.branchId}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {res.customerName}
                        </span>
                        {res.isNewCustomer ? (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            신규
                          </span>
                        ) : (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            기존
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        {res.customerPhone}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">
                        {res.serviceName}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        [{res.visitPurpose}]
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-semibold">
                      {res.estimatedMinutes}분
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                      {res.employeeName}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block rounded-md px-2.5 py-1 text-[11px] font-extrabold ${badge.bg} ${badge.text}`}
                      >
                        {badge.label}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedResForDetail(res)}
                          className="rounded border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          상세
                        </button>

                        {res.status === 'RECEPTION' && (
                          <button
                            onClick={() =>
                              updateReservationStatus(res.id, 'CONFIRMED')
                            }
                            className="rounded bg-blue-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-blue-700"
                          >
                            확정
                          </button>
                        )}

                        {res.status === 'CONFIRMED' && (
                          <button
                            onClick={() =>
                              updateReservationStatus(res.id, 'IN_SERVICE')
                            }
                            className="rounded bg-purple-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-purple-700"
                          >
                            시술 시작
                          </button>
                        )}

                        {res.status === 'IN_SERVICE' && (
                          <button
                            onClick={() =>
                              updateReservationStatus(res.id, 'COMPLETED')
                            }
                            className="rounded bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                          >
                            시술 완료
                          </button>
                        )}

                        {res.status !== 'CANCELLED' && res.status !== 'COMPLETED' && (
                          <button
                            onClick={() => {
                              const reason = prompt('취소 사유를 입력하세요:');
                              if (reason !== null) {
                                cancelReservation(res.id, reason);
                              }
                            }}
                            className="rounded bg-rose-50 p-1 text-rose-600 hover:bg-rose-100 dark:bg-rose-950 dark:text-rose-300"
                            title="예약 취소"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredReservations.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-xs text-slate-400"
                  >
                    검색 조건에 해당되는 예약 데이터가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reservation Detail Modal */}
      {selectedResForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500" />
                예약 상세 정보
              </h3>
              <button
                onClick={() => setSelectedResForDetail(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl dark:bg-slate-800/50">
                <div>
                  <span className="text-slate-400 block text-[10px]">고객명</span>
                  <strong className="text-slate-900 dark:text-white text-sm">
                    {selectedResForDetail.customerName}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">연락처</span>
                  <strong className="text-slate-900 dark:text-white text-sm">
                    {selectedResForDetail.customerPhone}
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 block text-[10px]">예약 일시</span>
                  <strong className="text-amber-600 dark:text-amber-400 font-bold">
                    {selectedResForDetail.reservationDate} {selectedResForDetail.startTime}~{selectedResForDetail.endTime}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">소요시간</span>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {selectedResForDetail.estimatedMinutes}분
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 block text-[10px]">서비스</span>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {selectedResForDetail.serviceName}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">담당 직원</span>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {selectedResForDetail.employeeName}
                  </strong>
                </div>
              </div>

              {selectedResForDetail.customerRequest && (
                <div className="border-t border-slate-100 pt-2 dark:border-slate-800">
                  <span className="text-slate-400 block text-[10px]">고객 요청사항</span>
                  <p className="mt-0.5 text-slate-700 dark:text-slate-300 font-medium bg-amber-50/50 p-2 rounded dark:bg-slate-800">
                    {selectedResForDetail.customerRequest}
                  </p>
                </div>
              )}

              {selectedResForDetail.memo && (
                <div>
                  <span className="text-slate-400 block text-[10px]">전달 메모 및 사유</span>
                  <p className="mt-0.5 text-slate-700 dark:text-slate-300 font-medium bg-slate-50 p-2 rounded dark:bg-slate-800">
                    {selectedResForDetail.memo}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedResForDetail(null)}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white dark:bg-amber-500 dark:text-slate-950"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
