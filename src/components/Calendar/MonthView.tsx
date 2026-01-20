import React from 'react';
import { getMonthViewDates, formatDate, isInCurrentMonth, isDateToday, isSameDateDay } from '../../utils/dateUtils';
import { CalendarEvent } from '../../types';

interface MonthViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  selectedDate?: Date;
  onDateClick: (date: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({
  currentDate,
  events,
  selectedDate,
  onDateClick,
  onEventClick
}) => {
  const dates = getMonthViewDates(currentDate);
  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      if (event.allDay) {
        return isSameDateDay(event.startDate, date);
      }
      return isSameDateDay(event.startDate, date) || 
             (event.startDate <= date && event.endDate >= date);
    });
  };

  const renderDateCell = (date: Date) => {
    const dayEvents = getEventsForDate(date);
    const isCurrentMonth = isInCurrentMonth(date, currentDate);
    const isToday = isDateToday(date);
    const isSelected = selectedDate && isSameDateDay(date, selectedDate);

    return (
      <div
        key={date.toISOString()}
        className={`month-cell ${!isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
        onClick={() => onDateClick(date)}
      >
        <div className="date-number">
          {formatDate(date, 'd')}
        </div>
        
        <div className="events-container">
          {dayEvents.slice(0, 3).map((event, index) => (
            <div
              key={event.id}
              className="event-item"
              style={{ backgroundColor: event.color || '#007bff' }}
              onClick={(e) => {
                e.stopPropagation();
                onEventClick(event);
              }}
            >
              <span className="event-title">{event.title}</span>
            </div>
          ))}
          {dayEvents.length > 3 && (
            <div className="more-events">
              +{dayEvents.length - 3} 更多
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="month-view">
      <div className="weekdays">
        {weekDays.map(day => (
          <div key={day} className="weekday">
            {day}
          </div>
        ))}
      </div>
      
      <div className="month-grid">
        {dates.map(renderDateCell)}
      </div>
    </div>
  );
};