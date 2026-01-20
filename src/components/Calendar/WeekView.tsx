import React from 'react';
import { getWeekViewDates, formatDate, isDateToday, isSameDateDay } from '../../utils/dateUtils';
import { CalendarEvent } from '../../types';

interface WeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  selectedDate?: Date;
  onDateClick: (date: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
}

export const WeekView: React.FC<WeekViewProps> = ({
  currentDate,
  events,
  selectedDate,
  onDateClick,
  onEventClick
}) => {
  const dates = getWeekViewDates(currentDate);
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      if (event.allDay) {
        return isSameDateDay(event.startDate, date);
      }
      return isSameDateDay(event.startDate, date) || 
             (event.startDate <= date && event.endDate >= date);
    });
  };

  const getEventPosition = (event: CalendarEvent, date: Date) => {
    if (event.allDay) return null;
    
    const eventStart = new Date(event.startDate);
    const eventEnd = new Date(event.endDate);
    
    if (!isSameDateDay(eventStart, date)) return null;
    
    const startHour = eventStart.getHours();
    const startMinute = eventStart.getMinutes();
    const endHour = eventEnd.getHours();
    const endMinute = eventEnd.getMinutes();
    
    const top = (startHour + startMinute / 60) * 60; // 每小时60px
    const height = ((endHour + endMinute / 60) - (startHour + startMinute / 60)) * 60;
    
    return { top, height };
  };

  return (
    <div className="week-view">
      {/* 日期头部 */}
      <div className="week-header">
        <div className="time-column-header"></div>
        {dates.map(date => {
          const isToday = isDateToday(date);
          const isSelected = selectedDate && isSameDateDay(date, selectedDate);
          
          return (
            <div
              key={date.toISOString()}
              className={`week-day-header ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
              onClick={() => onDateClick(date)}
            >
              <div className="day-name">
                {formatDate(date, 'EEE')}
              </div>
              <div className="day-number">
                {formatDate(date, 'd')}
              </div>
            </div>
          );
        })}
      </div>

      {/* 全天事件区域 */}
      <div className="all-day-events">
        <div className="time-column-header">全天</div>
        {dates.map(date => {
          const allDayEvents = getEventsForDate(date).filter(e => e.allDay);
          
          return (
            <div key={`allday-${date.toISOString()}`} className="all-day-cell">
              {allDayEvents.map(event => (
                <div
                  key={event.id}
                  className="all-day-event"
                  style={{ backgroundColor: event.color || '#007bff' }}
                  onClick={() => onEventClick(event)}
                >
                  {event.title}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* 时间网格 */}
      <div className="week-grid">
        <div className="time-column">
          {hours.map(hour => (
            <div key={hour} className="time-slot">
              <span className="time-label">
                {hour.toString().padStart(2, '0')}:00
              </span>
            </div>
          ))}
        </div>
        
        {dates.map(date => (
          <div key={date.toISOString()} className="day-column">
            {hours.map(hour => (
              <div
                key={hour}
                className="hour-slot"
                onClick={() => {
                  const clickedDate = new Date(date);
                  clickedDate.setHours(hour, 0, 0, 0);
                  onDateClick(clickedDate);
                }}
              />
            ))}
            
            {/* 渲染事件 */}
            {getEventsForDate(date)
              .filter(event => !event.allDay)
              .map(event => {
                const position = getEventPosition(event, date);
                if (!position) return null;
                
                return (
                  <div
                    key={event.id}
                    className="week-event"
                    style={{
                      top: position.top,
                      height: Math.max(position.height, 20),
                      backgroundColor: event.color || '#007bff'
                    }}
                    onClick={() => onEventClick(event)}
                  >
                    <div className="event-title">{event.title}</div>
                    <div className="event-time">
                      {formatDate(event.startDate, 'HH:mm')} - {formatDate(event.endDate, 'HH:mm')}
                    </div>
                  </div>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
};