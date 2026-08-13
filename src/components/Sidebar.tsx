import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  CalendarCheck2,
  Users,
  UserCheck,
  UserCog,
  GraduationCap,
  Clock,
  Scissors,
  BarChart3,
  Building2,
  PieChart,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export type MenuTab =
  | 'dashboard'
  | 'reservations'
  | 'calendar'
  | 'customers'
  | 'staff_schedules'
  | 'employees'
  | 'skills'
  | 'work_schedules'
  | 'services'
  | 'staffing_analysis'
  | 'branch_status'
  | 'statistics'
  | 'settings';

interface SidebarProps {
  activeTab: MenuTab;
  setActiveTab: (tab: MenuTab) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

interface MenuItem {
  id: MenuTab;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
}) => {
  const menuSections: { category: string; items: MenuItem[] }[] = [
    {
      category: 'General',
      items: [
        {
          id: 'dashboard',
          label: '대시보드',
          icon: <LayoutDashboard className="h-4 w-4" />,
        },
        {
          id: 'branch_status',
          label: '지점 현황',
          icon: <Building2 className="h-4 w-4" />,
        },
      ],
    },
    {
      category: 'Operations',
      items: [
        {
          id: 'reservations',
          label: '예약 관리',
          icon: <CalendarCheck2 className="h-4 w-4" />,
        },
        {
          id: 'calendar',
          label: '예약 캘린더',
          icon: <CalendarDays className="h-4 w-4" />,
        },
        {
          id: 'customers',
          label: '고객 관리',
          icon: <Users className="h-4 w-4" />,
        },
      ],
    },
    {
      category: 'Staff & Shift',
      items: [
        {
          id: 'staff_schedules',
          label: '직원 일정',
          icon: <UserCheck className="h-4 w-4" />,
        },
        {
          id: 'employees',
          label: '직원 관리',
          icon: <UserCog className="h-4 w-4" />,
        },
        {
          id: 'skills',
          label: 'Skill 관리',
          icon: <GraduationCap className="h-4 w-4" />,
        },
        {
          id: 'work_schedules',
          label: '근무/휴무 관리',
          icon: <Clock className="h-4 w-4" />,
        },
      ],
    },
    {
      category: 'Reports & Config',
      items: [
        {
          id: 'services',
          label: '서비스 관리',
          icon: <Scissors className="h-4 w-4" />,
        },
        {
          id: 'staffing_analysis',
          label: '인력 분석',
          icon: <BarChart3 className="h-4 w-4" />,
          badge: 'AI',
        },
        {
          id: 'statistics',
          label: '통계',
          icon: <PieChart className="h-4 w-4" />,
        },
        {
          id: 'settings',
          label: '설정',
          icon: <Settings className="h-4 w-4" />,
        },
      ],
    },
  ];

  return (
    <aside
      className={`fixed left-0 top-16 z-20 h-[calc(100vh-4rem)] border-r border-[#1F2436] bg-[#0E111A] text-slate-300 transition-all duration-300 flex flex-col justify-between overflow-y-auto custom-scrollbar ${
        isOpen ? 'w-60' : 'w-16'
      }`}
    >
      <div className="py-3">
        <nav className="space-y-4 px-2">
          {menuSections.map((section) => (
            <div key={section.category} className="space-y-1">
              {isOpen && (
                <div className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                  {section.category}
                </div>
              )}
              {section.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    id={`menu-${item.id}`}
                    className={`group flex w-full items-center rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-[#8B5CF6] text-white font-bold shadow-lg shadow-purple-600/30'
                        : 'text-slate-400 hover:bg-[#181B2A] hover:text-white'
                    }`}
                    title={item.label}
                  >
                    <div
                      className={`flex h-5 w-5 items-center justify-center transition-colors ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-purple-300'
                      }`}
                    >
                      {item.icon}
                    </div>

                    {isOpen && (
                      <span className="ml-3 truncate flex-1 text-left">
                        {item.label}
                      </span>
                    )}

                    {isOpen && item.badge && (
                      <span className="ml-auto rounded-full bg-purple-500/20 px-2 py-0.5 text-[9px] font-extrabold text-purple-300 border border-purple-500/30">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Upgrade Promo Banner & Toggle */}
      <div className="p-2 space-y-2 border-t border-[#1F2436]/80 bg-[#0E111A]">
        {isOpen && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-950/50 via-[#161926] to-[#0E111A] p-3.5 border border-purple-500/20 shadow-md">
            <div className="flex items-center gap-2 mb-1">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-600/30 text-purple-300 border border-purple-500/40">
                <BarChart3 className="h-4 w-4" />
              </div>
              <span className="text-[11px] font-bold text-white">Vertex Intelligence</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight mt-1">
              AI 인력 예측 & 리스크 자동 알림 기능 활성화 중
            </p>
            <button
              onClick={() => setActiveTab('staffing_analysis')}
              className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-xl bg-purple-600 py-1.5 text-[11px] font-bold text-white shadow-sm hover:bg-purple-500 transition"
            >
              <span>분석 리포트 보기</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex w-full items-center justify-center rounded-xl p-2 text-slate-400 hover:bg-[#181B2A] hover:text-slate-200 transition"
        >
          {isOpen ? (
            <div className="flex items-center gap-2 text-xs font-medium">
              <ChevronLeft className="h-4 w-4 text-purple-400" />
              <span>사이드바 접기</span>
            </div>
          ) : (
            <ChevronRight className="h-4 w-4 text-purple-400" />
          )}
        </button>
      </div>
    </aside>
  );
};
