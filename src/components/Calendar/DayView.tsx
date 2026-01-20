import React from 'react';
import { formatDate, getDayRange } from '../../utils/dateUtils';
import { CalendarEvent } from '../../types';

interface DayViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onTimeSlotClick: (date: Date) => void;
}

export const DayView: React.FC<DayViewProps> = ({
  currentDate,
  events,
  onEventClick,
  onTimeSlotClick
}) => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const { start: dayStart, end: dayEnd } = getDayRange(currentDate);
  
  const dayEvents = events.filter(event => {
    return event.startDate >= dayStart && event.startDate <= dayEnd;
  });

  const allDayEvents = dayEvents.filter(event => event.allDay);
  const timedEvents = dayEvents.filter(event => !event.allDay);

  const getEventPosition = (event: CalendarEvent) => {
    if (event.allDay) return null;
    
    const startHour = event.startDate.getHours();
    const startMinute = event.startDate.getMinutes();
    const endHour = event.endDate.getHours();
    const endMinute = event.endDate.getMinutes();
    
    const top = (startHour + startMinute / 60) * 80; // 每小时80px
    const height = ((endHour + endMinute / 60) - (startHour + startMinute / 60)) * 80;
    
    return { top, height: Math.max(height, 30) };
  };

  return (
    <div className="day-view">
      {/* 日期头部 */}
      <div className="day-header">
        <div className="day-info">
          <h3 className="day-title">
            {formatDate(currentDate, 'yyyy年MM月dd日 EEEE')}
          </h3>
        </div>
      </div>

      {/* 全天事件 */}
      {allDayEvents.length > 0 && (
        <div className="all-day-section">
          <div className="section-header">全天</div>
          <div className="all-day-events">
            {allDayEvents.map(event => (
              <div
                key={event.id}
                className="all-day-event"
                style={{ backgroundColor: event.color || '#007bff' }}
                onClick={() => onEventClick(event)}
              >
                <span className="event-title">{event.title}</span>
                {event.location && (
                  <span className="event-location"> @ {event.location}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 时间网格 */}
      <div className="day-grid">
        <div className="time-column">
          {hours.map(hour => (
            <div key={hour} className="time-slot">
              <span className="time-label">
                {hour.toString().padStart(2, '0')}:00
              </span>
            </div>
          ))}
        </div>
        
        <div className="events-column">
          {hours.map(hour => (
            <div
              key={hour}
              className="hour-slot"
              onClick={() => {
                const clickedDate = new Date(currentDate);
                clickedDate.setHours(hour, 0, 0, 0);
                onTimeSlotClick(clickedDate);
              }}
            >
              <div className="hour-line" />
            </div>
          ))}
          
          {/* 渲染定时事件 */}
          {timedEvents.map(event => {
            const position = getEventPosition(event);
            if (!position) return null;
            
            return (
              <div
                key={event.id}
                className="day-event"
                style={{
                  top: position.top,
                  height: position.height,
                  backgroundColor: event.color || '#007bff'
                }}
                onClick={() => onEventClick(event)}
              >
                <div className="event-content">
                  <div className="event-time">
                    {formatDate(event.startDate, 'HH:mm')} - {formatDate(event.endDate, 'HH:mm')}
                  </div>
                  <div className="event-title">{event.title}</div>
                  {event.location && (
                    <div className="event-location">@ {event.location}</div>
                  )}
                  {event.description && (
                    <div className="event-description">{event.description}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};