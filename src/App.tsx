/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar, MenuTab } from './components/Sidebar';
import { NewReservationModal } from './components/NewReservationModal';

// Views
import { DashboardView } from './views/DashboardView';
import { ReservationListView } from './views/ReservationListView';
import { CalendarView } from './views/CalendarView';
import { CustomerView } from './views/CustomerView';
import { StaffScheduleView } from './views/StaffScheduleView';
import { StaffManagementView } from './views/StaffManagementView';
import { SkillMatrixView } from './views/SkillMatrixView';
import { WorkScheduleView } from './views/WorkScheduleView';
import { ServiceManagementView } from './views/ServiceManagementView';
import { StaffingAnalysisView } from './views/StaffingAnalysisView';
import { BranchStatusView } from './views/BranchStatusView';
import { StatisticsView } from './views/StatisticsView';
import { SettingsView } from './views/SettingsView';
import { Customer } from './types';

function MainLayout() {
  const [activeTab, setActiveTab] = useState<MenuTab>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  // New Reservation Modal Prefill Props
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalSlotDate, setModalSlotDate] = useState<string | undefined>(undefined);
  const [modalSlotTime, setModalSlotTime] = useState<string | undefined>(undefined);
  const [modalSlotEmpId, setModalSlotEmpId] = useState<string | undefined>(undefined);

  const openNewReservationModal = () => {
    setModalSlotDate(undefined);
    setModalSlotTime(undefined);
    setModalSlotEmpId(undefined);
    setIsModalOpen(true);
  };

  const openNewReservationModalWithSlot = (
    date: string,
    time: string,
    empId?: string
  ) => {
    setModalSlotDate(date);
    setModalSlotTime(time);
    setModalSlotEmpId(empId);
    setIsModalOpen(true);
  };

  const openNewReservationModalWithCustomer = (cust: Customer) => {
    setModalSlotDate(undefined);
    setModalSlotTime(undefined);
    setModalSlotEmpId(cust.preferredEmployeeId);
    setIsModalOpen(true);
  };

  return (
    <div className="dark min-h-screen bg-[#0B0E17] text-slate-100 font-sans antialiased selection:bg-purple-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        openNewReservationModal={openNewReservationModal}
      />

      <div className="flex">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
        />

        {/* Main Content Area */}
        <main
          className={`flex-1 p-4 sm:p-6 lg:p-8 transition-all duration-300 ${
            isSidebarOpen ? 'ml-60' : 'ml-16'
          }`}
        >
          {activeTab === 'dashboard' && (
            <DashboardView
              openNewReservationModal={openNewReservationModal}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'reservations' && (
            <ReservationListView openNewReservationModal={openNewReservationModal} />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              openNewReservationModalWithSlot={openNewReservationModalWithSlot}
            />
          )}

          {activeTab === 'customers' && (
            <CustomerView
              openNewReservationModalWithCustomer={
                openNewReservationModalWithCustomer
              }
            />
          )}

          {activeTab === 'staff_schedules' && <StaffScheduleView />}

          {activeTab === 'employees' && <StaffManagementView />}

          {activeTab === 'skills' && <SkillMatrixView />}

          {activeTab === 'work_schedules' && <WorkScheduleView />}

          {activeTab === 'services' && <ServiceManagementView />}

          {activeTab === 'staffing_analysis' && <StaffingAnalysisView />}

          {activeTab === 'branch_status' && <BranchStatusView />}

          {activeTab === 'statistics' && <StatisticsView />}

          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Professional Dark Cyber Footer Bar */}
      <footer className="h-10 bg-[#0E111A] border-t border-[#1F2436] flex items-center justify-between px-6 text-[11px] text-slate-400 flex-shrink-0 z-10 relative">
        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-200">HIMO VertexGuard Branch</span>
          <span className="text-slate-700">|</span>
          <span>스마트 예약 · AI 인력 배정 · 지점 리스크 관리 시스템 v2.4.0</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-emerald-400">Security & Branch System Active</span>
        </div>
      </footer>

      {/* Smart Reservation Modal */}
      <NewReservationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialDate={modalSlotDate}
        initialTime={modalSlotTime}
        initialEmployeeId={modalSlotEmpId}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
