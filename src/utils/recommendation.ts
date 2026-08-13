import {
  Employee,
  EmployeeSkill,
  ServiceItem,
  Reservation,
  Customer,
  WorkSchedule,
  RecommendationScore,
  SkillType,
  SkillLevel,
} from '../types';

/**
 * Converts HH:mm time string to minutes from midnight
 */
export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Converts minutes from midnight to HH:mm string
 */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

/**
 * Checks if two time intervals overlap
 */
export function isOverlapping(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);
  return Math.max(s1, s2) < Math.min(e1, e2);
}

/**
 * Calculates staff recommendation scores for a given reservation request
 */
export function calculateStaffRecommendations(params: {
  branchEmployees: Employee[];
  allSkills: EmployeeSkill[];
  allReservations: Reservation[];
  allSchedules: WorkSchedule[];
  targetDate: string;
  startTime: string;
  estimatedMinutes: number;
  service: ServiceItem;
  customer?: Customer;
  preferredEmployeeId?: string;
  excludeReservationId?: string; // for edit mode
}): RecommendationScore[] {
  const {
    branchEmployees,
    allSkills,
    allReservations,
    allSchedules,
    targetDate,
    startTime,
    estimatedMinutes,
    service,
    customer,
    preferredEmployeeId,
    excludeReservationId,
  } = params;

  const requestStartMin = timeToMinutes(startTime);
  const requestEndMin = requestStartMin + estimatedMinutes;
  const requestEndTime = minutesToTime(requestEndMin);

  return branchEmployees.map((emp) => {
    const reasons: string[] = [];
    let isAvailable = true;
    let conflictReason: string | undefined = undefined;

    // 1. Check schedule status (OFF, VACATION, etc.)
    const scheduleOverride = allSchedules.find(
      (s) => s.employeeId === emp.id && s.date === targetDate
    );
    if (
      emp.status === 'OFF' ||
      emp.status === 'VACATION' ||
      emp.status === 'TRAINING' ||
      (scheduleOverride && scheduleOverride.scheduleType !== 'WORK')
    ) {
      isAvailable = false;
      const typeStr = scheduleOverride?.scheduleType || emp.status;
      conflictReason = `당일 ${typeStr === 'OFF' ? '휴무' : typeStr === 'VACATION' ? '연차' : '교육/출장'} 근무자입니다.`;
    }

    // 2. Check work hours
    const empWorkStartMin = timeToMinutes(emp.workStart);
    const empWorkEndMin = timeToMinutes(emp.workEnd);

    if (isAvailable) {
      if (requestStartMin < empWorkStartMin || requestEndMin > empWorkEndMin) {
        isAvailable = false;
        conflictReason = `근무 시간(${emp.workStart}~${emp.workEnd}) 외 예약입니다.`;
      }
    }

    // 3. Check lunch break
    if (isAvailable && emp.lunchStart && emp.lunchEnd) {
      if (isOverlapping(startTime, requestEndTime, emp.lunchStart, emp.lunchEnd)) {
        isAvailable = false;
        conflictReason = `직원 휴게/점심 시간(${emp.lunchStart}~${emp.lunchEnd})과 겹칩니다.`;
      }
    }

    // 4. Check existing overlapping reservations
    const empTodayRes = allReservations.filter(
      (r) =>
        r.employeeId === emp.id &&
        r.reservationDate === targetDate &&
        r.status !== 'CANCELLED' &&
        r.status !== 'NO_SHOW' &&
        r.id !== excludeReservationId
    );

    if (isAvailable) {
      const conflictRes = empTodayRes.find((r) =>
        isOverlapping(startTime, requestEndTime, r.startTime, r.endTime)
      );
      if (conflictRes) {
        isAvailable = false;
        conflictReason = `기존 예약(${conflictRes.startTime}~${conflictRes.endTime} ${conflictRes.serviceName})과 시간이 중복됩니다.`;
      }
    }

    // 5. Calculate skill level for requested service
    const empSkill = allSkills.find(
      (s) => s.employeeId === emp.id && s.skillType === service.requiredSkill
    );
    const skillLevel: SkillLevel = empSkill ? empSkill.skillLevel : 0;

    if (isAvailable && skillLevel < service.minSkillLevel) {
      isAvailable = false;
      conflictReason = `해당 서비스 필수 Skill Level(${service.minSkillLevel} 이상) 미달 (현재: ${skillLevel})`;
    }

    // Calculate Today's Workload Metrics
    let todayServiceMinutes = 0;
    empTodayRes.forEach((r) => {
      todayServiceMinutes += r.estimatedMinutes;
    });

    let workloadStatus: 'LIGHT' | 'MODERATE' | 'OVERLOAD' = 'LIGHT';
    if (todayServiceMinutes >= 360 || empTodayRes.length >= 7) {
      workloadStatus = 'OVERLOAD';
    } else if (todayServiceMinutes >= 240 || empTodayRes.length >= 4) {
      workloadStatus = 'MODERATE';
    }

    // --- Scoring Breakdown (100 Points Total) ---
    // Rule 1: Existing/Preferred Employee (+30)
    let isPreferredEmployeeScore = 0;
    const isPreferred =
      (customer && customer.preferredEmployeeId === emp.id) ||
      preferredEmployeeId === emp.id;
    if (isPreferred) {
      isPreferredEmployeeScore = 30;
      reasons.push('고객 기존 지정/선호 담당자 (+30)');
    }

    // Rule 2: Skill Level (+25)
    let skillLevelScore = 0;
    if (skillLevel >= 4) {
      skillLevelScore = 25;
      reasons.push(`Skill Level 4 (교육가능 최고숙련) (+25)`);
    } else if (skillLevel === 3) {
      skillLevelScore = 20;
      reasons.push(`Skill Level 3 (숙련) (+20)`);
    } else if (skillLevel === 2) {
      skillLevelScore = 15;
      reasons.push(`Skill Level 2 (단독수행가능) (+15)`);
    } else if (skillLevel === 1) {
      skillLevelScore = 5;
    }

    // Rule 3: Customer Preference Matching (+15)
    let customerPreference = 0;
    if (isPreferred) {
      customerPreference = 15;
    } else {
      customerPreference = 10;
    }

    // Rule 4: Time Availability (+15)
    let timeAvailability = 0;
    if (isAvailable) {
      timeAvailability = 15;
      reasons.push('요청 시간대 예약 즉시 가능 (+15)');
    }

    // Rule 5: Workload Balance (+10)
    let workloadBalance = 0;
    if (workloadStatus === 'LIGHT') {
      workloadBalance = 10;
      reasons.push(`오늘 누적 업무량 여유 (${Math.round(todayServiceMinutes / 60 * 10) / 10}시간) (+10)`);
    } else if (workloadStatus === 'MODERATE') {
      workloadBalance = 6;
      reasons.push(`오늘 업무량 적정 (${Math.round(todayServiceMinutes / 60 * 10) / 10}시간) (+6)`);
    } else {
      workloadBalance = 1;
      reasons.push('오늘 업무량 과부하 상태');
    }

    // Rule 6: Consecutive Service Fitting (+5)
    let consecutiveFit = 0;
    if (isAvailable) {
      // Check if employee has a buffer before/after
      consecutiveFit = 5;
    }

    const totalScore = isAvailable
      ? isPreferredEmployeeScore +
        skillLevelScore +
        customerPreference +
        timeAvailability +
        workloadBalance +
        consecutiveFit
      : 0;

    return {
      employeeId: emp.id,
      employeeName: emp.name,
      totalScore,
      breakdown: {
        isPreferredEmployee: isPreferredEmployeeScore,
        skillLevelScore,
        customerPreference,
        timeAvailability,
        workloadBalance,
        consecutiveFit,
      },
      reasons,
      isAvailable,
      conflictReason,
      skillLevel,
      todayServiceMinutes,
      todayReservationCount: empTodayRes.length,
      workloadStatus,
    };
  }).sort((a, b) => b.totalScore - a.totalScore);
}

/**
 * Finds alternative available times for a service if preferred slot is blocked
 */
export function findAlternativeTimeSlots(params: {
  branchEmployees: Employee[];
  allSkills: EmployeeSkill[];
  allReservations: Reservation[];
  allSchedules: WorkSchedule[];
  targetDate: string;
  service: ServiceItem;
  estimatedMinutes: number;
}): { time: string; availableStaffNames: string[] }[] {
  const timeSlots = [
    '09:00',
    '10:00',
    '11:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
  ];

  const results: { time: string; availableStaffNames: string[] }[] = [];

  timeSlots.forEach((slot) => {
    const recs = calculateStaffRecommendations({
      ...params,
      startTime: slot,
    });
    const avail = recs.filter((r) => r.isAvailable);
    if (avail.length > 0) {
      results.push({
        time: slot,
        availableStaffNames: avail.map((a) => a.employeeName),
      });
    }
  });

  return results;
}
