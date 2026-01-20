import { CalendarEvent } from '../types';

// 生成 iCalendar 格式的字符串
export function generateICalendar(events: CalendarEvent[]): string {
  const lines: string[] = [];
  
  // 添加日历头部
  lines.push('BEGIN:VCALENDAR');
  lines.push('VERSION:2.0');
  lines.push('PRODID:-//日历//日历 1.0//CN');
  lines.push('CALSCALE:GREGORIAN');
  lines.push('METHOD:PUBLISH');
  
  // 添加事件
  events.forEach(event => {
    lines.push('BEGIN:VEVENT');
    
    // 事件ID
    lines.push(`UID:${event.id}@calendar-app`);
    
    // 创建时间和修改时间
    const now = formatDateTimeUTC(new Date());
    lines.push(`DTSTAMP:${now}`);
    lines.push(`CREATED:${now}`);
    lines.push(`LAST-MODIFIED:${now}`);
    
    // 开始和结束时间
    if (event.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${formatDateOnly(event.startDate)}`);
      lines.push(`DTEND;VALUE=DATE:${formatDateOnly(addDays(event.endDate, 1))}`);
    } else {
      lines.push(`DTSTART:${formatDateTimeUTC(event.startDate)}`);
      lines.push(`DTEND:${formatDateTimeUTC(event.endDate)}`);
    }
    
    // 标题和描述
    lines.push(`SUMMARY:${escapeText(event.title)}`);
    if (event.description) {
      lines.push(`DESCRIPTION:${escapeText(event.description)}`);
    }
    
    // 地点
    if (event.location) {
      lines.push(`LOCATION:${escapeText(event.location)}`);
    }
    
    // 分类
    if (event.category) {
      lines.push(`CATEGORIES:${escapeText(event.category)}`);
    }
    
    // 提醒
    if (event.reminder?.enabled) {
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeText(event.title)}`);
      lines.push(`TRIGGER:-PT${event.reminder.minutes}M`);
      lines.push('END:VALARM');
    }
    
    // 重复规则
    if (event.recurrence && event.recurrence.type !== 'none') {
      const rrule = generateRRule(event.recurrence);
      if (rrule) {
        lines.push(`RRULE:${rrule}`);
      }
    }
    
    lines.push('END:VEVENT');
  });
  
  lines.push('END:VCALENDAR');
  
  return lines.join('\r\n');
}

// 解析 iCalendar 格式的字符串
export function parseICalendar(icalData: string): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const lines = icalData.split(/\r?\n/);
  
  let currentEvent: Partial<CalendarEvent> | null = null;
  let inAlarm = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (line === 'BEGIN:VEVENT') {
      currentEvent = {
        id: generateId(),
        title: '',
        startDate: new Date(),
        endDate: new Date(),
        allDay: false
      };
      inAlarm = false;
    } else if (line === 'END:VEVENT' && currentEvent) {
      if (currentEvent.title && currentEvent.startDate && currentEvent.endDate) {
        events.push(currentEvent as CalendarEvent);
      }
      currentEvent = null;
    } else if (line === 'BEGIN:VALARM') {
      inAlarm = true;
    } else if (line === 'END:VALARM') {
      inAlarm = false;
    } else if (currentEvent && !inAlarm) {
      const [property, value] = parseICalLine(line);
      
      switch (property) {
        case 'UID':
          // 保持原有ID或生成新ID
          break;
        case 'SUMMARY':
          currentEvent.title = unescapeText(value);
          break;
        case 'DESCRIPTION':
          currentEvent.description = unescapeText(value);
          break;
        case 'LOCATION':
          currentEvent.location = unescapeText(value);
          break;
        case 'CATEGORIES':
          currentEvent.category = unescapeText(value);
          break;
        case 'DTSTART':
          const startResult = parseDateTime(line);
          currentEvent.startDate = startResult.date;
          currentEvent.allDay = startResult.isAllDay;
          break;
        case 'DTEND':
          const endResult = parseDateTime(line);
          currentEvent.endDate = endResult.date;
          if (currentEvent.allDay && endResult.isAllDay) {
            // 全天事件的结束日期需要减去一天
            currentEvent.endDate = addDays(endResult.date, -1);
          }
          break;
        case 'RRULE':
          currentEvent.recurrence = parseRRule(value);
          break;
      }
    } else if (currentEvent && inAlarm) {
      const [property, value] = parseICalLine(line);
      
      if (property === 'TRIGGER') {
        const minutes = parseTrigger(value);
        if (minutes !== null) {
          currentEvent.reminder = {
            enabled: true,
            minutes
          };
        }
      }
    }
  }
  
  return events;
}

