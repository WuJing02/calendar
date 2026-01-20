// 日程事件类型
export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  allDay: boolean;
  reminder?: {
    enabled: boolean;
    minutes: number; // 提前多少分钟提醒
  };
  category?: string;
  color?: string;
  location?: string;
  recurrence?: {
    type: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number;
    endDate?: Date;
  };
}

// 视图类型
export type ViewType = 'month' | 'week' | 'day';

// 日历配置
export interface CalendarConfig {
  firstDayOfWeek: 0 | 1; // 0: 周日开始, 1: 周一开始
  showLunar: boolean;
  showWeekNumbers: boolean;
  defaultView: ViewType;
  timeFormat: '12h' | '24h';
}

// 提醒设置
export interface ReminderSettings {
  enabled: boolean;
  sound: boolean;
  notification: boolean;
  defaultMinutes: number;
}