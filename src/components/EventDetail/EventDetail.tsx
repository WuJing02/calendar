import React from 'react';
import { X, Edit, Trash2, Calendar, Clock, MapPin, Bell, Repeat, Palette } from 'lucide-react';
import { CalendarEvent } from '../../types';
import { formatDate } from '../../utils/dateUtils';

interface EventDetailProps {
  isOpen: boolean;
  event: CalendarEvent;
  onClose: () => void;
  onEdit: (event: CalendarEvent) => void;
  onDelete: (eventId: string) => void;
}

export const EventDetail: React.FC<EventDetailProps> = ({
  isOpen,
  event,
  onClose,
  onEdit,
  onDelete
}) => {
  if (!isOpen || !event) return null;

  const handleDelete = () => {
    if (confirm('确定要删除这个事件吗？')) {
      onDelete(event.id);
      onClose();
    }
  };

  const formatEventTime = () => {
    if (event.allDay) {
      if (formatDate(event.startDate, 'yyyy-MM-dd') === formatDate(event.endDate, 'yyyy-MM-dd')) {
        return `${formatDate(event.startDate, 'yyyy年MM月dd日')} 全天`;
      } else {
        return `${formatDate(event.startDate, 'yyyy年MM月dd日')} - ${formatDate(event.endDate, 'yyyy年MM月dd日')} 全天`;
      }
    } else {
      if (formatDate(event.startDate, 'yyyy-MM-dd') === formatDate(event.endDate, 'yyyy-MM-dd')) {
        return `${formatDate(event.startDate, 'yyyy年MM月dd日')} ${formatDate(event.startDate, 'HH:mm')} - ${formatDate(event.endDate, 'HH:mm')}`;
      } else {
        return `${formatDate(event.startDate, 'yyyy年MM月dd日 HH:mm')} - ${formatDate(event.endDate, 'yyyy年MM月dd日 HH:mm')}`;
      }
    }
  };

  const getReminderText = () => {
    if (!event.reminder?.enabled) return null;
    
    const minutes = event.reminder.minutes;
    if (minutes === 0) return '准时提醒';
    if (minutes < 60) return `提前 ${minutes} 分钟提醒`;
    if (minutes < 1440) return `提前 ${Math.floor(minutes / 60)} 小时提醒`;
    return `提前 ${Math.floor(minutes / 1440)} 天提醒`;
  };

  const getRecurrenceText = () => {
    if (!event.recurrence || event.recurrence.type === 'none') return null;
    
    const typeMap = {
      daily: '每天',
      weekly: '每周',
      monthly: '每月',
      yearly: '每年'
    };
    
    let text = typeMap[event.recurrence.type];
    if (event.recurrence.interval > 1) {
      text = `每 ${event.recurrence.interval} ${text.slice(1)}`;
    }
    
    if (event.recurrence.endDate) {
      text += ` (至 ${formatDate(event.recurrence.endDate, 'yyyy年MM月dd日')})`;
    }
    
    return text;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal event-detail-modal" onClick={e => e.stopPropagation()}>
        <div className="event-detail-header">
          <h2 className="event-title">{event.title}</h2>
          <div className="event-actions">
            <button 
              className="btn btn-outline"
              onClick={() => onEdit(event)}
              title="编辑事件"
            >
              <Edit size={16} />
            </button>
            <button 
              className="btn btn-danger"
              onClick={handleDelete}
              title="删除事件"
            >
              <Trash2 size={16} />
            </button>
            <button 
              className="btn btn-outline"
              onClick={onClose}
              title="关闭"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="event-info">
          {/* 时间信息 */}
          <div className="info-item">
            <div className="icon">
              {event.allDay ? <Calendar size={20} /> : <Clock size={20} />}
            </div>
            <div className="info-content">
              <div className="info-label">时间</div>
              <div className="info-value">{formatEventTime()}</div>
            </div>
          </div>

          {/* 地点 */}
          {event.location && (
            <div className="info-item">
              <div className="icon">
                <MapPin size={20} />
              </div>
              <div className="info-content">
                <div className="info-label">地点</div>
                <div className="info-value">{event.location}</div>
              </div>
            </div>
          )}

          {/* 描述 */}
          {event.description && (
            <div className="info-item">
              <div className="icon">
                <Calendar size={20} />
              </div>
              <div className="info-content">
                <div className="info-label">描述</div>
                <div className="info-value">{event.description}</div>
              </div>
            </div>
          )}

          {/* 分类 */}
          {event.category && (
            <div className="info-item">
              <div className="icon">
                <Palette size={20} />
              </div>
              <div className="info-content">
                <div className="info-label">分类</div>
                <div className="info-value">{event.category}</div>
              </div>
            </div>
          )}

          {/* 颜色 */}
          <div className="info-item">
            <div className="icon">
              <div 
                className="event-color-indicator"
                style={{ backgroundColor: event.color || '#007bff' }}
              />
            </div>
            <div className="info-content">
              <div className="info-label">颜色</div>
              <div className="info-value">{event.color || '#007bff'}</div>
            </div>
          </div>

          {/* 提醒 */}
          {getReminderText() && (
            <div className="info-item">
              <div className="icon">
                <Bell size={20} />
              </div>
              <div className="info-content">
                <div className="info-label">提醒</div>
                <div className="info-value reminder-info">
                  <Bell size={16} />
                  {getReminderText()}
                </div>
              </div>
            </div>
          )}

          {/* 重复 */}
          {getRecurrenceText() && (
            <div className="info-item">
              <div className="icon">
                <Repeat size={20} />
              </div>
              <div className="info-content">
                <div className="info-label">重复</div>
                <div className="info-value recurrence-info">
                  <Repeat size={16} />
                  {getRecurrenceText()}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};