// 导出为 JSON 格式
export function exportToJSON(events: CalendarEvent[]): string {
  return JSON.stringify(events, null, 2);
}

// 从 JSON 格式导入
export function importFromJSON(jsonData: string): CalendarEvent[] {
  try {
    const data = JSON.parse(jsonData);
    
    if (!Array.isArray(data)) {
      throw new Error('JSON 数据格式不正确');
    }
    
    return data.map((item: any) => ({
      ...item,
      id: item.id || generateId(),
      startDate: new Date(item.startDate),
      endDate: new Date(item.endDate),
      recurrence: item.recurrence ? {
        ...item.recurrence,
        endDate: item.recurrence.endDate ? new Date(item.recurrence.endDate) : undefined
      } : undefined
    }));
  } catch (error) {
    throw new Error('无法解析 JSON 数据: ' + (error as Error).message);
  }
}

// 辅助函数
function formatDateTimeUTC(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function formatDateOnly(date: Date): string {
  return date.toISOString().split('T')[0].replace(/-/g, '');
}

function escapeText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r');
}

function unescapeText(text: string): string {
  return text
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\');
}

function parseICalLine(line: string): [string, string] {
  const colonIndex = line.indexOf(':');
  if (colonIndex === -1) return ['', ''];
  
  const property = line.substring(0, colonIndex).split(';')[0];
  const value = line.substring(colonIndex + 1);
  
  return [property, value];
}

function parseDateTime(line: string): { date: Date; isAllDay: boolean } {
  const isAllDay = line.includes('VALUE=DATE');
  const [, value] = parseICalLine(line);
  
  if (isAllDay) {
    // 全天事件格式: YYYYMMDD
    const year = parseInt(value.substring(0, 4));
    const month = parseInt(value.substring(4, 6)) - 1;
    const day = parseInt(value.substring(6, 8));
    return {
      date: new Date(year, month, day),
      isAllDay: true
    };
  } else {
    // 时间格式: YYYYMMDDTHHMMSSZ
    const year = parseInt(value.substring(0, 4));
    const month = parseInt(value.substring(4, 6)) - 1;
    const day = parseInt(value.substring(6, 8));
    const hour = parseInt(value.substring(9, 11));
    const minute = parseInt(value.substring(11, 13));
    const second = parseInt(value.substring(13, 15));
    
    return {
      date: new Date(Date.UTC(year, month, day, hour, minute, second)),
      isAllDay: false
    };
  }
}

function generateRRule(recurrence: NonNullable<CalendarEvent['recurrence']>): string {
  const parts: string[] = [];
  
  switch (recurrence.type) {
    case 'daily':
      parts.push('FREQ=DAILY');
      break;
    case 'weekly':
      parts.push('FREQ=WEEKLY');
      break;
    case 'monthly':
      parts.push('FREQ=MONTHLY');
      break;
    case 'yearly':
      parts.push('FREQ=YEARLY');
      break;
  }
  
  if (recurrence.interval > 1) {
    parts.push(`INTERVAL=${recurrence.interval}`);
  }
  
  if (recurrence.endDate) {
    parts.push(`UNTIL=${formatDateTimeUTC(recurrence.endDate)}`);
  }
  
  return parts.join(';');
}

function parseRRule(rrule: string): CalendarEvent['recurrence'] {
  const parts = rrule.split(';');
  const recurrence: NonNullable<CalendarEvent['recurrence']> = {
    type: 'none',
    interval: 1
  };
  
  parts.forEach(part => {
    const [key, value] = part.split('=');
    
    switch (key) {
      case 'FREQ':
        switch (value) {
          case 'DAILY':
            recurrence.type = 'daily';
            break;
          case 'WEEKLY':
            recurrence.type = 'weekly';
            break;
          case 'MONTHLY':
            recurrence.type = 'monthly';
            break;
          case 'YEARLY':
            recurrence.type = 'yearly';
            break;
        }
        break;
      case 'INTERVAL':
        recurrence.interval = parseInt(value);
        break;
      case 'UNTIL':
        recurrence.endDate = parseDateTime(`DTEND:${value}`).date;
        break;
    }
  });
  
  return recurrence.type === 'none' ? undefined : recurrence;
}

function parseTrigger(trigger: string): number | null {
  // 解析 -PT15M 格式
  const match = trigger.match(/^-PT(\d+)M$/);
  if (match) {
    return parseInt(match[1]);
  }
  
  // 解析 -PT1H 格式
  const hourMatch = trigger.match(/^-PT(\d+)H$/);
  if (hourMatch) {
    return parseInt(hourMatch[1]) * 60;
  }
  
  return null;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}