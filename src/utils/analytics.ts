import {
  Reservation,
  Employee,
  WorkSchedule,
  HourlyCongestion,
  StaffingAlert,
  Branch,
} from '../types';
import { timeToMinutes } from './recommendation';

export const OPERATING_HOURS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
];

/**
 * Calculates hourly congestion levels for a branch on a given date
 */
export function calculateHourlyCongestion(params: {
  branchId: string;
  targetDate: string;
  allReservations: Reservation[];
  allEmployees: Employee[];
  allSchedules: WorkSchedule[];
}): HourlyCongestion[] {
  const { branchId, targetDate, allReservations, allEmployees, allSchedules } =
    params;

  const branchEmployees = allEmployees.filter((e) => e.branchId === branchId);
  const activeBranchReservations = allReservations.filter(
    (r) =>
      r.branchId === branchId &&
      r.reservationDate === targetDate &&
      r.status !== 'CANCELLED' &&
      r.status !== 'NO_SHOW'
  );

  return OPERATING_HOURS.map((hourStr) => {
    const hourStartMin = timeToMinutes(hourStr);
    const hourEndMin = hourStartMin + 60;

    // Count staff active/working during this hour slot
    const workingStaff = branchEmployees.filter((emp) => {
      // check schedule override
      const sch = allSchedules.find(
        (s) => s.employeeId === emp.id && s.date === targetDate
      );
      if (
        emp.status === 'OFF' ||
        emp.status === 'VACATION' ||
        emp.status === 'TRAINING' ||
        (sch && sch.scheduleType !== 'WORK')
      ) {
        return false;
      }

      // Check lunch
      if (emp.lunchStart && emp.lunchEnd) {
        const lStart = timeToMinutes(emp.lunchStart);
        const lEnd = timeToMinutes(emp.lunchEnd);
        if (hourStartMin >= lStart && hourStartMin < lEnd) {
          return false;
        }
      }

      // Check work hours
      const wStart = timeToMinutes(emp.workStart);
      const wEnd = timeToMinutes(emp.workEnd);
      return hourStartMin >= wStart && hourStartMin < wEnd;
    });

    const workingStaffCount = workingStaff.length;

    // Sum overlapping reservations for this hour
    const hourReservations = activeBranchReservations.filter((r) => {
      const rStart = timeToMinutes(r.startTime);
      const rEnd = timeToMinutes(r.endTime);
      return Math.max(rStart, hourStartMin) < Math.min(rEnd, hourEndMin);
    });

    let totalMinutesInHour = 0;
    hourReservations.forEach((r) => {
      const rStart = timeToMinutes(r.startTime);
      const rEnd = timeToMinutes(r.endTime);
      const overlapMinutes =
        Math.min(rEnd, hourEndMin) - Math.max(rStart, hourStartMin);
      totalMinutesInHour += overlapMinutes;
    });

    // 1 staff can handle ~60 minutes of service per hour max
    const maxCapacityMinutes = Math.max(1, workingStaffCount * 60);
    const loadRatio = totalMinutesInHour / maxCapacityMinutes;

    let congestionLevel: 'SPACIOUS' | 'MODERATE' | 'CONGESTED' = 'SPACIOUS';
    let deficitCount = 0;

    if (loadRatio > 0.85 || hourReservations.length > workingStaffCount) {
      congestionLevel = 'CONGESTED';
      deficitCount = Math.max(
        1,
        Math.ceil((totalMinutesInHour - maxCapacityMinutes) / 60)
      );
    } else if (loadRatio > 0.55) {
      congestionLevel = 'MODERATE';
    } else {
      congestionLevel = 'SPACIOUS';
    }

    return {
      hour: hourStr,
      reservationCount: hourReservations.length,
      totalMinutes: totalMinutesInHour,
      workingStaffCount,
      capacityCount: workingStaffCount,
      congestionLevel,
      deficitCount,
    };
  });
}

/**
 * Generates staffing alerts for peak deficit hours
 */
