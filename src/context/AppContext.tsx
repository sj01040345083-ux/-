import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Branch,
  Employee,
  EmployeeSkill,
  ServiceItem,
  Customer,
  Reservation,
  WorkSchedule,
  Role,
  ReservationStatus,
  SkillLevel,
  SkillType,
  NotificationItem,
} from '../types';
import {
  INITIAL_BRANCHES,
  INITIAL_SERVICES,
  INITIAL_EMPLOYEES,
  INITIAL_SKILLS,
  INITIAL_CUSTOMERS,
  INITIAL_RESERVATIONS,
  INITIAL_SCHEDULES,
} from '../mockData';

interface AppContextType {
  selectedBranchId: string;
  setSelectedBranchId: (id: string) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  activeRole: Role;
  setActiveRole: (role: Role) => void;
  currentUserEmployeeId: string;
  setCurrentUserEmployeeId: (empId: string) => void;

  branches: Branch[];
  services: ServiceItem[];
  employees: Employee[];
  skills: EmployeeSkill[];
  customers: Customer[];
  reservations: Reservation[];
  schedules: WorkSchedule[];
  notifications: NotificationItem[];

  // CRUD Actions
  addReservation: (resData: Omit<Reservation, 'id' | 'createdAt' | 'updatedAt'>) => Reservation;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  updateReservation: (id: string, updates: Partial<Reservation>) => void;
  cancelReservation: (id: string, reason?: string) => void;

  addCustomer: (custData: Omit<Customer, 'id' | 'firstVisitDate' | 'lastVisitDate' | 'totalVisits'>) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;

  updateEmployeeSkill: (employeeId: string, skillType: SkillType, level: SkillLevel) => void;
  updateEmployeeStatus: (employeeId: string, status: Employee['status']) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;

  addSchedule: (schData: Omit<WorkSchedule, 'id'>) => void;
  updateServiceDuration: (serviceId: string, defaultMinutes: number) => void;
  markNotificationAsRead: (id: string) => void;
  resetToDemoData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'himo_smart_branch_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const TODAY = new Date().toISOString().split('T')[0];

  const [selectedBranchId, setSelectedBranchId] = useState<string>('branch-gn');
  const [selectedDate, setSelectedDate] = useState<string>(TODAY);
  const [activeRole, setActiveRole] = useState<Role>('branch_manager');
  const [currentUserEmployeeId, setCurrentUserEmployeeId] = useState<string>('emp-gn-01');

