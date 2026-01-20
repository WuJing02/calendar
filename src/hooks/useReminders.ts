import { useState, useEffect, useCallback } from 'react';
import { CalendarEvent } from '../types';

interface ReminderNotification {
  id: string;
  event: CalendarEvent;
  timestamp: Date;
  dismissed: boolean;
}

export const useReminders = (events: CalendarEvent[]) => {
  const [notifications, setNotifications] = useState<ReminderNotification[]>([]);
  const [permission, setPermission] = useState<NotificationPermission>('default');

  // 请求通知权限
  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result === 'granted';
    }
    return false;
  }, []);

  // 初始化通知权限
  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  // 显示通知
  const showNotification = useCallback((event: CalendarEvent) => {
    if (permission !== 'granted') return;

    const notification = new Notification(`日程提醒: ${event.title}`, {
      body: `${formatEventTime(event)}${event.location ? ` @ ${event.location}` : ''}`,
      icon: '/calendar-icon.svg',
      tag: event.id,
      requireInteraction: true,
      actions: [
        { action: 'view', title: '查看详情' },
        { action: 'dismiss', title: '关闭' }
      ]
    });

    // 点击通知处理
    notification.onclick = () => {
      window.focus();
      notification.close();
      // 这里可以触发显示事件详情的回调
    };

    // 5秒后自动关闭
    setTimeout(() => {
      notification.close();
    }, 5000);

    return notification;
  }, [permission]);

  // 播放提醒声音
  const playReminderSound = useCallback(() => {
    try {
      // 创建音频上下文
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // 创建简单的提醒音
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      console.warn('无法播放提醒声音:', error);
    }
  }, []);

  // 检查是否需要提醒
  const checkReminders = useCallback(() => {
    const now = new Date();
    const newNotifications: ReminderNotification[] = [];

    events.forEach(event => {
      if (!event.reminder?.enabled) return;

      const reminderTime = new Date(event.startDate.getTime() - event.reminder.minutes * 60 * 1000);
      const timeDiff = now.getTime() - reminderTime.getTime();

      // 在提醒时间前后1分钟内，且还没有提醒过
      if (timeDiff >= 0 && timeDiff <= 60 * 1000) {
        const existingNotification = notifications.find(n => 
          n.event.id === event.id && 
          Math.abs(n.timestamp.getTime() - reminderTime.getTime()) <= 60 * 1000
        );

        if (!existingNotification) {
          const notification: ReminderNotification = {
            id: `${event.id}-${reminderTime.getTime()}`,
            event,
            timestamp: now,
            dismissed: false
          };

          newNotifications.push(notification);

          // 显示通知
          showNotification(event);
          
          // 播放声音
          playReminderSound();
        }
      }
    });

    if (newNotifications.length > 0) {
      setNotifications(prev => [...prev, ...newNotifications]);
    }
  }, [events, notifications, showNotification, playReminderSound]);

  // 定期检查提醒
  useEffect(() => {
    const interval = setInterval(checkReminders, 30000); // 每30秒检查一次
    
    // 立即检查一次
    checkReminders();

    return () => clearInterval(interval);
  }, [checkReminders]);

  // 关闭通知
  const dismissNotification = useCallback((notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => 
        n.id === notificationId 
          ? { ...n, dismissed: true }
          : n
      )
    );
  }, []);

  // 清理旧通知（超过1小时的）
  useEffect(() => {
    const cleanup = () => {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      setNotifications(prev => 
        prev.filter(n => n.timestamp > oneHourAgo)
      );
    };

    const interval = setInterval(cleanup, 5 * 60 * 1000); // 每5分钟清理一次
    return () => clearInterval(interval);
  }, []);

  // 获取未关闭的通知
  const activeNotifications = notifications.filter(n => !n.dismissed);

  return {
    notifications: activeNotifications,
    permission,
    requestNotificationPermission,
    dismissNotification,
    hasActiveReminders: activeNotifications.length > 0
  };
};

// 格式化事件时间
function formatEventTime(event: CalendarEvent): string {
  const start = event.startDate;
  const end = event.endDate;
  
  if (event.allDay) {
    return '全天事件';
  }
  
  const startTime = start.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  const endTime = end.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  if (start.toDateString() === end.toDateString()) {
    return `${startTime} - ${endTime}`;
  } else {
    return `${start.toLocaleDateString('zh-CN')} ${startTime} - ${end.toLocaleDateString('zh-CN')} ${endTime}`;
  }
}