export function generateStaffingAlerts(params: {
  branchId: string;
  targetDate: string;
  hourlyData: HourlyCongestion[];
}): StaffingAlert[] {
  const { branchId, targetDate, hourlyData } = params;

  const congestedSlots = hourlyData.filter(
    (h) => h.congestionLevel === 'CONGESTED' || h.deficitCount > 0
  );

  if (congestedSlots.length === 0) return [];

  // Group consecutive congested hours e.g., 15:00 & 16:00 -> 15:00~17:00
  const startHour = congestedSlots[0].hour;
  const endHourMin =
    timeToMinutes(congestedSlots[congestedSlots.length - 1].hour) + 60;
  const endHour = `${Math.floor(endHourMin / 60)
    .toString()
    .padStart(2, '0')}:${(endHourMin % 60).toString().padStart(2, '0')}`;

  const timeRange = `${startHour}~${endHour}`;

  const totalExpectedCustomers = congestedSlots.reduce(
    (acc, c) => acc + c.reservationCount,
    0
  );
  const totalCapacity = congestedSlots.reduce(
    (acc, c) => acc + c.workingStaffCount,
    0
  );
  const maxDeficit = Math.max(...congestedSlots.map((c) => c.deficitCount));

  return [
    {
      id: `alert-${branchId}-${targetDate}`,
      branchId,
      date: targetDate,
      timeRange,
      expectedCustomers: totalExpectedCustomers,
      currentCapacity: totalCapacity,
      deficitCount: maxDeficit,
      recommendations: [
        `휴무/연차 직원 ${maxDeficit}명 추가 지원배치 검토`,
        `여유 시간대(13:00~14:00)로 신규 예약 분산 유도`,
        `해당 시간대 웹예약 수용인원 슬롯 일시 조정`,
      ],
      severity: maxDeficit >= 2 ? 'CRITICAL' : 'WARNING',
    },
  ];
}

/**
 * Calculates branch and overall KPIs
 */
export function calculateBranchKPIs(params: {
  branchId: string;
  targetDate: string;
  allReservations: Reservation[];
  allEmployees: Employee[];
  allSchedules: WorkSchedule[];
}) {
  const { branchId, targetDate, allReservations, allEmployees, allSchedules } =
    params;

  const isAll = branchId === 'ALL';

  const filterRes = allReservations.filter((r) => {
    const matchBranch = isAll || r.branchId === branchId;
    return matchBranch && r.reservationDate === targetDate;
  });

  const filterEmp = allEmployees.filter((e) => isAll || e.branchId === branchId);

  const todayTotalCount = filterRes.length;
  const completedCount = filterRes.filter((r) => r.status === 'COMPLETED').length;
  const inServiceCount = filterRes.filter((r) => r.status === 'IN_SERVICE').length;
  const newCustomerCount = filterRes.filter((r) => r.isNewCustomer).length;
  const cancelledCount = filterRes.filter((r) => r.status === 'CANCELLED').length;
  const noShowCount = filterRes.filter((r) => r.status === 'NO_SHOW').length;

  // Active working staff
  const workingStaffList = filterEmp.filter((emp) => {
    const sch = allSchedules.find(
      (s) => s.employeeId === emp.id && s.date === targetDate
    );
    return (
      emp.status === 'ACTIVE' &&
      (!sch || sch.scheduleType === 'WORK')
    );
  });

  const workingStaffCount = workingStaffList.length;

  // Utilization Rate calculation
  let totalReservedMinutes = 0;
  filterRes
    .filter((r) => r.status !== 'CANCELLED' && r.status !== 'NO_SHOW')
    .forEach((r) => {
      totalReservedMinutes += r.estimatedMinutes;
    });

  const totalCapacityMinutes = workingStaffCount * 420; // 7 working hours excluding lunch
  const utilizationRate =
    totalCapacityMinutes > 0
      ? Math.min(100, Math.round((totalReservedMinutes / totalCapacityMinutes) * 100))
      : 0;

  return {
    todayTotalCount,
    completedCount,
    inServiceCount,
    newCustomerCount,
    cancelledCount,
    noShowCount,
    workingStaffCount,
    totalStaffCount: filterEmp.length,
    utilizationRate,
    totalReservedMinutes,
  };
}
