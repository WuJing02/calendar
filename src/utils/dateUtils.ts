import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  addWeeks, 
  addMonths,
  subDays,
  subWeeks,
  subMonths,
  isToday,
  startOfDay,
  endOfDay,
  addMinutes,
  differenceInMinutes
} from 'date-fns';
import { zhCN } from 'date-fns/locale';

// 获取月视图的所有日期
export function getMonthViewDates(date: Date, firstDayOfWeek: 0 | 1 = 1): Date[] {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: firstDayOfWeek });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: firstDayOfWeek });
  
  return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
}

// 获取周视图的所有日期
export function getWeekViewDates(date: Date, firstDayOfWeek: 0 | 1 = 1): Date[] {
  const weekStart = startOfWeek(date, { weekStartsOn: firstDayOfWeek });
  const weekEnd = endOfWeek(date, { weekStartsOn: firstDayOfWeek });
  
  return eachDayOfInterval({ start: weekStart, end: weekEnd });
}

// 格式化日期
export function formatDate(date: Date, formatStr: string): string {
  return format(date, formatStr, { locale: zhCN });
}

// 检查日期是否在当前月
export function isInCurrentMonth(date: Date, currentMonth: Date): boolean {
  return isSameMonth(date, currentMonth);
}

// 检查是否是今天
export function isDateToday(date: Date): boolean {
  return isToday(date);
}

// 检查两个日期是否相同
export function isSameDateDay(date1: Date, date2: Date): boolean {
  return isSameDay(date1, date2);
}

// 导航日期
export function navigateDate(date: Date, direction: 'prev' | 'next', viewType: 'month' | 'week' | 'day'): Date {
  switch (viewType) {
    case 'month':
      return direction === 'next' ? addMonths(date, 1) : subMonths(date, 1);
    case 'week':
      return direction === 'next' ? addWeeks(date, 1) : subWeeks(date, 1);
    case 'day':
      return direction === 'next' ? addDays(date, 1) : subDays(date, 1);
    default:
      return date;
  }
}

// 获取日期范围的开始和结束时间
export function getDayRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfDay(date),
    end: endOfDay(date)
  };
}

// 计算提醒时间
export function calculateReminderTime(eventStart: Date, minutesBefore: number): Date {
  return addMinutes(eventStart, -minutesBefore);
}

// 检查事件是否需要提醒
export function shouldRemind(event: { startDate: Date; reminder?: { enabled: boolean; minutes: number } }): boolean {
  if (!event.reminder?.enabled) return false;
  
  const now = new Date();
  const reminderTime = calculateReminderTime(event.startDate, event.reminder.minutes);
  const timeDiff = differenceInMinutes(now, reminderTime);
  
  // 在提醒时间前后1分钟内都算需要提醒
  return timeDiff >= 0 && timeDiff <= 1;
}

// 生成时间选项
export function generateTimeOptions(format24h: boolean = true): string[] {
  const options: string[] = [];
  
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      if (format24h) {
        options.push(`${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`);
      } else {
        const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const ampm = hour < 12 ? 'AM' : 'PM';
        options.push(`${hour12}:${minute.toString().padStart(2, '0')} ${ampm}`);
      }
    }
  }
  
  return options;
}

// 解析时间字符串
export function parseTimeString(timeStr: string, baseDate: Date): Date {
  const date = new Date(baseDate);
  
  if (timeStr.includes('AM') || timeStr.includes('PM')) {
    // 12小时制
    const [time, ampm] = timeStr.split(' ');
    const [hour, minute] = time.split(':').map(Number);
    let hour24 = hour;
    
    if (ampm === 'PM' && hour !== 12) {
      hour24 += 12;
    } else if (ampm === 'AM' && hour === 12) {
      hour24 = 0;
    }
    
    date.setHours(hour24, minute, 0, 0);
  } else {
    // 24小时制
    const [hour, minute] = timeStr.split(':').map(Number);
    date.setHours(hour, minute, 0, 0);
  }
  
  return date;
}