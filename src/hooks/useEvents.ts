import { useState, useEffect } from 'react';
import { CalendarEvent } from '../types';

const STORAGE_KEY = 'calendar-events';

// 生成唯一ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// 从localStorage加载事件
const loadEvents = (): CalendarEvent[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const events = JSON.parse(stored);
    return events.map((event: any) => ({
      ...event,
      startDate: new Date(event.startDate),
      endDate: new Date(event.endDate),
      recurrence: event.recurrence ? {
        ...event.recurrence,
        endDate: event.recurrence.endDate ? new Date(event.recurrence.endDate) : undefined
      } : undefined
    }));
  } catch (error) {
    console.error('Failed to load events from localStorage:', error);
    return [];
  }
};

// 保存事件到localStorage
const saveEvents = (events: CalendarEvent[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch (error) {
    console.error('Failed to save events to localStorage:', error);
  }
};

// 生成重复事件
const generateRecurringEvents = (baseEvent: CalendarEvent, endDate: Date): CalendarEvent[] => {
  if (!baseEvent.recurrence || baseEvent.recurrence.type === 'none') {
    return [baseEvent];
  }

  const events: CalendarEvent[] = [baseEvent];
  const { type, interval, endDate: recurrenceEndDate } = baseEvent.recurrence;
  const maxEndDate = recurrenceEndDate && recurrenceEndDate < endDate ? recurrenceEndDate : endDate;
  
  let currentStart = new Date(baseEvent.startDate);
  let currentEnd = new Date(baseEvent.endDate);
  
  while (currentStart <= maxEndDate) {
    // 计算下一个重复日期
    switch (type) {
      case 'daily':
        currentStart.setDate(currentStart.getDate() + interval);
        currentEnd.setDate(currentEnd.getDate() + interval);
        break;
      case 'weekly':
        currentStart.setDate(currentStart.getDate() + (7 * interval));
        currentEnd.setDate(currentEnd.getDate() + (7 * interval));
        break;
      case 'monthly':
        currentStart.setMonth(currentStart.getMonth() + interval);
        currentEnd.setMonth(currentEnd.getMonth() + interval);
        break;
      case 'yearly':
        currentStart.setFullYear(currentStart.getFullYear() + interval);
        currentEnd.setFullYear(currentEnd.getFullYear() + interval);
        break;
    }
    
    if (currentStart <= maxEndDate) {
      events.push({
        ...baseEvent,
        id: generateId(),
        startDate: new Date(currentStart),
        endDate: new Date(currentEnd)
      });
    }
  }
  
  return events;
};

export const useEvents = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 初始化加载事件
  useEffect(() => {
    const loadedEvents = loadEvents();
    setEvents(loadedEvents);
    setIsLoading(false);
  }, []);

  // 保存事件到localStorage
  useEffect(() => {
    if (!isLoading) {
      saveEvents(events);
    }
  }, [events, isLoading]);

  // 添加事件
  const addEvent = (eventData: Omit<CalendarEvent, 'id'>): void => {
    const newEvent: CalendarEvent = {
      ...eventData,
      id: generateId()
    };
    
    setEvents(prev => [...prev, newEvent]);
  };

  // 更新事件
  const updateEvent = (eventId: string, eventData: Omit<CalendarEvent, 'id'>): void => {
    setEvents(prev => prev.map(event => 
      event.id === eventId 
        ? { ...eventData, id: eventId }
        : event
    ));
  };

  // 删除事件
  const deleteEvent = (eventId: string): void => {
    setEvents(prev => prev.filter(event => event.id !== eventId));
  };

  // 获取指定日期范围内的事件（包括重复事件）
  const getEventsInRange = (startDate: Date, endDate: Date): CalendarEvent[] => {
    const allEvents: CalendarEvent[] = [];
    
    events.forEach(event => {
      if (event.recurrence && event.recurrence.type !== 'none') {
        // 生成重复事件
        const recurringEvents = generateRecurringEvents(event, endDate);
        allEvents.push(...recurringEvents.filter(e => 
          e.startDate <= endDate && e.endDate >= startDate
        ));
      } else {
        // 普通事件
        if (event.startDate <= endDate && event.endDate >= startDate) {
          allEvents.push(event);
        }
      }
    });
    
    return allEvents.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  };

  // 获取需要提醒的事件
  const getReminderEvents = (): CalendarEvent[] => {
    const now = new Date();
    const futureDate = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 未来24小时
    
    return getEventsInRange(now, futureDate).filter(event => {
      if (!event.reminder?.enabled) return false;
      
      const reminderTime = new Date(event.startDate.getTime() - event.reminder.minutes * 60 * 1000);
      const timeDiff = Math.abs(now.getTime() - reminderTime.getTime());
      
      // 在提醒时间前后1分钟内
      return timeDiff <= 60 * 1000;
    });
  };

  // 导入事件
  const importEvents = (importedEvents: CalendarEvent[]): void => {
    const eventsWithNewIds = importedEvents.map(event => ({
      ...event,
      id: generateId()
    }));
    
    setEvents(prev => [...prev, ...eventsWithNewIds]);
  };

  // 导出事件
  const exportEvents = (): CalendarEvent[] => {
    return events;
  };

  // 清空所有事件
  const clearAllEvents = (): void => {
    if (confirm('确定要清空所有事件吗？此操作不可撤销。')) {
      setEvents([]);
    }
  };

  return {
    events,
    isLoading,
    addEvent,
    updateEvent,
    deleteEvent,
    getEventsInRange,
    getReminderEvents,
    importEvents,
    exportEvents,
    clearAllEvents
  };
};