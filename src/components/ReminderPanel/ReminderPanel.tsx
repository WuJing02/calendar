import React, { useState } from 'react';
import { Bell, X, Clock, MapPin } from 'lucide-react';
import { useReminders } from '../../hooks/useReminders';
import { CalendarEvent } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import './ReminderPanel.css';

interface ReminderPanelProps {
  events: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
}

export const ReminderPanel: React.FC<ReminderPanelProps> = ({
  events,
  onEventClick
}) => {
  const [permissionDismissed, setPermissionDismissed] = useState(false);
  
  const {
    notifications,
    permission,
    requestNotificationPermission,
    dismissNotification,
    hasActiveReminders
  } = useReminders(events);

  // 如果没有提醒且通知权限已授予或被用户关闭，则不显示面板
  if (!hasActiveReminders && (permission === 'granted' || permissionDismissed)) {
    return null;
  }

  const formatReminderTime = (event: CalendarEvent) => {
    if (event.allDay) {
      return `今天 - 全天事件`;
    }
    
    const now = new Date();
    const eventDate = event.startDate;
    
    if (eventDate.toDateString() === now.toDateString()) {
      return `今天 ${formatDate(eventDate, 'HH:mm')}`;
    } else {
      return formatDate(eventDate, 'MM月dd日 HH:mm');
    }
  };

  return (
    <div className="reminder-panel">
      {/* 权限请求 */}
      {permission !== 'granted' && !permissionDismissed && (
        <div className="permission-request">
          <div className="permission-content">
            <Bell className="permission-icon" />
            <div className="permission-text">
              <h4>启用桌面通知</h4>
              <p>允许日历应用发送提醒通知，确保您不会错过重要事件</p>
            </div>
            <div className="permission-actions">
              <button 
                className="btn btn-primary"
                onClick={requestNotificationPermission}
              >
                启用通知
              </button>
              <button 
                className="btn btn-outline"
                onClick={() => setPermissionDismissed(true)}
              >
                暂不启用
              </button>
            </div>
          </div>
          <button
            className="permission-close"
            onClick={() => setPermissionDismissed(true)}
            title="关闭"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* 活跃提醒 */}
      {hasActiveReminders && (
        <div className="active-reminders">
          <div className="reminders-header">
            <Bell className="header-icon" />
            <h4>提醒通知</h4>
            <span className="reminder-count">{notifications.length}</span>
          </div>
          
          <div className="reminders-list">
            {notifications.map(notification => (
              <div 
                key={notification.id} 
                className="reminder-item"
                onClick={() => onEventClick?.(notification.event)}
              >
                <div className="reminder-content">
                  <div className="reminder-title">
                    {notification.event.title}
                  </div>
                  
                  <div className="reminder-details">
                    <div className="reminder-time">
                      <Clock size={14} />
                      {formatReminderTime(notification.event)}
                    </div>
                    
                    {notification.event.location && (
                      <div className="reminder-location">
                        <MapPin size={14} />
                        {notification.event.location}
                      </div>
                    )}
                  </div>
                  
                  {notification.event.description && (
                    <div className="reminder-description">
                      {notification.event.description}
                    </div>
                  )}
                </div>
                
                <button
                  className="dismiss-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismissNotification(notification.id);
                  }}
                  title="关闭提醒"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};