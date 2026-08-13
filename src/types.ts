export type Role = 'customer' | 'staff' | 'branch_manager' | 'hq_admin';

export type ReservationStatus = 
  | 'RECEPTION'    // 예약접수
  | 'CONFIRMED'    // 예약확정
  | 'WAITING'      // 방문대기
  | 'IN_SERVICE'   // 서비스중
  | 'COMPLETED'    // 서비스완료
  | 'CANCELLED'    // 취소
  | 'NO_SHOW';     // No-show

export type ScheduleType = 
  | 'WORK'          // 근무
  | 'OFF'           // 휴무
  | 'VACATION'      // 연차
  | 'TRAINING'      // 교육
  | 'BUSINESS_TRIP';// 출장

export type SkillType = 
  | 'CONSULTING'        // 고객 상담
  | 'CUSTOM_WIG'        // 맞춤가발 상담
  | 'FITTING'           // 피팅
  | 'CUT'               // 커트
  | 'STYLING'           // 스타일링
  | 'PRODUCT_CARE'      // 제품 관리
  | 'AFTER_SERVICE'     // A/S
  | 'SALES';            // 상품 판매

// Skill Level: 0 = 수행 불가, 1 = 보조 가능, 2 = 단독 수행 가능, 3 = 숙련, 4 = 교육 가능
export type SkillLevel = 0 | 1 | 2 | 3 | 4;

export interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  managerName: string;
}

export interface Employee {
  id: string;
  branchId: string;
  name: string;
  jobTitle: string;
  phone: string;
  email: string;
  avatar?: string;
  workStart: string; // "09:00"
  workEnd: string;   // "18:00"
  lunchStart?: string; // "12:00"
  lunchEnd?: string;   // "13:00"
  status: 'ACTIVE' | 'OFF' | 'VACATION' | 'TRAINING';
  maxDailyMinutes: number; // e.g. 480
}

export interface EmployeeSkill {
  employeeId: string;
  skillType: SkillType;
  skillLevel: SkillLevel;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  defaultMinutes: number;
  requiredSkill: SkillType;
  minSkillLevel: SkillLevel;
  price: number;
  description: string;
  iconName: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  branchId: string;
  preferredEmployeeId?: string;
  isNew: boolean; // 신규 vs 기존
  firstVisitDate: string;
  lastVisitDate: string;
  totalVisits: number;
  recentService?: string;
  avgVisitIntervalDays: number; // 평균 방문주기 (일)
  nextExpectedVisitDate?: string;
  notes?: string;
  specialRequests?: string;
}

export interface Reservation {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  isNewCustomer: boolean;
  branchId: string;
  serviceId: string;
  serviceName: string;
  employeeId: string;
  employeeName: string;
  reservationDate: string; // YYYY-MM-DD
  startTime: string;       // HH:mm e.g. "15:00"
  endTime: string;         // HH:mm e.g. "16:00"
  estimatedMinutes: number;
  status: ReservationStatus;
  visitPurpose: string;
  customerRequest?: string;
  memo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkSchedule {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  scheduleType: ScheduleType;
  note?: string;
}

export interface RecommendationScore {
  employeeId: string;
  employeeName: string;
  totalScore: number;
  breakdown: {
    isPreferredEmployee: number; // +30
    skillLevelScore: number;      // +25
    customerPreference: number;   // +15
    timeAvailability: number;     // +15
    workloadBalance: number;      // +10
    consecutiveFit: number;       // +5
  };
  reasons: string[];
  isAvailable: boolean;
  conflictReason?: string;
  skillLevel: SkillLevel;
  todayServiceMinutes: number;
  todayReservationCount: number;
  workloadStatus: 'LIGHT' | 'MODERATE' | 'OVERLOAD';
}

export interface HourlyCongestion {
  hour: string; // "09:00", "10:00", etc.
  reservationCount: number;
  totalMinutes: number;
  workingStaffCount: number;
  capacityCount: number; // e.g. workingStaffCount * 1.5
  congestionLevel: 'SPACIOUS' | 'MODERATE' | 'CONGESTED'; // 초록, 노랑, 빨강
  deficitCount: number; // 부족 인원 (0이면 부족 없음)
}

export interface StaffingAlert {
  id: string;
  branchId: string;
  date: string;
  timeRange: string;
  expectedCustomers: number;
  currentCapacity: number;
  deficitCount: number;
  recommendations: string[];
  severity: 'WARNING' | 'CRITICAL';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'ALERT' | 'RESERVATION' | 'STAFF' | 'SYSTEM';
}
