import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, Bell, Repeat, Palette } from 'lucide-react';
import { CalendarEvent } from '../../types';
import { formatDate, parseTimeString, generateTimeOptions } from '../../utils/dateUtils';

interface EventModalProps {
  isOpen: boolean;
  event?: CalendarEvent;
  selectedDate?: Date;
  onClose: () => void;
  onSave: (event: Omit<CalendarEvent, 'id'>) => void;
  onDelete?: (eventId: string) => void;
}

const eventColors = [
  '#007bff', '#28a745', '#dc3545', '#ffc107', '#17a2b8',
  '#6f42c1', '#e83e8c', '#fd7e14', '#20c997', '#6c757d'
];

const reminderOptions = [
  { value: 0, label: '准时' },
  { value: 5, label: '5分钟前' },
  { value: 10, label: '10分钟前' },
  { value: 15, label: '15分钟前' },
  { value: 30, label: '30分钟前' },
  { value: 60, label: '1小时前' },
  { value: 120, label: '2小时前' },
  { value: 1440, label: '1天前' }
];

export const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  event,
  selectedDate,
  onClose,
  onSave,
  onDelete
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    startTime: '09:00',
    endDate: '',
    endTime: '10:00',
    allDay: false,
    location: '',
    color: eventColors[0],
    reminderEnabled: false,
    reminderMinutes: 15,
    category: '',
    recurrenceType: 'none' as 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly',
    recurrenceInterval: 1,
    recurrenceEndDate: ''
  });

  const timeOptions = generateTimeOptions(true);

  useEffect(() => {
    if (isOpen) {
      if (event) {
        // 编辑模式
        setFormData({
          title: event.title,
          description: event.description || '',
          startDate: formatDate(event.startDate, 'yyyy-MM-dd'),
          startTime: formatDate(event.startDate, 'HH:mm'),
          endDate: formatDate(event.endDate, 'yyyy-MM-dd'),
          endTime: formatDate(event.endDate, 'HH:mm'),
          allDay: event.allDay,
          location: event.location || '',
          color: event.color || eventColors[0],
          reminderEnabled: event.reminder?.enabled || false,
          reminderMinutes: event.reminder?.minutes || 15,
          category: event.category || '',
          recurrenceType: event.recurrence?.type || 'none',
          recurrenceInterval: event.recurrence?.interval || 1,
          recurrenceEndDate: event.recurrence?.endDate ? formatDate(event.recurrence.endDate, 'yyyy-MM-dd') : ''
        });
      } else {
        // 新建模式
        const defaultDate = selectedDate || new Date();
        const defaultEndDate = new Date(defaultDate);
        defaultEndDate.setHours(defaultDate.getHours() + 1);
        
        setFormData({
          title: '',
          description: '',
          startDate: formatDate(defaultDate, 'yyyy-MM-dd'),
          startTime: formatDate(defaultDate, 'HH:mm'),
          endDate: formatDate(defaultEndDate, 'yyyy-MM-dd'),
          endTime: formatDate(defaultEndDate, 'HH:mm'),
          allDay: false,
          location: '',
          color: eventColors[0],
          reminderEnabled: true,
          reminderMinutes: 15,
          category: '',
          recurrenceType: 'none',
          recurrenceInterval: 1,
          recurrenceEndDate: ''
        });
      }
    }
  }, [isOpen, event, selectedDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('请输入事件标题');
      return;
    }

    const startDateTime = formData.allDay 
      ? new Date(formData.startDate + 'T00:00:00')
      : parseTimeString(formData.startTime, new Date(formData.startDate + 'T00:00:00'));
    
    const endDateTime = formData.allDay
      ? new Date(formData.endDate + 'T23:59:59')
      : parseTimeString(formData.endTime, new Date(formData.endDate + 'T00:00:00'));

    if (startDateTime >= endDateTime) {
      alert('结束时间必须晚于开始时间');
      return;
    }

    const eventData: Omit<CalendarEvent, 'id'> = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      startDate: startDateTime,
      endDate: endDateTime,
      allDay: formData.allDay,
      location: formData.location.trim() || undefined,
      color: formData.color,
      category: formData.category.trim() || undefined,
      reminder: formData.reminderEnabled ? {
        enabled: true,
        minutes: formData.reminderMinutes
      } : undefined,
      recurrence: formData.recurrenceType !== 'none' ? {
        type: formData.recurrenceType,
        interval: formData.recurrenceInterval,
        endDate: formData.recurrenceEndDate ? new Date(formData.recurrenceEndDate + 'T23:59:59') : undefined
      } : undefined
    };

    onSave(eventData);
    onClose();
  };

  const handleDelete = () => {
    if (event && onDelete && confirm('确定要删除这个事件吗？')) {
      onDelete(event.id);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal event-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{event ? '编辑事件' : '新建事件'}</h3>
          <button className="btn btn-outline close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="event-form">
          {/* 标题 */}
          <div className="form-group">
            <label htmlFor="title">事件标题 *</label>
            <input
              id="title"
              type="text"
              className="input"
              value={formData.title}
              onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="输入事件标题"
              required
            />
          </div>

          {/* 时间设置 */}
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.allDay}
                onChange={e => setFormData(prev => ({ ...prev, allDay: e.target.checked }))}
              />
              全天事件
            </label>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate">
                <Calendar size={16} />
                开始日期
              </label>
              <input
                id="startDate"
                type="date"
                className="input"
                value={formData.startDate}
                onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                required
              />
            </div>

            {!formData.allDay && (
              <div className="form-group">
                <label htmlFor="startTime">
                  <Clock size={16} />
                  开始时间
                </label>
                <select
                  id="startTime"
                  className="input"
                  value={formData.startTime}
                  onChange={e => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                >
                  {timeOptions.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="endDate">结束日期</label>
              <input
                id="endDate"
                type="date"
                className="input"
                value={formData.endDate}
                onChange={e => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                required
              />
            </div>

            {!formData.allDay && (
              <div className="form-group">
                <label htmlFor="endTime">结束时间</label>
                <select
                  id="endTime"
                  className="input"
                  value={formData.endTime}
                  onChange={e => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                >
                  {timeOptions.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* 地点 */}
          <div className="form-group">
            <label htmlFor="location">
              <MapPin size={16} />
              地点
            </label>
            <input
              id="location"
              type="text"
              className="input"
              value={formData.location}
              onChange={e => setFormData(prev => ({ ...prev, location: e.target.value }))}
              placeholder="输入地点"
            />
          </div>

          {/* 描述 */}
          <div className="form-group">
            <label htmlFor="description">描述</label>
            <textarea
              id="description"
              className="input textarea"
              rows={3}
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="输入事件描述"
            />
          </div>

          {/* 颜色选择 */}
          <div className="form-group">
            <label>
              <Palette size={16} />
              颜色
            </label>
            <div className="color-picker">
              {eventColors.map(color => (
                <button
                  key={color}
                  type="button"
                  className={`color-option ${formData.color === color ? 'selected' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData(prev => ({ ...prev, color }))}
                />
              ))}
            </div>
          </div>

          {/* 提醒设置 */}
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.reminderEnabled}
                onChange={e => setFormData(prev => ({ ...prev, reminderEnabled: e.target.checked }))}
              />
              <Bell size={16} />
              启用提醒
            </label>
            
            {formData.reminderEnabled && (
              <select
                className="input reminder-select"
                value={formData.reminderMinutes}
                onChange={e => setFormData(prev => ({ ...prev, reminderMinutes: Number(e.target.value) }))}
              >
                {reminderOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* 重复设置 */}
          <div className="form-group">
            <label htmlFor="recurrence">
              <Repeat size={16} />
              重复
            </label>
            <select
              id="recurrence"
              className="input"
              value={formData.recurrenceType}
              onChange={e => setFormData(prev => ({ ...prev, recurrenceType: e.target.value as any }))}
            >
              <option value="none">不重复</option>
              <option value="daily">每天</option>
              <option value="weekly">每周</option>
              <option value="monthly">每月</option>
              <option value="yearly">每年</option>
            </select>
          </div>

          {/* 分类 */}
          <div className="form-group">
            <label htmlFor="category">分类</label>
            <input
              id="category"
              type="text"
              className="input"
              value={formData.category}
              onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
              placeholder="工作、个人、学习等"
            />
          </div>

          {/* 按钮 */}
          <div className="modal-actions">
            {event && onDelete && (
              <button type="button" className="btn btn-danger" onClick={handleDelete}>
                删除
              </button>
            )}
            <div className="action-buttons">
              <button type="button" className="btn btn-outline" onClick={onClose}>
                取消
              </button>
              <button type="submit" className="btn btn-primary">
                {event ? '更新' : '创建'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};