  const [branches, setBranches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [skills, setSkills] = useState<EmployeeSkill[]>(INITIAL_SKILLS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS);
  const [schedules, setSchedules] = useState<WorkSchedule[]>(INITIAL_SCHEDULES);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-1',
      title: '15:00~17:00 인력부족 경고',
      message: '강남점 15시 피크시간대 예상 고객 대비 처리 가능 인원이 2명 부족합니다.',
      timestamp: '오늘 09:15',
      read: false,
      type: 'ALERT',
    },
    {
      id: 'notif-2',
      title: '신규 가발 상담 예약 접수',
      message: '이정재 고객님 (11:00 신규상담) 예약이 확정되었습니다.',
      timestamp: '오늘 09:00',
      read: false,
      type: 'RESERVATION',
    },
  ]);

  // Save/Load Local Storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.branches) setBranches(parsed.branches);
        if (parsed.services) setServices(parsed.services);
        if (parsed.employees) setEmployees(parsed.employees);
        if (parsed.skills) setSkills(parsed.skills);
        if (parsed.customers) setCustomers(parsed.customers);
        if (parsed.reservations) setReservations(parsed.reservations);
        if (parsed.schedules) setSchedules(parsed.schedules);
      }
    } catch (err) {
      console.error('Failed to load local storage state:', err);
    }
  }, []);

  const saveToStorage = (updatedState: Record<string, any>) => {
    try {
      const existing = localStorage.getItem(LOCAL_STORAGE_KEY);
      const parsed = existing ? JSON.parse(existing) : {};
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({ ...parsed, ...updatedState })
      );
    } catch (err) {
      console.error('Failed to save state:', err);
    }
  };

  // Actions
  const addReservation = (
    resData: Omit<Reservation, 'id' | 'createdAt' | 'updatedAt'>
  ): Reservation => {
    const newId = `res-${Date.now()}`;
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newReservation: Reservation = {
      ...resData,
      id: newId,
      createdAt: nowStr,
      updatedAt: nowStr,
    };

    setReservations((prev) => {
      const updated = [newReservation, ...prev];
      saveToStorage({ reservations: updated });
      return updated;
    });

    // Add notification
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: '신규 예약 등록 완료',
        message: `${newReservation.customerName} 고객님 (${newReservation.serviceName} ${newReservation.startTime})이 ${newReservation.employeeName} 직원에게 등록되었습니다.`,
        timestamp: '방금 전',
        read: false,
        type: 'RESERVATION',
      },
      ...prev,
    ]);

    return newReservation;
  };

  const updateReservationStatus = (id: string, status: ReservationStatus) => {
    setReservations((prev) => {
      const updated = prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
            }
          : r
      );
      saveToStorage({ reservations: updated });
      return updated;
    });
  };

  const updateReservation = (id: string, updates: Partial<Reservation>) => {
    setReservations((prev) => {
      const updated = prev.map((r) =>
        r.id === id
          ? {
              ...r,
              ...updates,
              updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
            }
          : r
      );
      saveToStorage({ reservations: updated });
      return updated;
    });
  };

  const cancelReservation = (id: string, reason?: string) => {
    updateReservationStatus(id, 'CANCELLED');
    if (reason) {
      updateReservation(id, { memo: `취소 사유: ${reason}` });
    }
  };

  const addCustomer = (
    custData: Omit<
      Customer,
      'id' | 'firstVisitDate' | 'lastVisitDate' | 'totalVisits'
    >
  ): Customer => {
    const newId = `cust-${Date.now()}`;
    const newCust: Customer = {
      ...custData,
      id: newId,
      firstVisitDate: TODAY,
      lastVisitDate: TODAY,
      totalVisits: 1,
    };

    setCustomers((prev) => {
      const updated = [newCust, ...prev];
      saveToStorage({ customers: updated });
      return updated;
    });

    return newCust;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) => {
      const updated = prev.map((c) => (c.id === id ? { ...c, ...updates } : c));
      saveToStorage({ customers: updated });
      return updated;
    });
  };

  const updateEmployeeSkill = (
    employeeId: string,
    skillType: SkillType,
    level: SkillLevel
  ) => {
    setSkills((prev) => {
      const existingIdx = prev.findIndex(
        (s) => s.employeeId === employeeId && s.skillType === skillType
      );
      let updated: EmployeeSkill[];
      if (existingIdx >= 0) {
        updated = [...prev];
        updated[existingIdx] = { employeeId, skillType, skillLevel: level };
      } else {
        updated = [...prev, { employeeId, skillType, skillLevel: level }];
      }
      saveToStorage({ skills: updated });
      return updated;
    });
  };

  const updateEmployeeStatus = (
    employeeId: string,
    status: Employee['status']
  ) => {
    setEmployees((prev) => {
      const updated = prev.map((e) => (e.id === employeeId ? { ...e, status } : e));
      saveToStorage({ employees: updated });
      return updated;
    });
  };

  const updateEmployee = (id: string, updates: Partial<Employee>) => {
    setEmployees((prev) => {
      const updated = prev.map((e) => (e.id === id ? { ...e, ...updates } : e));
      saveToStorage({ employees: updated });
      return updated;
    });
  };

  const addSchedule = (schData: Omit<WorkSchedule, 'id'>) => {
    const newSch: WorkSchedule = {
      ...schData,
      id: `sch-${Date.now()}`,
    };
    setSchedules((prev) => {
      const updated = [...prev, newSch];
      saveToStorage({ schedules: updated });
      return updated;
    });
  };

  const updateServiceDuration = (serviceId: string, defaultMinutes: number) => {
    setServices((prev) => {
      const updated = prev.map((s) =>
        s.id === serviceId ? { ...s, defaultMinutes } : s
      );
      saveToStorage({ services: updated });
      return updated;
    });
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const resetToDemoData = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setBranches(INITIAL_BRANCHES);
    setServices(INITIAL_SERVICES);
    setEmployees(INITIAL_EMPLOYEES);
    setSkills(INITIAL_SKILLS);
    setCustomers(INITIAL_CUSTOMERS);
    setReservations(INITIAL_RESERVATIONS);
    setSchedules(INITIAL_SCHEDULES);
  };

  return (
    <AppContext.Provider
      value={{
        selectedBranchId,
        setSelectedBranchId,
        selectedDate,
        setSelectedDate,
        activeRole,
        setActiveRole,
        currentUserEmployeeId,
        setCurrentUserEmployeeId,
        branches,
        services,
        employees,
        skills,
        customers,
        reservations,
        schedules,
        notifications,
        addReservation,
        updateReservationStatus,
        updateReservation,
        cancelReservation,
        addCustomer,
        updateCustomer,
        updateEmployeeSkill,
        updateEmployeeStatus,
        updateEmployee,
        addSchedule,
        updateServiceDuration,
        markNotificationAsRead,
        resetToDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
